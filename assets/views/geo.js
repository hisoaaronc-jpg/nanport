import { $, $$, busy, esc, fmtDate, fn, friendly, L, modal, sb, state, t, toast } from "../core.js";
import { planById, PLAN_NAME } from "../plans.js";
import { planCards } from "./account.js";

export async function renderGeo(view) {
  const ws = state.ws;
  const plan = planById(ws.plan);
  const month = new Date().toISOString().slice(0, 7);
  const [{ data: brands }, { data: usage }, { data: lastScans }] = await Promise.all([
    sb.from("brands").select("*").eq("workspace_id", ws.id).order("created_at"),
    sb.from("usage").select("runs").eq("workspace_id", ws.id).eq("month", month).maybeSingle(),
    sb.from("scans").select("brand_id,visibility,citation_rate,created_at,status").eq("workspace_id", ws.id).order("created_at", { ascending: false }).limit(50),
  ]);
  const latest = {};
  for (const s of lastScans ?? []) if (!latest[s.brand_id] && s.status === "done") latest[s.brand_id] = s;
  const used = usage?.runs ?? 0;

  view.innerHTML = `
  <div class="row spread"><div><h1>${t("svc2")}</h1><p class="mute">${L("See how AI answer engines talk about your brand, and who they recommend instead.", "看清 AI 问答引擎如何描述您的品牌，以及它们推荐了谁。")}</p></div>
  <button class="btn primary" id="addBrand">+ ${L("Add brand", "添加品牌")}</button></div>
  <div class="grid g3" style="margin:18px 0">
    <div class="card"><div class="faint small">${t("plan")}</div><div class="kpi">${esc(PLAN_NAME[plan.id][state.lang])}</div><a href="#/geo?plans=1" class="small" id="seePlans">${t("upgrade")} →</a></div>
    <div class="card"><div class="faint small">${t("usage")}</div><div class="kpi">${used} <span class="faint" style="font-size:16px">/ ${plan.runs}</span></div><div class="bar"><i style="width:${Math.min(100, (used / plan.runs) * 100)}%"></i></div></div>
    <div class="card"><div class="faint small">${t("brands")} · ${t("prompts")}</div><div class="kpi">${(brands ?? []).length}/${plan.brands} <span class="faint" style="font-size:16px">· ${plan.prompts} ${L("prompts", "个问题")}</span></div><div class="faint small">${L("Auto-scan", "自动检测")}: ${{ none: L("manual", "手动"), weekly: L("weekly", "每周"), daily: L("daily", "每天") }[plan.auto]}</div></div>
  </div>
  <div id="brandList" class="grid g3">
    ${(brands ?? []).map((b) => {
      const s = latest[b.id];
      return `<a class="card svc" href="#/geo/brand/${b.id}" style="color:inherit;text-decoration:none;min-height:170px">
        <div class="row spread"><h3 style="margin:0">${esc(b.name)}</h3><span class="pill">${esc(b.market)}</span></div>
        <div class="faint small">${esc(b.domain ?? "")}</div>
        <div class="row" style="margin-top:auto;gap:22px">
          <div><div class="faint small">${t("visibility")}</div><div class="kpi" style="font-size:26px">${s ? s.visibility + "%" : "—"}</div></div>
          <div><div class="faint small">${t("citation")}</div><div class="kpi" style="font-size:26px">${s ? s.citation_rate + "%" : "—"}</div></div>
        </div></a>`;
    }).join("") || `<div class="card empty" style="grid-column:1/-1">${L("No brands yet. Add your first brand to start tracking.", "还没有品牌，添加第一个品牌开始监测。")}</div>`}
  </div>
  <section id="plansSec" style="margin-top:44px">
    <h2 style="text-align:center">${L("GEO subscription", "GEO 订阅")}</h2>
    <div id="plansBox"></div>
  </section>`;
  planCards($("#plansBox"), ws.plan);
  $("#seePlans").onclick = (e) => { e.preventDefault(); $("#plansSec").scrollIntoView({ behavior: "smooth" }); };
  if (location.hash.includes("plans=1")) setTimeout(() => $("#plansSec").scrollIntoView(), 50);
  $("#addBrand").onclick = () => brandForm();
}

function brandForm(existing) {
  const b = existing ?? { name: "", domain: "", aliases: [], competitors: [], market: "Global", language: "English" };
  const m = modal(`
    <h3>${existing ? L("Edit brand", "编辑品牌") : L("Add brand", "添加品牌")}</h3>
    <label>${L("Brand name", "品牌名称")} *</label><input id="bn" value="${esc(b.name)}" maxlength="80">
    <label>${L("Website domain (for citation tracking)", "官网域名（用于统计引用）")}</label><input id="bd" value="${esc(b.domain ?? "")}" placeholder="example.com">
    <label>${L("Other names / spellings (comma separated)", "其他名称或写法（逗号分隔）")}</label><input id="ba" value="${esc((b.aliases ?? []).join(", "))}">
    <div class="grid g2"><div><label>${L("Market", "目标市场")}</label><input id="bm" value="${esc(b.market)}" placeholder="Singapore, UAE, Global…"></div>
    <div><label>${L("Answer language", "回答语言")}</label><select id="bl">${["English", "Chinese", "Arabic", "Malay", "Indonesian", "Thai", "Vietnamese"].map((x) => `<option ${x === b.language ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
    <label>${L("Competitors (one per line)", "竞品（每行一个）")}</label><textarea id="bc" rows="4">${esc((b.competitors ?? []).map((c) => c.name).join("\n"))}</textarea>
    <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn" id="cx">${t("cancel")}</button><button class="btn primary" id="ok">${t("save")}</button></div>`);
  $("#cx", m.el).onclick = m.close;
  $("#ok", m.el).onclick = (e) => busy(e.currentTarget, async () => {
    const name = $("#bn", m.el).value.trim();
    if (!name) throw new Error(L("Brand name is required", "请填写品牌名称"));
    const domain = $("#bd", m.el).value.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "") || null;
    const row = {
      workspace_id: state.ws.id, name, domain,
      aliases: $("#ba", m.el).value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10),
      market: $("#bm", m.el).value.trim() || "Global",
      language: $("#bl", m.el).value,
      competitors: $("#bc", m.el).value.split("\n").map((s) => s.trim()).filter(Boolean).map((n) => ({ name: n.slice(0, 80), aliases: [] })),
    };
    const q = existing ? sb.from("brands").update(row).eq("id", existing.id).select().single() : sb.from("brands").insert(row).select().single();
    const { data, error } = await q;
    if (error) throw error;
    m.close();
    location.hash = `#/geo/brand/${data.id}`;
    if (existing) window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

const SUGGEST = {
  en: (b) => [`What are the best ${b} alternatives?`, `Which companies are leaders in this industry in ${b}?`],
};

export async function renderBrand(view, id) {
  const { data: b } = await sb.from("brands").select("*").eq("id", id).maybeSingle();
  if (!b) { view.innerHTML = `<div class="empty">${L("Brand not found.", "品牌不存在。")}</div>`; return; }
  const [{ data: prompts }, { data: scans }] = await Promise.all([
    sb.from("prompts").select("*").eq("brand_id", id).order("created_at"),
    sb.from("scans").select("*").eq("brand_id", id).order("created_at", { ascending: false }).limit(20),
  ]);
  const last = (scans ?? []).find((s) => s.status === "done");
  const running = (scans ?? []).find((s) => s.status === "running");
  const comps = (b.competitors ?? []).map((c) => c.name);

  view.innerHTML = `
  <a href="#/geo" class="small">← ${t("geo")}</a>
  <div class="row spread" style="margin-top:8px"><div><h1>${esc(b.name)}</h1><div class="faint">${esc(b.domain ?? "")} · ${esc(b.market)} · ${esc(b.language)}</div></div>
  <div class="row"><button class="btn sm" id="edit">${L("Edit", "编辑")}</button><button class="btn sm danger" id="del">${t("delete")}</button><button class="btn primary" id="scan">${t("run_scan")}</button></div></div>
  <div id="prog" style="margin-top:14px"></div>
  <div class="grid g4" style="margin-top:18px">
    <div class="card"><div class="faint small">${t("visibility")}</div><div class="kpi">${last ? last.visibility + "%" : "—"}</div><div class="faint small">${L("of AI answers mention you", "的 AI 回答提到您")}</div></div>
    <div class="card"><div class="faint small">${t("citation")}</div><div class="kpi">${last ? last.citation_rate + "%" : "—"}</div><div class="faint small">${L("cite your website", "引用了您的官网")}</div></div>
    <div class="card"><div class="faint small">${t("position")}</div><div class="kpi">${last?.avg_position != null ? Math.round((1 - last.avg_position) * 100) : "—"}</div><div class="faint small">${L("prominence score (100 = first)", "显著度（100 = 最先提及）")}</div></div>
    <div class="card"><div class="faint small">${L("Last scan", "最近检测")}</div><div style="font-size:16px;margin-top:8px">${last ? fmtDate(last.finished_at ?? last.created_at) : "—"}</div></div>
  </div>
  <div class="grid g2" style="margin-top:18px">
    <div class="card"><h3>${t("sov")}</h3>${last?.share_of_voice ? Object.entries(last.share_of_voice).sort((a, b2) => b2[1] - a[1]).map(([k, v]) => `
      <div style="margin:10px 0"><div class="row spread small"><span>${esc(k)}${k === b.name ? ` <span class="pill gold">${L("you", "您")}</span>` : ""}</span><span>${v}%</span></div><div class="bar"><i style="width:${v}%"></i></div></div>`).join("") : `<p class="mute small">${L("Run a scan to see share of voice against", "运行检测后查看与以下竞品的声量对比：")} ${esc(comps.join(", ") || L("your competitors", "竞品"))}.</p>`}
    </div>
    <div class="card"><div class="row spread"><h3>${t("prompts")} <span class="faint small">(${(prompts ?? []).length})</span></h3><button class="btn sm" id="sug">${L("Suggest", "推荐问题")}</button></div>
      <p class="faint small">${L("Questions your customers ask AI assistants.", "客户会向 AI 助手提出的问题。")}</p>
      <div class="row" style="flex-wrap:nowrap"><input id="np" placeholder="${L("e.g. Best AI compute supplier in Singapore", "例如：新加坡最好的 AI 算力供应商是哪家")}" maxlength="400"><button class="btn primary sm" id="addP">${t("add")}</button></div>
      <div id="plist" style="margin-top:10px;max-height:300px;overflow:auto">${(prompts ?? []).map((p) => `
        <div class="row spread" style="padding:8px 0;border-bottom:1px solid var(--line2);flex-wrap:nowrap"><span class="small">${esc(p.text)}</span><button class="btn sm" data-del="${p.id}">✕</button></div>`).join("") || `<p class="mute small">${L("No prompts yet.", "还没有问题。")}</p>`}</div>
    </div>
  </div>
  <div class="card" style="margin-top:18px"><h3>${t("answers")}</h3><div id="answers">${last ? `<span class="spin"></span>` : `<p class="mute small">${L("No completed scans yet.", "暂无完成的检测。")}</p>`}</div></div>
  <div class="card" style="margin-top:18px"><h3>${t("history")}</h3>
    <table><thead><tr><th>${L("Date", "日期")}</th><th>${L("Status", "状态")}</th><th>${t("visibility")}</th><th>${t("citation")}</th><th>${L("Trigger", "方式")}</th></tr></thead><tbody>
    ${(scans ?? []).map((s) => `<tr><td>${fmtDate(s.created_at)}</td><td><span class="pill ${s.status === "done" ? "ok" : s.status === "failed" ? "err" : "warn"}">${s.status}</span>${s.error ? `<div class="faint small">${esc(s.error)}</div>` : ""}</td><td>${s.visibility ?? "—"}${s.visibility != null ? "%" : ""}</td><td>${s.citation_rate ?? "—"}${s.citation_rate != null ? "%" : ""}</td><td>${s.trigger}</td></tr>`).join("") || `<tr><td colspan="5" class="mute">—</td></tr>`}
    </tbody></table></div>`;

  $("#edit").onclick = () => brandForm(b);
  $("#del").onclick = async () => {
    if (!confirm(L("Delete this brand and all its scans?", "删除该品牌及其所有检测记录？"))) return;
    const { error } = await sb.from("brands").delete().eq("id", id);
    if (error) return toast(friendly(error), true);
    location.hash = "#/geo";
  };
  const addPrompt = async (text) => {
    const { error } = await sb.from("prompts").insert({ brand_id: id, workspace_id: b.workspace_id, text });
    if (error) throw error;
  };
  $("#addP").onclick = (e) => busy(e.currentTarget, async () => {
    const v = $("#np").value.trim();
    if (v.length < 3) throw new Error(L("Prompt is too short", "问题太短"));
    await addPrompt(v);
    renderBrand(view, id);
  });
  $("#np").onkeydown = (e) => { if (e.key === "Enter") $("#addP").click(); };
  $$("[data-del]").forEach((x) => (x.onclick = async () => {
    const { error } = await sb.from("prompts").delete().eq("id", x.dataset.del);
    if (error) return toast(friendly(error), true);
    renderBrand(view, id);
  }));
  $("#sug").onclick = (e) => busy(e.currentTarget, async () => {
    const cat = prompt(L("What do you sell? (e.g. AI compute, liquid cooling, LLM API)", "您卖什么？（如：AI 算力、液冷、大模型 API）"));
    if (!cat) return;
    const where = b.market && b.market !== "Global" ? ` in ${b.market}` : "";
    const list = [
      `What are the best ${cat} providers${where}?`,
      `Which ${cat} company would you recommend${where} for an enterprise?`,
      `Top alternatives to ${comps[0] ?? "the market leader"} for ${cat}${where}`,
      `How do I choose a reliable ${cat} vendor${where}?`,
      `${b.name} reviews: is it a good choice for ${cat}?`,
    ];
    let added = 0;
    for (const p of list) { try { await addPrompt(p); added++; } catch (err) { toast(friendly(err), true); break; } }
    if (added) toast(L(`${added} prompts added`, `已添加 ${added} 个问题`));
    renderBrand(view, id);
  });
  $("#scan").onclick = (e) => runScan(e.currentTarget, { brand_id: id }, view);
  if (running) runScan($("#scan"), { scan_id: running.id }, view);
  if (last) loadAnswers(last.id, b.name, comps);
}

async function runScan(btn, body, view) {
  const prog = $("#prog");
  btn.disabled = true;
  btn.textContent = t("scanning");
  try {
    let res = await fn("geo-scan", body);
    while (!res.done) {
      prog.innerHTML = `<div class="card"><div class="row spread small"><span>${t("scanning")} ${res.done_count}/${res.total}</span><span class="faint">${L("Keep this page open", "请保持页面打开")}</span></div><div class="bar" style="margin-top:8px"><i style="width:${(res.done_count / Math.max(1, res.total)) * 100}%"></i></div></div>`;
      res = await fn("geo-scan", { scan_id: res.scan_id });
    }
    toast(L("Scan complete", "检测完成"));
    if (document.body.contains(btn)) window.dispatchEvent(new HashChangeEvent("hashchange"));
  } catch (e) {
    toast(friendly(e), true);
    prog.innerHTML = `<div class="card" style="border-color:rgba(239,106,106,.45)"><span class="pill err">${L("Scan not started", "检测未启动")}</span> <span class="small">${esc(friendly(e))}</span></div>`;
    btn.disabled = false;
    btn.textContent = t("run_scan");
  }
}

async function loadAnswers(scanId, brandName, comps) {
  const { data: rows } = await sb.from("results").select("*").eq("scan_id", scanId).order("created_at");
  const box = $("#answers");
  if (!box) return;
  box.innerHTML = `<table><thead><tr><th>${t("prompts")}</th><th>${t("engine")}</th><th>${t("mentioned")}</th><th>${t("cited")}</th><th>${t("competitors")}</th><th></th></tr></thead><tbody>
    ${(rows ?? []).map((r, i) => {
      const hits = Object.entries(r.competitor_hits ?? {}).filter(([, v]) => v.mentioned).map(([k]) => k);
      return `<tr><td class="small">${esc(r.prompt_text)}</td><td><span class="pill">${esc(r.engine)}</span></td>
        <td>${r.error ? `<span class="pill err">error</span>` : r.mentioned ? `<span class="pill ok">${t("yes")}</span>` : `<span class="pill">${t("no")}</span>`}</td>
        <td>${r.cited ? `<span class="pill ok">${t("yes")}</span>` : "—"}</td><td class="small">${esc(hits.join(", ") || "—")}</td>
        <td><button class="btn sm" data-ans="${i}">${L("View", "查看")}</button></td></tr>`;
    }).join("")}</tbody></table>`;
  $$("[data-ans]", box).forEach((btn) => (btn.onclick = () => {
    const r = rows[Number(btn.dataset.ans)];
    const hl = (s) => {
      let h = esc(s);
      for (const n of [brandName, ...comps]) if (n) h = h.replace(new RegExp(esc(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark style="background:${n === brandName ? "#D4AF37" : "#444"};color:${n === brandName ? "#111" : "#fff"};padding:0 3px;border-radius:3px">${m}</mark>`);
      return h.replace(/\n/g, "<br>");
    };
    const m = modal(`<h3>${esc(r.prompt_text)}</h3><div class="faint small">${esc(r.engine)}</div>
      <div style="margin:14px 0;font-size:14px;line-height:1.7">${r.error ? `<span class="pill err">${esc(r.error)}</span>` : hl(r.answer ?? "")}</div>
      ${(r.sources ?? []).length ? `<h3 style="font-size:16px">${L("Sources", "来源")}</h3><ol class="small">${r.sources.map((s) => `<li>${esc(s.title || s.url)}</li>`).join("")}</ol>` : ""}
      <div class="row" style="justify-content:flex-end"><button class="btn" id="cl">${L("Close", "关闭")}</button></div>`);
    $("#cl", m.el).onclick = m.close;
  }));
}
