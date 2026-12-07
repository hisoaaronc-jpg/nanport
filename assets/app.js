import { $, esc, L, loadContext, sb, state, t, toast, friendly } from "./core.js";
import { CONFIG } from "./config.js";
import { renderAuth } from "./views/auth.js";
import { renderDashboard } from "./views/dash.js";
import { renderGeo, renderBrand } from "./views/geo.js";
import { renderToken, renderContractWizard, renderAgreements } from "./views/token.js";
import { renderConsulting } from "./views/consult.js";
import { renderBilling, renderTeam, renderAdmin, renderPricing } from "./views/account.js";
import { renderWhitepaper } from "./views/whitepaper.js";
import { renderMarket, authModal } from "./views/market.js";

const LOGO = `<svg viewBox="0 0 32 32" fill="none"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F3DC8C"/><stop offset="1" stop-color="#9C7A1E"/></linearGradient></defs><path d="M16 2 29 9.5v13L16 30 3 22.5v-13z" stroke="url(#g)" stroke-width="1.6"/><path d="M9 20.5 16 7l7 13.5M11.6 16h8.8" stroke="url(#g)" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const PUBLIC = new Set(["", "models", "login", "signup", "reset", "update-password", "whitepaper", "pricing"]);

function shell(route) {
  const nav = state.user
    ? [["", L("Models", "模型广场")], ["dash", t("dashboard")], ["token/agreements", L("Keys", "密钥")], ["consulting", t("consulting")], ["geo", t("geo")], ["token", t("token")], ["whitepaper", t("whitepaper")], ["billing", t("billing")], ["team", t("team")], ...(state.isAdmin ? [["admin", t("admin")]] : [])]
    : [["", L("Models", "模型广场")], ["pricing", L("Pricing", "价格")], ["whitepaper", t("whitepaper")]];
  const wsSel = state.memberships.length > 1
    ? `<select id="wsSel" style="width:auto;padding:6px 10px;font-size:13px">${state.memberships.map((m) => `<option value="${m.workspace_id}" ${m.workspace_id === state.ws?.id ? "selected" : ""}>${esc(m.workspaces.name)}</option>`).join("")}</select>`
    : "";
  document.getElementById("app").innerHTML = `
  <header class="top"><div class="in">
    <a class="brand" href="#/">${LOGO}<span>AaronAlpha<span class="gold">X</span></span></a>
    <nav class="nav">${nav.map(([r, label]) => `<a href="#/${r}" class="${route === r || (r && route.startsWith(r + "/")) ? "on" : ""}">${label}</a>`).join("")}</nav>
    ${wsSel}
    <button class="btn sm" id="langBtn">${state.lang === "zh" ? "EN" : "中文"}</button>
    ${state.user ? `<button class="btn sm" id="outBtn">${t("signout")}</button>` : `<button class="btn sm" id="inBtn">${t("signin")}</button><button class="btn sm primary" id="upBtn">${t("signup")}</button>`}
  </div></header>
  <main class="wrap" id="view"></main>
  <footer class="foot"><div class="in">
    <span>© ${new Date().getFullYear()} Guangzhou Xinqiao Technology Development Co., Ltd. · AaronAlphaX · ${L("Nanport", "南海数港 Nanport")}</span>
    <span><a href="${CONFIG.SITE_URL}">aaronalphax.com</a> · <a href="mailto:${CONFIG.SALES_EMAIL}">${CONFIG.SALES_EMAIL}</a></span>
  </div></footer>`;
  $("#langBtn").onclick = () => { state.lang = state.lang === "zh" ? "en" : "zh"; localStorage.setItem("lang", state.lang); document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en"; route_(); };
  if ($("#inBtn")) $("#inBtn").onclick = () => authModal("login");
  if ($("#upBtn")) $("#upBtn").onclick = () => authModal("signup");
  const out = $("#outBtn");
  if (out) out.onclick = async () => { out.disabled = true; await sb.auth.signOut(); localStorage.removeItem("ws"); await loadContext(); location.hash = "#/"; route_(); };
  const sel = $("#wsSel");
  if (sel) sel.onchange = async () => { localStorage.setItem("ws", sel.value); await loadContext(); route_(); };
}

async function route_() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query ?? "");
  const parts = path.split("/").filter(Boolean);
  const head = parts[0] ?? "";
  if (!state.user && !PUBLIC.has(head)) { location.hash = "#/"; authModal("login"); return; }
  if (!state.user && (head === "login" || head === "signup")) { location.hash = "#/"; authModal(head); return; }
  if (state.user && ["login", "signup"].includes(head)) { location.hash = "#/"; return; }
  shell(path);
  const view = $("#view");
  view.innerHTML = `<div class="empty"><span class="spin"></span></div>`;
  try {
    switch (head) {
      case "reset": case "update-password": return renderAuth(view, head);
      case "": case "models": return renderMarket(view);
      case "dash": return renderDashboard(view);
      case "geo": return parts[1] === "brand" ? renderBrand(view, parts[2]) : renderGeo(view, params);
      case "nanport": location.hash = "#/token"; return;
      case "token":
        if (parts[1] === "contract") return renderContractWizard(view, params);
        if (parts[1] === "agreements") return renderAgreements(view, params);
        return renderToken(view, params);
      case "consulting": return renderConsulting(view);
      case "whitepaper": return renderWhitepaper(view, parts[1]);
      case "pricing": return renderPricing(view);
      case "billing": return renderBilling(view, params);
      case "team": return renderTeam(view);
      case "admin": return state.isAdmin ? renderAdmin(view) : (location.hash = "#/");
      default: view.innerHTML = `<div class="empty">${L("Page not found.", "页面不存在。")} <a href="#/">${t("dashboard")}</a></div>`;
    }
  } catch (e) {
    console.error(e);
    view.innerHTML = `<div class="empty">${esc(friendly(e))}</div>`;
  }
}
export const rerender = route_;

window.addEventListener("hashchange", route_);
sb.auth.onAuthStateChange(async (evt) => {
  if (evt === "PASSWORD_RECOVERY") { location.hash = "#/update-password"; }
  if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(evt)) { await loadContext(); route_(); }
});

(async () => {
  document.documentElement.lang = state.lang === "zh" ? "zh-CN" : "en";
  try { await loadContext(); } catch (e) { toast(friendly(e), true); }
  route_();
})();
