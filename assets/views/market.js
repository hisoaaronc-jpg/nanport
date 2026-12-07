import { $, $$, esc, L, sb, state, t, toast, busy, modal } from "../core.js";

const SEL_KEY = "nd_sel";
const getSel = () => { try { return JSON.parse(sessionStorage.getItem(SEL_KEY)) ?? { models: [], pkg: null }; } catch { return { models: [], pkg: null }; } };
const setSel = (s) => sessionStorage.setItem(SEL_KEY, JSON.stringify(s));
const price = (v) => (v == null ? L("Quote", "询价") : `$${Number(v)}`);

const MODS = [["all", "All", "全部"], ["text", "Text", "文本"], ["video", "Video", "视频"], ["image", "Image", "图像"], ["audio", "Audio", "语音"], ["vision", "Vision", "视觉"], ["embedding", "Embedding", "向量"]];

/** Sign in / sign up on the same page, no route change. */
export function authModal(startMode = "login", after) {
  let mode = startMode;
  const m = modal(`<div id="am"></div>`);
  const draw = () => {
    const box = m.el.querySelector("#am");
    box.innerHTML = `
      <div class="row spread"><h2 style="margin:0">${mode === "login" ? t("signin") : mode === "signup" ? t("signup") : L("Reset password", "重置密码")}</h2><button class="btn sm" id="amx">✕</button></div>
      <form id="amf" autocomplete="on" style="margin-top:12px">
        <label>${t("email")}</label><input id="amem" type="email" autocomplete="email" required>
        ${mode !== "reset" ? `<label>${t("password")}</label><input id="ampw" type="password" minlength="8" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required>` : ""}
        ${mode === "signup" ? `<p class="faint small" style="margin-top:10px">${L("By creating an account you agree to the Terms of Service and Privacy Policy.", "注册即表示您同意服务条款与隐私政策。")}</p>` : ""}
        <button class="btn primary block" style="margin-top:16px" id="amgo">${mode === "login" ? t("signin") : mode === "signup" ? t("signup") : t("reset_send")}</button>
      </form>
      <div class="row spread small" style="margin-top:14px">
        ${mode === "login" ? `<a href="javascript:" data-mode="reset">${t("forgot")}</a><span>${t("no_account")} <a href="javascript:" data-mode="signup">${t("signup")}</a></span>` : `<a href="javascript:" data-mode="login">${t("signin")}</a>`}
      </div>`;
    box.querySelector("#amx").onclick = m.close;
    box.querySelectorAll("[data-mode]").forEach((a) => (a.onclick = () => { mode = a.dataset.mode; draw(); }));
    box.querySelector("#amf").onsubmit = (e) => {
      e.preventDefault();
      const email = box.querySelector("#amem").value.trim().toLowerCase();
      const password = box.querySelector("#ampw")?.value;
      busy(box.querySelector("#amgo"), async () => {
        if (mode === "login") {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) throw error;
          m.close(); if (after) after();
        } else if (mode === "signup") {
          const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/` } });
          if (error) throw error;
          if (!data.session) toast(L("Check your email to confirm your account.", "请查收邮件确认账号。"));
          else { toast(L("Account created. Welcome!", "注册成功，欢迎！")); m.close(); if (after) after(); }
        } else {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/#/update-password` });
          if (error) throw error;
          toast(L("If this email has an account, a reset link is on its way.", "如该邮箱已注册，重置链接已发送。"));
        }
      });
    };
  };
  draw();
}

/** Model square: the homepage. Public; sign-in only when the visitor acts. */
export async function renderMarket(view) {
  const [{ data: models }, { data: pkgs }] = await Promise.all([
    sb.from("models").select("*").eq("enabled", true).order("sort"),
    sb.from("token_packages").select("*").eq("enabled", true).order("sort"),
  ]);
  const all = models ?? [];
  const providers = [...new Set(all.map((m) => m.provider))];
  const sel = getSel();
  sel.models = sel.models.filter((id) => all.some((m) => m.id === id));
  let mod = "all", prov = "all", q = "";

  const moat = [
    [L("Authorized original-vendor channel", "原厂授权代理"), L("Official capacity, never grey-market.", "原厂正规渠道，非灰色转售。")],
    [L("Cross-border compliance", "跨境合规"), L("Overseen by senior foreign-affairs counsel.", "资深涉外律师全程把控。")],
    [L("No dilution", "不掺水"), L("The model you pick is the model you get.", "选什么模型就调什么模型，不偷换、不降配。")],
    [L("Original-vendor support", "原厂技术支持"), L("Vendor engineers on integration and incidents.", "原厂技术与产品专家直接支持。")],
  ];

  view.innerHTML = `
  <section class="mk-hero">
    <h1>${L("Nanport Model Square", "南海数港 · 模型广场")}</h1>
    <p class="mute">${L("China's leading models through one OpenAI-compatible API. Browse freely; sign in to subscribe and get your key.", "国内主流大模型，一个兼容 OpenAI 的接口。随便看，登录即可订阅、签约、拿 Key。")}</p>
    <div class="mk-stats">
      <div><b>${all.length}</b><span>${L("Models", "模型")}</span></div>
      <div><b>${providers.length}</b><span>${L("Vendors", "厂商")}</span></div>
      <div><b class="faint">${L("Coming soon", "数据接入中")}</b><span>${L("Daily tokens", "日均 Token")}</span></div>
      <div><b class="faint">${L("Coming soon", "数据接入中")}</b><span>${L("Rankings", "调用排行")}</span></div>
    </div>
  </section>
  <div class="mk-moat">${moat.map(([h, p]) => `<div class="card"><b>${h}</b><p class="mute small">${p}</p></div>`).join("")}</div>
  <div class="mk-tools">
    <input id="mq" placeholder="${L("Search models", "搜索模型")}" autocomplete="off">
    <select id="mp"><option value="all">${L("All vendors", "全部厂商")}</option>${providers.map((p) => `<option>${esc(p)}</option>`).join("")}</select>
  </div>
  <div class="row" id="mm" style="margin:10px 0 14px;flex-wrap:wrap">${MODS.map(([k, en, zh]) => `<button class="btn sm ${k === "all" ? "primary" : ""}" data-mod="${k}">${L(en, zh)}</button>`).join("")}</div>
  <div class="faint small" id="mcount"></div>
  <div class="grid g3" id="mgrid" style="margin-top:8px"></div>
  ${(pkgs ?? []).length ? `<h2 style="margin-top:40px;text-align:center">${L("Subscribe. Choose flexibly.", "订阅，灵活选择。")}</h2><div id="pk"></div>` : ""}
  <div class="card hl" id="bar" style="position:sticky;bottom:14px;margin-top:26px;z-index:5"></div>`;

  const drawModels = () => {
    const ql = q.toLowerCase();
    const list = all.filter((m) => (mod === "all" || m.modality === mod || (m.tags ?? []).includes(mod)) && (prov === "all" || m.provider === prov) && (!ql || `${m.name} ${m.family} ${m.provider}`.toLowerCase().includes(ql)));
    $("#mcount").textContent = L(`${list.length} models`, `共 ${list.length} 个模型`);
    $("#mgrid").innerHTML = list.map((m) => `
      <div class="card mcard ${sel.models.includes(m.id) ? "sel" : ""}" data-m="${m.id}">
        <span class="chk">${sel.models.includes(m.id) ? "✓" : ""}</span>
        <div class="faint small">${esc(m.provider)} · ${esc(m.modality)}</div>
        <h3 style="margin:6px 0">${esc(m.name)}</h3>
        <p class="mute small" style="min-height:40px">${esc(state.lang === "zh" ? m.description_zh : m.description_en)}</p>
        <div class="row small" style="gap:16px"><span>${L("Input", "输入")} <b>${price(m.input_price)}</b></span><span>${L("Output", "输出")} <b>${price(m.output_price)}</b></span>${m.context_k ? `<span class="faint">${m.context_k}K</span>` : ""}</div>
      </div>`).join("") || `<div class="empty">${L("No models match.", "没有匹配的模型。")}</div>`;
    $$("[data-m]").forEach((c) => (c.onclick = () => {
      const id = c.dataset.m;
      sel.models = sel.models.includes(id) ? sel.models.filter((x) => x !== id) : [...sel.models, id];
      setSel(sel); drawModels(); drawBar();
    }));
  };
  const drawBar = () => {
    $("#bar").innerHTML = `<div class="row spread"><div class="small"><b>${sel.models.length}</b> ${L("models selected", "个模型已选")}${sel.pkg ? ` · ${L("Package", "套餐")}: <b>${esc(sel.pkg)}</b>` : ""}</div>
      <button class="btn primary" id="next" ${sel.models.length ? "" : "disabled"}>${state.user ? L("Continue", "下一步") : L("Sign in to subscribe", "登录订阅")} →</button></div>`;
    $("#next").onclick = () => {
      const go = () => { location.hash = sel.pkg ? "#/token/contract" : "#/token"; };
      if (state.user) go(); else authModal("login", go);
    };
  };
  $("#mq").oninput = (e) => { q = e.target.value.trim(); drawModels(); };
  $("#mp").onchange = (e) => { prov = e.target.value; drawModels(); };
  $$("[data-mod]").forEach((b) => (b.onclick = () => { mod = b.dataset.mod; $$("[data-mod]").forEach((x) => x.classList.toggle("primary", x === b)); drawModels(); }));
  drawModels();
  drawBar();
  if ($("#pk")) {
    const { tokenPackageCards } = await import("./token.js");
    await tokenPackageCards($("#pk"), !state.user, (pk) => { sel.pkg = pk; setSel(sel); drawBar(); toast(L("Package selected", "已选择套餐")); });
  }
}
