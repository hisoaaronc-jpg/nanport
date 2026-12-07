import { DICT, detectLang } from "./i18n.js";
import { CONFIG } from "./config.js";

export const sb = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

export const state = { lang: detectLang(), session: null, user: null, memberships: [], ws: null, isAdmin: false };

export const t = (k) => DICT[state.lang][k] ?? DICT.en[k] ?? k;
export const L = (en, zh) => (state.lang === "zh" ? zh : en);

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function $(sel, root = document) { return root.querySelector(sel); }
export function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }

export function toast(msg, isErr = false) {
  const box = document.getElementById("toast");
  const d = document.createElement("div");
  if (isErr) d.className = "e";
  d.textContent = msg;
  box.appendChild(d);
  setTimeout(() => d.remove(), isErr ? 7000 : 4200);
}

export function friendly(err) {
  const m = String(err?.message ?? err ?? "");
  const lim = m.match(/PLAN_LIMIT: (\w+) \((\d+)\)/);
  if (lim) return L(`Your plan allows ${lim[2]} ${lim[1]}. Upgrade to add more.`, `当前套餐最多 ${lim[2]} 个${({ brands: "品牌", prompts: "监测问题", competitors: "竞品" })[lim[1]] ?? lim[1]}，升级后可添加更多。`);
  if (/Invalid login credentials/i.test(m)) return L("Email or password is incorrect.", "邮箱或密码不正确。");
  if (/User already registered/i.test(m)) return L("This email already has an account. Please sign in.", "该邮箱已注册，请直接登录。");
  if (/Password should be at least/i.test(m)) return L("Password must be at least 8 characters.", "密码至少 8 位。");
  if (/rate limit/i.test(m)) return L("Too many attempts. Please wait a minute and try again.", "尝试次数过多，请稍后再试。");
  if (/Failed to fetch|NetworkError/i.test(m)) return L("Network error. Check your connection and try again.", "网络异常，请检查网络后重试。");
  return m || L("Something went wrong.", "出错了，请重试。");
}

/** Call an edge function with the user's session. Throws Error(message) on failure. */
export async function fn(name, body) {
  const { data: s } = await sb.auth.getSession();
  const res = await fetch(`${CONFIG.SUPABASE_URL}/functions/v1/${name}`, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: CONFIG.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${s.session?.access_token ?? CONFIG.SUPABASE_ANON_KEY}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export async function busy(btn, work) {
  const label = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spin"></span>`;
  try { return await work(); }
  catch (e) { toast(friendly(e), true); }
  finally { btn.disabled = false; btn.innerHTML = label; }
}

export function modal(html) {
  const bg = document.createElement("div");
  bg.className = "modal-bg";
  bg.innerHTML = `<div class="card modal">${html}</div>`;
  bg.addEventListener("click", (e) => { if (e.target === bg) bg.remove(); });
  document.body.appendChild(bg);
  return { el: bg, close: () => bg.remove() };
}

export function fmtDate(s) {
  if (!s) return "";
  return new Date(s).toLocaleString(state.lang === "zh" ? "zh-CN" : "en-GB", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Minimal, safe markdown renderer for agreements (headings, bold, lists, tables, paragraphs). */
export function md(src) {
  const lines = esc(src).split("\n");
  let out = "", inList = false, table = [];
  const inline = (s) => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.filter((r) => !/^\|\s*-/.test(r)).map((r) => r.replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim())));
    out += `<table><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    table = [];
  };
  for (const raw of lines) {
    const l = raw.trimEnd();
    if (l.startsWith("|")) { table.push(l); continue; } else flushTable();
    if (/^- /.test(l)) { if (!inList) { out += "<ul>"; inList = true; } out += `<li>${inline(l.slice(2))}</li>`; continue; }
    if (inList) { out += "</ul>"; inList = false; }
    if (l.startsWith("## ")) out += `<h2>${inline(l.slice(3))}</h2>`;
    else if (l.startsWith("# ")) out += `<h1>${inline(l.slice(2))}</h1>`;
    else if (l.trim()) out += `<p>${inline(l)}</p>`;
  }
  flushTable();
  if (inList) out += "</ul>";
  return out;
}

export async function loadContext() {
  const { data } = await sb.auth.getSession();
  state.session = data.session;
  state.user = data.session?.user ?? null;
  if (!state.user) { state.memberships = []; state.ws = null; state.isAdmin = false; return; }
  const { data: mems } = await sb.from("workspace_members").select("role, workspace_id, workspaces(id,name,plan,plan_status,owner_id,current_period_end,creem_customer_id)").eq("user_id", state.user.id);
  state.memberships = (mems ?? []).filter((m) => m.workspaces);
  const savedId = localStorage.getItem("ws");
  const pick = state.memberships.find((m) => m.workspace_id === savedId) ?? state.memberships.find((m) => m.role === "owner") ?? state.memberships[0];
  state.ws = pick ? { ...pick.workspaces, role: pick.role } : null;
  const { data: adm } = await sb.rpc("is_admin");
  state.isAdmin = !!adm;
}
