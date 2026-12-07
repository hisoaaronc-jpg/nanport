import { $, $$, busy, esc, fmtDate, fn, friendly, L, modal, sb, state, t, toast, md } from "../core.js";
import { CONFIG } from "../config.js";
import { GEO_PLANS, PLAN_NAME, planById } from "../plans.js";

function geoFeatures(p) {
  const auto = { none: L("Manual scans", "手动检测"), weekly: L("Automatic weekly scans", "每周自动检测"), daily: L("Automatic daily scans", "每日自动检测") }[p.auto];
  return [
    L(`${p.brands} brand${p.brands > 1 ? "s" : ""}`, `${p.brands} 个品牌`),
    L(`${p.prompts} tracked prompts`, `${p.prompts} 个监测问题`),
    L(`${p.competitors} competitors per brand`, `每个品牌 ${p.competitors} 个竞品`),
    L(`${p.runs.toLocaleString()} AI answers analysed / month`, `每月分析 ${p.runs.toLocaleString()} 条 AI 回答`),
    auto,
    p.seats > 1 ? L(`${p.seats} team seats`, `${p.seats} 个团队席位`) : L("1 seat", "1 个席位"),
  ];
}

const GEO_DESC = {
  free: ["Try it on one brand.", "单品牌免费体验。"],
  personal_lite: ["For founders and small brands checking their AI presence.", "适合创始人与小品牌了解 AI 曝光。"],
  personal_pro: ["For marketers tracking several brands every week.", "适合每周跟踪多个品牌的营销人员。"],
  team_starter: ["For agencies and in-house teams with multiple clients.", "适合多客户代理商与企业团队。"],
  team_business: ["For larger agencies running GEO at scale.", "适合规模化运营 GEO 的大型代理商。"],
};

/** Alibaba-style Personal / Team plan cards for GEO. */
export function planCards(el, currentPlan, publicMode = false) {
  let edition = planById(currentPlan).edition === "team" ? "team" : "personal";
  const draw = () => {
    const list = GEO_PLANS.filter((p) => p.edition === edition && (p.id !== "free" || publicMode || currentPlan === "free"));
    el.innerHTML = `
      <div style="text-align:center"><div class="seg"><button data-e="personal" class="${edition === "personal" ? "on" : ""}">${t("personal")}</button><button data-e="team" class="${edition === "team" ? "on" : ""}">${t("teamed")}</button></div></div>
      <div class="plans">${list.map((p) => `
        <div class="plan ${p.rec ? "rec" : ""}">
          <div class="row spread"><h3>${esc(PLAN_NAME[p.id][state.lang])}</h3>${p.rec ? `<span class="pill gold">${L("Recommended", "推荐")}</span>` : ""}</div>
          <div class="price">$${p.price}<small> ${t("per_month")}</small>${p.list ? `<s>$${p.list} ${t("per_month")}</s>` : ""}</div>
          <p class="mute small">${esc(GEO_DESC[p.id][state.lang === "zh" ? 1 : 0])}</p>
          <ul>${geoFeatures(p).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
          ${currentPlan === p.id ? `<button class="btn block" disabled>${t("current")}</button>`
            : p.id === "free" ? `<a class="btn block" href="#/signup">${t("signup")}</a>`
            : `<button class="btn ${p.rec ? "primary" : ""} block" data-buy="${p.id}">${t("subscribe")}</button>`}
        </div>`).join("")}</div>
      <p class="faint small" style="text-align:center;margin-top:14px">${L("Prices in USD, billed monthly. Taxes calculated at checkout. Cancel anytime; access continues to the end of the paid month.", "价格为美元，按月计费，税费在结算时计算。可随时取消，已付费月份内继续可用。")}</p>`;
    $$("[data-e]", el).forEach((b) => (b.onclick = () => { edition = b.dataset.e; draw(); }));
    $$("[data-buy]", el).forEach((b) => (b.onclick = () => {
      if (!state.user) { location.hash = "#/signup"; return; }
      if (state.ws.role !== "owner") return toast(L("Only the workspace owner can change the plan.", "只有工作区所有者可以更改套餐。"), true);
      busy(b, async () => { const r = await fn("checkout", { action: "checkout", plan: b.dataset.buy }); location.href = r.url; });
    }));
  };
  draw();
}

export async function renderPricing(view) {
  view.innerHTML = `<h1 style="text-align:center">${L("Pricing", "价格")}</h1>
  <p class="mute" style="text-align:center">${L("Simple monthly plans. Choose Personal or Team.", "简单的月度套餐，可选个人版或团队版。")}</p>
  <h2 style="text-align:center;margin-top:36px">${t("svc2")}</h2><div id="geoP"></div>
  <h2 style="text-align:center;margin-top:56px">${t("svc3")} · ${L("Nanport", "南海数港")}</h2><div id="tokP"></div>
  <div class="card hl" style="margin-top:56px;text-align:center"><h2>${t("svc1")}</h2><p class="mute">${t("svc1d")}</p><a class="btn primary" href="#/consulting">${t("request_proposal")}</a></div>`;
  planCards($("#geoP"), "none", true);
  const { tokenPackageCards } = await import("./token.js");
  await tokenPackageCards($("#tokP"), true);
}

export async function renderBilling(view, params) {
  const ws = state.ws;
  const plan = planById(ws.plan);
  if (params.get("paid")) toast(L("Payment received. Your plan updates within a minute.", "付款成功，套餐将在一分钟内更新。"));
  const { data: contracts } = await sb.from("contracts").select("contract_no,status,package_id,signed_at").eq("workspace_id", ws.id).order("created_at", { ascending: false });
  view.innerHTML = `<h1>${t("billing")}</h1>
  <div class="grid g2">
    <div class="card hl"><div class="faint small">${L("GEO subscription", "GEO 订阅")}</div><div class="kpi">${esc(PLAN_NAME[plan.id][state.lang])}</div>
      <div class="mute small">${plan.price ? `$${plan.price} ${t("per_month")}` : L("Free", "免费")} · ${L("Status", "状态")}: ${esc(ws.plan_status)}${ws.current_period_end ? ` · ${L("renews", "续费日")} ${fmtDate(ws.current_period_end)}` : ""}</div>
      <div class="row" style="margin-top:14px"><a class="btn primary sm" href="#/geo?plans=1">${t("upgrade")}</a>${ws.creem_customer_id && ws.role === "owner" ? `<button class="btn sm" id="portal">${t("manage_sub")}</button>` : ""}</div>
      <p class="faint small" style="margin-top:12px">${L("Payments are processed securely by our payment partner, which acts as merchant of record and issues tax-compliant receipts.", "付款由支付合作方安全处理，作为记录商户并开具合规收据。")}</p>
    </div>
    <div class="card"><div class="faint small">${L("Token service agreements", "Token 服务合同")}</div>
      ${(contracts ?? []).length ? `<table><tbody>${contracts.map((c) => `<tr><td class="mono small">${esc(c.contract_no)}</td><td><span class="pill ${c.status === "active" ? "ok" : c.status === "signed" ? "warn" : ""}">${esc(c.status)}</span></td><td class="small">${fmtDate(c.signed_at)}</td></tr>`).join("")}</tbody></table>
      <p class="faint small">${L("Token services are invoiced per agreement.", "Token 服务按合同开具发票。")}</p>` : `<p class="mute small">${L("No agreements yet.", "暂无合同。")}</p>`}
      <a class="btn sm" href="#/token/agreements">${t("agreements")} →</a></div>
  </div>`;
  const p = $("#portal");
  if (p) p.onclick = () => busy(p, async () => { const r = await fn("checkout", { action: "portal" }); location.href = r.url; });
}

export async function renderTeam(view) {
  const ws = state.ws;
  const plan = planById(ws.plan);
  const { data: members } = await sb.from("workspace_members").select("email,role,user_id,created_at").eq("workspace_id", ws.id).order("created_at");
  const owner = ws.role === "owner";
  view.innerHTML = `<h1>${t("team")}</h1>
  <div class="card">
    <div class="row spread"><div><h3>${esc(ws.name)}</h3><div class="faint small">${t("seats")}: ${(members ?? []).length} / ${plan.seats}</div></div>
    ${owner ? `<div class="row"><input id="ws_name" value="${esc(ws.name)}" style="width:220px"><button class="btn sm" id="rename">${t("save")}</button></div>` : ""}</div>
    <table style="margin-top:14px"><thead><tr><th>${t("email")}</th><th>${L("Role", "角色")}</th><th>${L("Status", "状态")}</th><th></th></tr></thead><tbody>
    ${(members ?? []).map((m) => `<tr><td>${esc(m.email)}</td><td>${m.role}</td><td>${m.user_id ? `<span class="pill ok">${L("active", "已加入")}</span>` : `<span class="pill warn">${L("invited", "已邀请")}</span>`}</td>
      <td>${owner && m.role !== "owner" ? `<button class="btn sm danger" data-rm="${esc(m.email)}">${L("Remove", "移除")}</button>` : ""}</td></tr>`).join("")}</tbody></table>
    ${owner ? `<div class="row" style="margin-top:16px;flex-wrap:nowrap"><input id="inv" type="email" placeholder="colleague@company.com"><button class="btn primary" id="invBtn">${t("invite")}</button></div>
      <p class="faint small">${L("Invited people sign up with this email and join automatically.", "被邀请人用该邮箱注册后会自动加入。")}${plan.seats < 2 ? " " + L("Team seats come with Team Edition plans.", "团队席位需团队版套餐。") : ""}</p>` : ""}
  </div>`;
  if (!owner) return;
  $("#rename").onclick = (e) => busy(e.currentTarget, async () => {
    const { error } = await sb.from("workspaces").update({ name: $("#ws_name").value.trim().slice(0, 60) || "Workspace" }).eq("id", ws.id);
    if (error) throw error;
    toast(L("Saved", "已保存"));
  });
  $("#invBtn").onclick = (e) => busy(e.currentTarget, async () => {
    const r = await fn("team", { action: "invite", email: $("#inv").value });
    toast(r.pending ? L("Invitation saved. Ask them to sign up with this email.", "已邀请，请对方用该邮箱注册。") : L("Member added", "成员已加入"));
    renderTeam(view);
  });
  $$("[data-rm]").forEach((b) => (b.onclick = () => busy(b, async () => { await fn("team", { action: "remove", email: b.dataset.rm }); renderTeam(view); })));
}

export async function renderAdmin(view) {
  const [{ data: contracts }, { data: reqs }, { data: models }, { data: wss }] = await Promise.all([
    sb.from("contracts").select("id,contract_no,status,customer,package_id,model_ids,signed_at,signer_name,body_md,body_sha256").order("created_at", { ascending: false }).limit(100),
    sb.from("consulting_requests").select("*").order("created_at", { ascending: false }).limit(100),
    sb.from("models").select("*").order("sort"),
    sb.from("workspaces").select("id,name,plan,plan_status,created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const paid = (wss ?? []).filter((w) => w.plan !== "free");
  const mrr = paid.reduce((a, w) => a + (planById(w.plan).price || 0), 0);
  view.innerHTML = `<h1>${t("admin")}</h1>
  <div class="grid g4"><div class="card"><div class="faint small">${L("Workspaces", "工作区")}</div><div class="kpi">${(wss ?? []).length}</div></div>
  <div class="card"><div class="faint small">${L("Paid GEO", "付费 GEO")}</div><div class="kpi">${paid.length}</div></div>
  <div class="card"><div class="faint small">GEO MRR</div><div class="kpi">$${mrr}</div></div>
  <div class="card"><div class="faint small">${L("Agreements to activate", "待生效合同")}</div><div class="kpi">${(contracts ?? []).filter((c) => c.status === "signed").length}</div></div></div>
  <div class="card" style="margin-top:18px"><h3>${t("agreements")}</h3><table><thead><tr><th>No.</th><th>${L("Customer", "客户")}</th><th>${t("packages")}</th><th>${L("Status", "状态")}</th><th>${L("Signed", "签署")}</th><th></th></tr></thead><tbody>
  ${(contracts ?? []).map((c) => `<tr><td class="mono small">${esc(c.contract_no)}</td><td>${esc(c.customer?.legal_name)}<div class="faint small">${esc(c.customer?.email)} · ${esc(c.customer?.country)}</div></td><td>${esc(c.package_id)}</td>
    <td><span class="pill ${c.status === "active" ? "ok" : c.status === "signed" ? "warn" : ""}">${c.status}</span></td><td class="small">${fmtDate(c.signed_at)}<div class="faint">${esc(c.signer_name)}</div></td>
    <td class="row"><button class="btn sm" data-view="${c.id}">${L("View", "查看")}</button>${c.status === "signed" ? `<button class="btn sm primary" data-act="${c.id}">${L("Activate", "生效")}</button>` : ""}${c.status === "active" ? `<button class="btn sm danger" data-term="${c.id}">${L("Terminate", "终止")}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="6" class="mute">—</td></tr>`}
  </tbody></table></div>
  <div class="card" style="margin-top:18px"><h3>${L("Consulting requests", "咨询需求")}</h3><table><thead><tr><th>${L("Company", "公司")}</th><th>${L("Scope", "范围")}</th><th>${L("Size", "规模")}</th><th>${L("Status", "状态")}</th></tr></thead><tbody>
  ${(reqs ?? []).map((r) => `<tr><td>${esc(r.company)}<div class="faint small">${esc(r.contact_name)} · ${esc(r.email)} ${esc(r.phone ?? "")}</div></td><td class="small">${esc((r.scope ?? []).join(", "))}<div class="faint">${esc(r.message ?? "")}</div></td>
    <td class="small">${r.capacity_mw ? r.capacity_mw + " MW " : ""}${r.gpu_count ? r.gpu_count + " GPU" : ""}<div class="faint">${esc(r.timeline ?? "")} ${esc(r.budget_band ?? "")}</div></td>
    <td><select data-rs="${r.id}" style="width:auto">${["new", "reviewing", "proposal_sent", "won", "lost"].map((s) => `<option ${s === r.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") || `<tr><td colspan="4" class="mute">—</td></tr>`}
  </tbody></table></div>
  <div class="card" style="margin-top:18px"><h3>${L("Model list prices (USD per 1M tokens)", "模型标价（美元 / 百万 Token）")}</h3><table><thead><tr><th>${L("Model", "模型")}</th><th>${L("Input", "输入")}</th><th>${L("Output", "输出")}</th><th>${L("Enabled", "启用")}</th><th></th></tr></thead><tbody>
  ${(models ?? []).map((m) => `<tr><td>${esc(m.name)}<div class="faint small">${esc(m.provider)}</div></td><td><input data-in="${m.id}" value="${m.input_price ?? ""}" style="width:100px" placeholder="quote"></td><td><input data-out="${m.id}" value="${m.output_price ?? ""}" style="width:100px" placeholder="quote"></td>
    <td><input type="checkbox" data-en="${m.id}" ${m.enabled ? "checked" : ""} style="width:auto"></td><td><button class="btn sm" data-sv="${m.id}">${t("save")}</button></td></tr>`).join("")}
  </tbody></table></div>`;

  $$("[data-act]").forEach((b) => (b.onclick = () => busy(b, async () => { await fn("contract", { action: "activate", contract_id: b.dataset.act }); toast(L("Activated, keys are live", "已生效，密钥已启用")); renderAdmin(view); })));
  $$("[data-term]").forEach((b) => (b.onclick = () => { if (confirm(L("Terminate and revoke keys?", "终止合同并吊销密钥？"))) busy(b, async () => { await fn("contract", { action: "terminate", contract_id: b.dataset.term }); renderAdmin(view); }); }));
  $$("[data-view]").forEach((b) => (b.onclick = () => {
    const c = contracts.find((x) => x.id === b.dataset.view);
    const m = modal(`<div class="doc">${md(c.body_md)}</div><p class="faint small mono">SHA-256 ${esc(c.body_sha256)}</p><button class="btn" id="cl">${L("Close", "关闭")}</button>`);
    $("#cl", m.el).onclick = m.close;
  }));
  $$("[data-rs]").forEach((s) => (s.onchange = async () => { const { error } = await sb.from("consulting_requests").update({ status: s.value }).eq("id", s.dataset.rs); toast(error ? friendly(error) : L("Saved", "已保存"), !!error); }));
  $$("[data-sv]").forEach((b) => (b.onclick = () => busy(b, async () => {
    const id = b.dataset.sv;
    const num = (v) => (v.trim() === "" ? null : Number(v));
    const patch = { input_price: num($(`[data-in="${id}"]`).value), output_price: num($(`[data-out="${id}"]`).value), enabled: $(`[data-en="${id}"]`).checked };
    if ([patch.input_price, patch.output_price].some((v) => v !== null && (Number.isNaN(v) || v < 0))) throw new Error("Invalid price");
    const { error } = await sb.from("models").update(patch).eq("id", id);
    if (error) throw error;
    toast(L("Saved", "已保存"));
  })));
}

export { CONFIG };
