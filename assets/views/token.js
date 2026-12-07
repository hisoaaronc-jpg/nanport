import { $, $$, busy, esc, fmtDate, fn, friendly, L, md, modal, sb, state, t, toast } from "../core.js";
import { CONFIG } from "../config.js";

const SEL_KEY = "nd_sel";
const getSel = () => { try { return JSON.parse(sessionStorage.getItem(SEL_KEY)) ?? { models: [], pkg: null }; } catch { return { models: [], pkg: null }; } };
const setSel = (s) => sessionStorage.setItem(SEL_KEY, JSON.stringify(s));
const price = (v) => (v == null ? L("Quote", "询价") : `$${Number(v)}`);

/** Alibaba-style Personal / Team package cards. */
export async function tokenPackageCards(el, publicMode = false, onPick) {
  const { data: pkgs } = await sb.from("token_packages").select("*").eq("enabled", true).order("sort");
  let edition = "personal";
  const draw = () => {
    const list = (pkgs ?? []).filter((p) => p.edition === edition);
    el.innerHTML = `
    <div style="text-align:center"><div class="seg"><button data-e="personal" class="${edition === "personal" ? "on" : ""}">Personal</button><button data-e="team" class="${edition === "team" ? "on" : ""}">Team Edition</button></div></div>
    <div class="plans">${list.map((p, i) => {
      const feats = state.lang === "zh" ? p.features_zh : p.features_en;
      return `<div class="plan ${i === 1 || p.id === "t_growth" ? "rec" : ""}">
        <h3>${esc(state.lang === "zh" ? p.name_zh : p.name_en)}</h3>
        <div class="price">${p.monthly_usd != null ? `$${p.monthly_usd}<small> ${t("per_month")}</small>${p.list_usd ? `<s>$${p.list_usd} ${t("per_month")}</s>` : ""}` : `<span style="font-size:30px">${L("Custom", "定制报价")}</span>`}</div>
        <p class="mute small">${p.credits_m_tokens != null ? L(`${Number(p.credits_m_tokens).toLocaleString()}M tokens / month included`, `每月含 ${Number(p.credits_m_tokens).toLocaleString()} 百万 Token`) : L("Committed volume, dedicated capacity", "承诺用量，专属算力")}</p>
        <ul><li>${esc(p.concurrency ?? "")}</li>${(feats ?? []).map((f) => `<li>${esc(f)}</li>`).join("")}${p.min_term_months > 1 ? `<li>${L(`Minimum term ${p.min_term_months} months`, `最短 ${p.min_term_months} 个月`)}</li>` : ""}</ul>
        <button class="btn ${i === 1 || p.id === "t_growth" ? "primary" : ""} block" data-pk="${p.id}">${L("Subscribe now", "立即订阅")}</button>
      </div>`;
    }).join("")}</div>`;
    $$("[data-e]", el).forEach((b) => (b.onclick = () => { edition = b.dataset.e; draw(); }));
    $$("[data-pk]", el).forEach((b) => (b.onclick = () => {
      if (!state.user) { import("./market.js").then(({ authModal }) => authModal("signup")); return; }
      const s = getSel(); s.pkg = b.dataset.pk; setSel(s);
      if (onPick) onPick(b.dataset.pk); else location.hash = "#/token";
    }));
  };
  draw();
}

export async function renderToken(view) {
  const { data: models } = await sb.from("models").select("*").eq("enabled", true).order("sort");
  const sel = getSel();
  sel.models = sel.models.filter((id) => (models ?? []).some((m) => m.id === id));
  let filter = "all";
  view.innerHTML = `
  <div class="row spread"><div><h1>${L("Nanport", "南海数港")}</h1><p class="mute">${L("Subscribe flexibly. Pick your models and package, sign online, and get an OpenAI-compatible API key.", "订阅，灵活选择。选模型和套餐、在线签约，即刻获得兼容 OpenAI 的 API Key。")}</p></div>
  <div class="row"><a class="btn" href="#/token/agreements">${t("agreements")} · ${t("keys")}</a></div></div>
  <h2 style="margin-top:22px">① ${t("models")}</h2>
  <div class="row" id="flt" style="margin:8px 0 14px">${[["all", L("All", "全部")], ["text", L("Text", "文本")], ["vision", L("Vision", "视觉")], ["coding", L("Coding", "编程")], ["reasoning", L("Reasoning", "推理")]].map(([k, v]) => `<button class="btn sm ${k === "all" ? "primary" : ""}" data-f="${k}">${v}</button>`).join("")}</div>
  <div class="grid g3" id="mgrid"></div>
  <h2 style="margin-top:40px;text-align:center">② ${L("Subscribe. Choose flexibly.", "订阅。灵活选择。")}</h2>
  <div id="pk"></div>
  <div class="card hl" id="bar" style="position:sticky;bottom:14px;margin-top:26px;z-index:5"></div>`;
  const drawModels = () => {
    const list = (models ?? []).filter((m) => filter === "all" || m.modality === filter || (m.tags ?? []).includes(filter));
    $("#mgrid").innerHTML = list.map((m) => `
      <div class="card mcard ${sel.models.includes(m.id) ? "sel" : ""}" data-m="${m.id}">
        <span class="chk">${sel.models.includes(m.id) ? "✓" : ""}</span>
        <div class="faint small">${esc(m.provider)} · ${esc(m.family)}</div>
        <h3 style="margin:6px 0">${esc(m.name)}</h3>
        <p class="mute small" style="min-height:44px">${esc(state.lang === "zh" ? m.description_zh : m.description_en)}</p>
        <div class="row small" style="gap:16px"><span>${L("Input", "输入")} <b>${price(m.input_price)}</b></span><span>${L("Output", "输出")} <b>${price(m.output_price)}</b></span>${m.context_k ? `<span class="faint">${m.context_k}K ctx</span>` : ""}</div>
        <div class="faint small">${L("per 1M tokens", "每百万 Token")}</div>
      </div>`).join("");
    $$("[data-m]").forEach((c) => (c.onclick = () => {
      const id = c.dataset.m;
      sel.models = sel.models.includes(id) ? sel.models.filter((x) => x !== id) : [...sel.models, id];
      setSel(sel); drawModels(); drawBar();
    }));
  };
  const drawBar = () => {
    const pkName = sel.pkg ? sel.pkg : null;
    $("#bar").innerHTML = `<div class="row spread"><div class="small"><b>${sel.models.length}</b> ${L("models selected", "个模型已选")} · ${L("Package", "套餐")}: <b>${esc(pkName ?? L("not chosen", "未选择"))}</b></div>
      <button class="btn primary" id="next" ${sel.models.length && sel.pkg ? "" : "disabled"}>${L("Generate agreement", "生成合同")} →</button></div>`;
    $("#next").onclick = () => (location.hash = "#/token/contract");
  };
  $$("[data-f]").forEach((b) => (b.onclick = () => { filter = b.dataset.f; $$("[data-f]").forEach((x) => x.classList.toggle("primary", x === b)); drawModels(); }));
  drawModels();
  await tokenPackageCards($("#pk"), false, (pk) => { sel.pkg = pk; setSel(sel); drawBar(); $("#bar").scrollIntoView({ behavior: "smooth", block: "end" }); toast(L("Package selected", "已选择套餐")); });
  drawBar();
}

const COUNTRIES_REGION = { cn: "Mainland China", hk: "Hong Kong SAR", sea: "Southeast Asia", me: "Middle East", other: "Other" };

export async function renderContractWizard(view) {
  const sel = getSel();
  if (!sel.models.length || !sel.pkg) { location.hash = "#/token"; return; }
  const draft = JSON.parse(sessionStorage.getItem("nd_cust") || "null") ?? { type: "company", region: "sea", use_case: "end_user", email: state.user.email };
  const step = (n) => `<div class="steps">${[t("select_models"), t("customer_info"), t("review"), t("done")].map((s, i) => `<span class="${i < n ? "done" : i === n ? "on" : ""}">${i + 1}. ${s}</span>`).join("")}</div>`;

  const form = () => {
    view.innerHTML = `${step(1)}<h1>${t("customer_info")}</h1><p class="mute">${L("Clauses adapt to your entity type, region and intended use.", "条款会根据您的主体类型、地区和用途自动调整。")}</p>
    <div class="card"><div class="grid g2">
      <div><label>${L("Entity type", "主体类型")}</label><select id="c_type"><option value="company">${L("Company", "企业")}</option><option value="individual">${L("Individual", "个人")}</option></select></div>
      <div><label>${L("Region", "地区")}</label><select id="c_region">${Object.entries(COUNTRIES_REGION).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
      <div><label>${L("Legal name", "法定名称")} *</label><input id="c_legal_name" maxlength="160"></div>
      <div><label>${L("Registration no. (companies)", "注册号（企业）")}</label><input id="c_reg_no" maxlength="80"></div>
      <div><label>${L("Country", "国家")} *</label><input id="c_country" maxlength="80"></div>
      <div><label>${L("Intended use", "用途")}</label><select id="c_use_case"><option value="end_user">${L("Own use", "自用")}</option><option value="reseller">${L("Resale / white-label", "转售 / 白标")}</option></select></div>
      <div style="grid-column:1/-1"><label>${L("Registered address", "注册地址")} *</label><input id="c_address" maxlength="300"></div>
      <div><label>${L("Contact name", "联系人")} *</label><input id="c_contact_name" maxlength="80"></div>
      <div><label>${L("Title", "职务")}</label><input id="c_title" maxlength="80"></div>
      <div><label>${t("email")} *</label><input id="c_email" type="email" maxlength="160"></div>
      <div><label>${L("Phone", "电话")}</label><input id="c_phone" maxlength="40"></div>
    </div>
    <div class="row" style="justify-content:space-between;margin-top:20px"><a class="btn" href="#/token">← ${t("back")}</a><button class="btn primary" id="prev">${t("review")} →</button></div></div>`;
    for (const k of Object.keys(draft)) { const el = $(`#c_${k}`); if (el) el.value = draft[k] ?? ""; }
    $("#prev").onclick = (e) => busy(e.currentTarget, async () => {
      const c = {};
      for (const k of ["type", "region", "legal_name", "reg_no", "country", "use_case", "address", "contact_name", "title", "email", "phone"]) c[k] = $(`#c_${k}`).value.trim();
      sessionStorage.setItem("nd_cust", JSON.stringify(c));
      const r = await fn("contract", { action: "preview", workspace_id: state.ws.id, package_id: sel.pkg, model_ids: sel.models, customer: c });
      review(c, r.body_md);
    });
  };

  const review = (c, body) => {
    view.innerHTML = `${step(2)}<h1>${t("review")}</h1>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) 340px;gap:20px" id="rv">
      <div class="doc">${md(body)}</div>
      <div class="card hl" style="align-self:start;position:sticky;top:84px">
        <h3>${t("sign")}</h3>
        <label>${L("Full name of signatory", "签署人姓名")} *</label><input id="s_name" value="${esc(c.contact_name)}">
        <label>${L("Title", "职务")}</label><input id="s_title" value="${esc(c.title ?? "")}">
        <label>${t("signature")} *</label><canvas class="sigpad" id="pad" width="600" height="300"></canvas>
        <div class="row spread small" style="margin-top:6px"><span class="faint">${L("Draw with finger or mouse", "用手指或鼠标签名")}</span><a href="#" id="clr">${L("Clear", "清除")}</a></div>
        <label class="row" style="gap:8px;color:var(--ink);flex-wrap:nowrap"><input type="checkbox" id="agree" style="width:auto"> <span class="small">${L("I have read the Agreement and am authorised to sign it on behalf of the Customer.", "我已阅读本合同，并有权代表客户签署。")}</span></label>
        <button class="btn primary block" id="signBtn" style="margin-top:14px">${t("sign")}</button>
        <button class="btn block" id="edit" style="margin-top:8px">← ${L("Edit details", "修改信息")}</button>
        <p class="faint small" style="margin-top:10px">${L("Your signature, time, IP and a SHA-256 fingerprint of the text are recorded. The agreement takes effect when countersigned by Nanport.", "系统将记录签名、时间、IP 及合同文本 SHA-256 指纹。合同经南海数港会签后生效。")}</p>
      </div></div>`;
    if (window.innerWidth < 900) $("#rv").style.gridTemplateColumns = "1fr";
    const pad = $("#pad"), ctx = pad.getContext("2d");
    ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.strokeStyle = "#111";
    let drawing = false, inked = 0;
    const pt = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * (pad.width / r.width), (e.clientY - r.top) * (pad.height / r.height)]; };
    pad.onpointerdown = (e) => { drawing = true; pad.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pt(e)); };
    pad.onpointermove = (e) => { if (!drawing) return; ctx.lineTo(...pt(e)); ctx.stroke(); inked++; };
    pad.onpointerup = pad.onpointercancel = () => (drawing = false);
    $("#clr").onclick = (e) => { e.preventDefault(); ctx.clearRect(0, 0, pad.width, pad.height); inked = 0; };
    $("#edit").onclick = form;
    $("#signBtn").onclick = (e) => busy(e.currentTarget, async () => {
      if (inked < 15) throw new Error(L("Please draw your signature", "请先签名"));
      if (!$("#agree").checked) throw new Error(L("Please confirm the checkbox", "请勾选确认"));
      const r = await fn("contract", {
        action: "sign", workspace_id: state.ws.id, package_id: sel.pkg, model_ids: sel.models, customer: c,
        signer_name: $("#s_name").value, signer_title: $("#s_title").value, agree: true, signature_png: pad.toDataURL("image/png"),
      });
      sessionStorage.removeItem(SEL_KEY); sessionStorage.removeItem("nd_cust");
      done(r);
    });
  };

  const done = (r) => {
    view.innerHTML = `${step(3)}<div class="card hl" style="max-width:720px;margin:0 auto">
      <h1>${L("Agreement signed", "合同已签署")}</h1>
      <p class="mute">${L("Agreement", "合同编号")} <b class="mono">${esc(r.contract_no)}</b>. ${L("Your API key is below. It is shown only once, so copy it now. It activates as soon as the agreement is countersigned.", "以下是您的 API Key，仅显示一次，请立即复制。合同会签后即自动启用。")}</p>
      <div class="keybox" id="k">${esc(r.api_key)}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="cp">${L("Copy key", "复制密钥")}</button><a class="btn" href="#/token/agreements">${t("agreements")} →</a></div>
      <p class="faint small mono" style="margin-top:14px">SHA-256 ${esc(r.sha256)}</p></div>`;
    $("#cp").onclick = () => navigator.clipboard.writeText(r.api_key).then(() => toast(L("Copied", "已复制")));
  };
  form();
}

export async function renderAgreements(view, params) {
  const ws = state.ws;
  const month = params.get("m") ?? new Date().toISOString().slice(0, 7);
  const [{ data: contracts }, { data: keys }, { data: lines }] = await Promise.all([
    sb.from("contracts").select("id,contract_no,status,package_id,model_ids,signed_at,countersigned_at,body_md,body_sha256,customer").eq("workspace_id", ws.id).order("created_at", { ascending: false }),
    sb.from("api_keys").select("id,name,prefix,status,contract_id,customer_ref,created_at,last_used_at,allowed_models,service_tier,cache_enabled,rpm_limit").eq("workspace_id", ws.id).order("created_at"),
    sb.rpc("statement_lines", { ws: ws.id, month }),
  ]);
  const total = (lines ?? []).reduce((a, l) => a + (l.amount_usd != null ? Number(l.amount_usd) : 0), 0);
  const tok = (lines ?? []).reduce((a, l) => a + Number(l.prompt_tokens) + Number(l.completion_tokens), 0);
  const months = [...Array(6)].map((_, i) => { const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i); return d.toISOString().slice(0, 7); });
  const base = CONFIG.API_BASE;

  view.innerHTML = `
  <a href="#/token" class="small">← ${L("Nanport", "南海数港")}</a>
  <h1 style="margin-top:8px">${t("agreements")} · ${t("keys")} · ${L("Statements", "对账单")}</h1>
  <div class="card"><h3>${t("agreements")}</h3>
    <table><thead><tr><th>No.</th><th>${t("packages")}</th><th>${L("Models", "模型")}</th><th>${L("Status", "状态")}</th><th>${L("Signed", "签署")}</th><th></th></tr></thead><tbody>
    ${(contracts ?? []).map((c) => `<tr><td class="mono small">${esc(c.contract_no)}</td><td>${esc(c.package_id)}</td><td class="small">${esc(c.model_ids.join(", "))}</td>
      <td><span class="pill ${c.status === "active" ? "ok" : c.status === "signed" ? "warn" : ""}">${c.status === "signed" ? L("awaiting countersignature", "待会签") : c.status}</span></td><td class="small">${fmtDate(c.signed_at)}</td>
      <td class="row"><button class="btn sm" data-v="${c.id}">${L("View", "查看")}</button>${c.status === "active" ? `<button class="btn sm" data-nk="${c.id}">+ ${L("Key", "密钥")}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="6" class="mute">${L("No agreements yet.", "暂无合同。")} <a href="#/token">${L("Choose models", "选择模型")}</a></td></tr>`}
    </tbody></table></div>

  <div class="card" style="margin-top:18px"><h3>${t("keys")}</h3>
    <p class="faint small">${L("Label each key with the end customer it serves to get per-customer statements (multi-tenant).", "为每个密钥标注其服务的终端客户，即可按客户出对账单（多租户）。")}</p>
    <table><thead><tr><th>${L("Name", "名称")}</th><th>${L("End customer", "终端客户")}</th><th>${L("Key", "密钥")}</th><th>${L("Tier", "服务等级")}</th><th>${L("Cache", "缓存")}</th><th>RPM</th><th>${L("Status", "状态")}</th><th>${L("Last used", "最近使用")}</th><th></th></tr></thead><tbody>
    ${(keys ?? []).map((k) => `<tr><td><input data-kn="${k.id}" value="${esc(k.name)}" style="width:130px"></td><td><input data-kc="${k.id}" value="${esc(k.customer_ref ?? "")}" style="width:150px" placeholder="—"></td>
      <td class="mono small">${esc(k.prefix)}…</td>
      <td><select data-kt="${k.id}" style="width:auto">${[["standard", L("Standard 1.0×", "标准 1.0×")], ["priority", L("Priority 1.5×", "优先 1.5×")], ["flex", L("Flex 0.8×", "弹性 0.8×")]].map(([v, n]) => `<option value="${v}" ${k.service_tier === v ? "selected" : ""}>${n}</option>`).join("")}</select></td>
      <td><input type="checkbox" data-kx="${k.id}" ${k.cache_enabled ? "checked" : ""} style="width:auto"></td>
      <td class="small">${Math.floor(k.rpm_limit * (k.service_tier === "priority" ? 2 : k.service_tier === "flex" ? 0.5 : 1))}</td><td><span class="pill ${k.status === "active" ? "ok" : k.status === "pending" ? "warn" : "err"}">${k.status}</span></td><td class="small">${k.last_used_at ? fmtDate(k.last_used_at) : "—"}</td>
      <td class="row"><button class="btn sm" data-ks="${k.id}">${t("save")}</button>${k.status !== "revoked" ? `<button class="btn sm danger" data-kr="${k.id}">${L("Revoke", "吊销")}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="9" class="mute">—</td></tr>`}
    </tbody></table>
    <p class="faint small">${L("Priority: 1.5× rates, 2× rate limit. Flex: 0.8× rates, half the rate limit. Cache: identical requests within 1 hour billed at 10%. As set out in Section 4 of your agreement.", "优先：1.5 倍费率、2 倍限流；弹性：0.8 倍费率、限流减半；缓存：1 小时内相同请求按 10% 计费。详见合同第 4 条。")}</p></div>

  <div class="card" style="margin-top:18px" id="stmt">
    <div class="row spread"><h3>${L("Monthly statement", "月度对账单")}</h3><div class="row"><select id="mon" style="width:auto">${months.map((m) => `<option ${m === month ? "selected" : ""}>${m}</option>`).join("")}</select><button class="btn sm" id="csv">CSV</button><button class="btn sm" id="pr">${L("Print / PDF", "打印 / PDF")}</button></div></div>
    <div class="grid g3" style="margin:12px 0"><div><div class="faint small">${L("Requests", "请求数")}</div><div class="kpi">${(lines ?? []).reduce((a, l) => a + Number(l.requests), 0).toLocaleString()}</div></div>
      <div><div class="faint small">${L("Tokens", "Token 数")}</div><div class="kpi">${tok.toLocaleString()}</div></div>
      <div><div class="faint small">${L("Overage at agreement rates", "按合同费率计超额用量")}</div><div class="kpi">$${total.toFixed(2)}</div></div></div>
    <table><thead><tr><th>${L("Key", "密钥")}</th><th>${L("End customer", "终端客户")}</th><th>${L("Model", "模型")}</th><th>${L("Tier", "等级")}</th><th>${L("Requests", "请求")}</th><th>${L("Input tokens", "输入")}</th><th>${L("Output tokens", "输出")}</th><th>${L("Amount", "金额")}</th></tr></thead><tbody>
    ${(lines ?? []).map((l) => `<tr><td>${esc(l.key_name)}</td><td>${esc(l.customer_ref ?? "—")}</td><td>${esc(l.model)}</td><td>${esc(l.service_tier)}</td><td>${l.requests}${Number(l.cached_requests) ? ` <span class="faint">(${l.cached_requests} ${L("cached", "缓存")})</span>` : ""}</td><td>${Number(l.prompt_tokens).toLocaleString()}</td><td>${Number(l.completion_tokens).toLocaleString()}</td><td>${l.amount_usd != null ? "$" + Number(l.amount_usd).toFixed(4) : L("per agreement", "按合同")}</td></tr>`).join("") || `<tr><td colspan="8" class="mute">${L("No usage in this month.", "本月暂无用量。")}</td></tr>`}
    </tbody></table>
    <p class="faint small">${L("Billed as your agreement sets out: package fee in advance, usage beyond included tokens in arrears, excluding taxes. Included tokens show as $0.", "按合同约定计费：套餐费预收，超出内含 Token 的用量后付，不含税。内含额度内显示 $0。")}</p>
  </div>

  <div class="card" style="margin-top:18px"><h3>${t("docs")}</h3>
    <p class="mute small">${L("Use any OpenAI SDK. Set the base URL and your key:", "使用任意 OpenAI SDK，设置接口地址和密钥即可：")}</p>
    <div class="code">curl ${esc(base)}/v1/chat/completions \\
  -H "Authorization: Bearer nd-YOUR_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"qwen-plus","messages":[{"role":"user","content":"Hello"}]}'</div>
    <div class="code" style="margin-top:10px">from openai import OpenAI
client = OpenAI(base_url="${esc(base)}/v1", api_key="nd-YOUR_KEY")
print(client.chat.completions.create(model="qwen-plus", messages=[{"role": "user", "content": "Hello"}]).choices[0].message.content)</div>
    <p class="faint small">${L("Endpoints: /v1/chat/completions (streaming supported), /v1/embeddings, /v1/models.", "接口：/v1/chat/completions（支持流式）、/v1/embeddings、/v1/models。")}</p>
  </div>`;

  $("#mon").onchange = () => (location.hash = `#/token/agreements?m=${$("#mon").value}`);
  $("#csv").onclick = () => {
    const rows = [["key", "end_customer", "model", "tier", "requests", "prompt_tokens", "completion_tokens", "amount_usd"], ...(lines ?? []).map((l) => [l.key_name, l.customer_ref ?? "", l.model, l.service_tier, l.requests, l.prompt_tokens, l.completion_tokens, l.amount_usd ?? ""])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `statement-${month}.csv`;
    a.click();
  };
  $("#pr").onclick = () => {
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>Statement ${month}</title><style>body{font-family:Georgia,serif;padding:40px;color:#111}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:6px;text-align:left;font-size:13px}</style></head><body>
      <h2>Nanport · Statement ${month}</h2><p>${esc(ws.name)}<br>Guangzhou Xinqiao Technology Development Co., Ltd.</p>${$("#stmt table").outerHTML}<p>Total at list price: $${total.toFixed(2)}</p></body></html>`);
    w.document.close(); w.print();
  };
  $$("[data-v]").forEach((b) => (b.onclick = () => {
    const c = contracts.find((x) => x.id === b.dataset.v);
    const m = modal(`<div class="doc">${md(c.body_md)}</div><p class="faint small mono">SHA-256 ${esc(c.body_sha256)}</p><div class="row"><button class="btn" id="pc">${L("Print / PDF", "打印 / PDF")}</button><button class="btn" id="cl">${L("Close", "关闭")}</button></div>`);
    $("#cl", m.el).onclick = m.close;
    $("#pc", m.el).onclick = () => { const w = window.open("", "_blank"); w.document.write(`<html><head><title>${esc(c.contract_no)}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;line-height:1.6}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:5px}</style></head><body>${md(c.body_md)}<p style="font-size:11px">SHA-256 ${esc(c.body_sha256)}</p></body></html>`); w.document.close(); w.print(); };
  }));
  $$("[data-nk]").forEach((b) => (b.onclick = () => busy(b, async () => {
    const name = prompt(L("Key name (e.g. production, client A)", "密钥名称（如 production、客户A）")) ?? "";
    const r = await fn("keys", { action: "create", contract_id: b.dataset.nk, name });
    const m = modal(`<h3>${L("New API key", "新 API 密钥")}</h3><p class="mute small">${L("Shown only once.", "仅显示一次。")}</p><div class="keybox">${esc(r.api_key)}</div><div class="row" style="margin-top:12px"><button class="btn primary" id="cp">${L("Copy", "复制")}</button><button class="btn" id="cl">${L("Close", "关闭")}</button></div>`);
    $("#cp", m.el).onclick = () => navigator.clipboard.writeText(r.api_key).then(() => toast(L("Copied", "已复制")));
    $("#cl", m.el).onclick = () => { m.close(); renderAgreements(view, params); };
  })));
  $$("[data-kr]").forEach((b) => (b.onclick = () => { if (confirm(L("Revoke this key? Apps using it will stop working.", "吊销此密钥？使用它的应用将停止工作。"))) busy(b, async () => { await fn("keys", { action: "revoke", key_id: b.dataset.kr }); renderAgreements(view, params); }); }));
  $$("[data-ks]").forEach((b) => (b.onclick = () => busy(b, async () => {
    const id = b.dataset.ks;
    const { error } = await sb.from("api_keys").update({ name: $(`[data-kn="${id}"]`).value.trim().slice(0, 40) || "key", customer_ref: $(`[data-kc="${id}"]`).value.trim().slice(0, 80) || null, service_tier: $(`[data-kt="${id}"]`).value, cache_enabled: $(`[data-kx="${id}"]`).checked }).eq("id", id);
    if (error) throw error;
    toast(L("Saved", "已保存"));
    renderAgreements(view, params);
  })));
}
