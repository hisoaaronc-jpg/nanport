import { $, busy, esc, fmtDate, L, sb, state, t, toast } from "../core.js";

const SCOPES = [
  ["site", "Site, land & power assessment", "选址、土地与电力评估"],
  ["cooling", "Liquid-cooling architecture (DLC / immersion)", "液冷架构（冷板 / 浸没）"],
  ["supplier", "China supplier matching & RFP", "中国供应商匹配与招标"],
  ["oe", "Owner's engineer & delivery oversight", "业主工程师与交付监理"],
  ["gpu", "GPU cluster & network design", "GPU 集群与网络设计"],
  ["colo", "Colocation sourcing", "托管机房寻源"],
];

export async function renderConsulting(view) {
  const { data: mine } = await sb.from("consulting_requests").select("*").eq("created_by", state.user.id).order("created_at", { ascending: false });
  view.innerHTML = `
  <h1>${t("svc1")}</h1>
  <p class="mute">${t("svc1d")}</p>
  <div class="grid g3" style="margin:18px 0">
    ${[["Readiness Assessment", "就绪度评估", "2–3 weeks", "2–3 周", "Site, power, cooling and compliance review with a go / no-go report.", "选址、电力、制冷与合规评估，输出可行性报告。"],
       ["Architecture & Vendor RFP", "架构设计与供应商招标", "4–6 weeks", "4–6 周", "Reference design, bill of materials and a shortlist of qualified China suppliers.", "参考设计、物料清单及合格中国供应商短名单。"],
       ["Owner's Engineer", "业主工程师", "Monthly retainer", "按月服务", "Independent oversight of build, factory tests, delivery and commissioning.", "独立监督建设、出厂测试、交付与调试。"]]
      .map((x) => `<div class="card"><span class="pill gold">${L(x[2], x[3])}</span><h3 style="margin-top:10px">${L(x[0], x[1])}</h3><p class="mute small">${L(x[4], x[5])}</p></div>`).join("")}
  </div>
  <div class="grid" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px" id="cg">
  <div class="card hl"><h3>${t("request_proposal")}</h3>
    <div class="grid g2">
      <div><label>${L("Company", "公司")} *</label><input id="q_company"></div>
      <div><label>${L("Contact name", "联系人")} *</label><input id="q_contact"></div>
      <div><label>${t("email")} *</label><input id="q_email" type="email" value="${esc(state.user.email)}"></div>
      <div><label>${L("Phone / WhatsApp", "电话 / WhatsApp")}</label><input id="q_phone"></div>
      <div><label>${L("Country of site", "项目所在国")}</label><input id="q_country"></div>
      <div><label>${L("Timeline", "时间计划")}</label><select id="q_time"><option>${L("Within 3 months", "3 个月内")}</option><option>${L("3–6 months", "3–6 个月")}</option><option>${L("6–12 months", "6–12 个月")}</option><option>${L("Exploring", "初步了解")}</option></select></div>
      <div><label>${L("IT capacity (MW)", "IT 容量（MW）")}</label><input id="q_mw" type="number" min="0" step="0.1"></div>
      <div><label>${L("GPU count", "GPU 数量")}</label><input id="q_gpu" type="number" min="0" step="1"></div>
    </div>
    <label>${L("Scope", "服务范围")}</label>
    <div class="grid g2">${SCOPES.map(([k, en, zh]) => `<label class="row" style="gap:8px;margin:2px 0;flex-wrap:nowrap;color:var(--ink)"><input type="checkbox" value="${k}" class="q_scope" style="width:auto"><span class="small">${L(en, zh)}</span></label>`).join("")}</div>
    <label>${L("Project details", "项目说明")}</label><textarea id="q_msg" rows="4"></textarea>
    <button class="btn primary" id="q_go" style="margin-top:16px">${t("request_proposal")}</button>
  </div>
  <div class="card"><h3>${L("Your requests", "我的需求")}</h3>
    ${(mine ?? []).map((r) => `<div style="padding:10px 0;border-bottom:1px solid var(--line2)"><div class="row spread"><b>${esc(r.company)}</b><span class="pill ${r.status === "won" ? "ok" : r.status === "proposal_sent" ? "gold" : ""}">${esc(r.status)}</span></div><div class="faint small">${fmtDate(r.created_at)} · ${esc((r.scope ?? []).join(", "))}</div></div>`).join("") || `<p class="mute small">${L("No requests yet. Our team replies within one business day.", "暂无需求。团队将在一个工作日内回复。")}</p>`}
  </div></div>`;
  if (window.innerWidth < 900) $("#cg").style.gridTemplateColumns = "1fr";
  $("#q_go").onclick = (e) => busy(e.currentTarget, async () => {
    const row = {
      created_by: state.user.id, workspace_id: state.ws.id, service: "compute_strategy",
      company: $("#q_company").value.trim(), contact_name: $("#q_contact").value.trim(), email: $("#q_email").value.trim(),
      phone: $("#q_phone").value.trim() || null, country: $("#q_country").value.trim() || null, timeline: $("#q_time").value,
      capacity_mw: $("#q_mw").value ? Number($("#q_mw").value) : null, gpu_count: $("#q_gpu").value ? Math.round(Number($("#q_gpu").value)) : null,
      scope: [...document.querySelectorAll(".q_scope:checked")].map((x) => x.value), message: $("#q_msg").value.trim() || null,
    };
    if (!row.company || !row.contact_name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email)) throw new Error(L("Please fill company, contact and a valid email", "请填写公司、联系人和有效邮箱"));
    const { error } = await sb.from("consulting_requests").insert(row);
    if (error) throw error;
    toast(L("Request received. We will reply within one business day.", "需求已提交，我们将在一个工作日内回复。"));
    renderConsulting(view);
  });
}
