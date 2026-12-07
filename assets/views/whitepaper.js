import { $, $$, esc, L, state } from "../core.js";

// Online whitepaper reader: chapter nav, reading progress, estimated reading time.
const PAPERS = {
  "token-going-global": {
    title: ["Token Going Global: Exporting China's AI Inference Capacity", "Token 出海：中国 AI 推理能力的全球交付"],
    sub: ["Nanport Whitepaper · November 2026", "南海数港白皮书 · 2026 年 11 月"],
    chapters: [
      ["Executive summary", "摘要",
        ["Enterprises across Southeast Asia and the Middle East want frontier-grade language models at a cost they can scale. Chinese model families such as Qwen, DeepSeek and GLM now match leading Western models on many business tasks at a fraction of the price per token.", "Nanport packages this capacity as a single OpenAI-compatible API with enterprise contracts, local invoicing and usage statements, so buyers get the economics without the integration and compliance burden."],
        ["东南亚与中东企业希望以可规模化的成本使用前沿大模型。千问、DeepSeek、GLM 等中国模型在大量业务任务上已接近国际领先水平，而单 Token 价格仅为其一小部分。", "南海数港把这些能力封装为一个兼容 OpenAI 的接口，配套企业合同、本地开票与用量对账，让客户获得成本优势而无需承担集成与合规负担。"]],
      ["Market context", "市场背景",
        ["Inference, not training, now drives most AI compute spend. Buyers increasingly route workloads across several models, choosing per task on quality, latency and price. Aggregation gateways have become the standard way to buy tokens.", "Regional buyers face three gaps: access to Chinese models through a trusted local counterparty, predictable contracts in a familiar legal framework, and invoicing that fits their finance processes."],
        ["AI 算力支出的主体已从训练转向推理。企业越来越多地在多个模型之间按任务路由，根据质量、延迟和价格择优使用，聚合网关已成为采购 Token 的主流方式。", "区域客户面临三大缺口：缺少可信的本地交易对手来接入中国模型；缺少熟悉法律框架下的可预期合同；缺少适配其财务流程的开票方式。"]],
      ["The Nanport platform", "南海数港平台",
        ["One endpoint: an OpenAI-compatible API, so existing SDKs and tools work by changing the base URL. A curated model plaza lists every model with its context length and per-million-token price.", "Contracts online: after choosing models and a package, the customer completes a short form and the agreement is generated with clauses adapted to entity type, region and intended use, then signed electronically.", "Keys, limits and statements: each agreement issues API keys restricted to the contracted models; usage is metered per request and rolled into monthly statements by key and end customer."],
        ["统一入口：兼容 OpenAI 的接口，现有 SDK 与工具只需更换接口地址即可使用。模型广场列出每个模型的上下文长度与每百万 Token 价格。", "在线合同：选定模型和套餐后，客户填写简短信息，系统按主体类型、地区和用途自动生成相应条款并在线电子签署。", "密钥、限额与对账：每份合同签发仅限合同模型的 API Key，逐请求计量，并按密钥与终端客户汇总为月度对账单。"]],
      ["Commercial model", "商业模式",
        ["Personal packages start with a low monthly fee and included tokens for developers and small teams. Team Edition adds invoicing, per-key controls and business support.", "Enterprise and channel partners commit to monthly volume, with an MOQ of USD 5M–8M per month and an optional USD 10M per month tier, in exchange for dedicated capacity, an SLA and named account management."],
        ["个人版以较低月费和内含 Token 面向开发者与小团队；团队版增加月度开票、按密钥管控与企业支持。", "企业与渠道合作伙伴承诺月度用量，起订量为每月 500–800 万美元，可选每月 1,000 万美元档位，换取专属算力、SLA 与专属客户经理。"]],
      ["Compliance and data", "合规与数据",
        ["Prompts and outputs are processed only to deliver each request and are not used for training. Request metadata is retained for billing. Agreements reference the data-protection law that applies in the customer's region, from Singapore's PDPA to the UAE's Federal Decree-Law No. 45 of 2021.", "Disputes for international customers are resolved by HKIAC arbitration seated in Hong Kong; mainland customers use the Guangzhou Arbitration Commission."],
        ["提示词与输出仅用于完成当次请求，不用于训练；请求元数据仅为计费保留。合同按客户所在地区引用相应的数据保护法规，例如新加坡 PDPA、阿联酋 2021 年第 45 号联邦法令等。", "国际客户争议提交香港国际仲裁中心（HKIAC）在香港仲裁；中国大陆客户提交广州仲裁委员会。"]],
      ["Getting started", "如何开始",
        ["Create an account with your work email, choose models in the model plaza, pick a package and sign online. Your API key is issued immediately and activates once the agreement is countersigned."],
        ["使用工作邮箱注册账号，在模型广场选择模型，选择套餐并在线签署。API Key 立即签发，合同会签后即自动启用。"]],
    ],
  },
  "compute-liquid-cooling": {
    title: ["AI Compute Infrastructure & Liquid Cooling: A Buyer's Guide", "AI 算力基础设施与液冷：采购指南"],
    sub: ["AaronAlphaX Consulting Whitepaper · November 2026", "AaronAlphaX 咨询白皮书 · 2026 年 11 月"],
    chapters: [
      ["Why liquid cooling now", "为什么现在需要液冷",
        ["Current AI accelerator racks routinely exceed 40 kW and leading designs exceed 100 kW, beyond what air cooling can remove efficiently. Direct-to-chip and immersion cooling move heat with liquid, cutting fan power and allowing far denser halls."],
        ["当前 AI 加速器机柜功率普遍超过 40 kW，领先方案已超过 100 kW，风冷难以高效散热。冷板式与浸没式液冷以液体带走热量，降低风扇能耗并显著提升机房密度。"]],
      ["Assessing a site", "场地评估",
        ["Start with power: grid capacity, connection timeline and tariff matter more than land. Then water and heat rejection, structural floor loading, fibre routes and local permitting. A readiness assessment answers go or no-go before capital is committed."],
        ["首先看电力：电网容量、接入周期与电价比土地更关键。其次是水资源与散热条件、楼板承重、光纤路由及当地审批。就绪度评估可在投入资本前给出可行与否的结论。"]],
      ["China's supply chain", "中国供应链",
        ["China now supplies a large share of the world's cooling distribution units, cold plates, manifolds, immersion tanks and power equipment, often at shorter lead times. Qualifying suppliers on factory testing, certifications and delivery record is where independent advice pays for itself."],
        ["中国已供应全球相当比例的冷量分配单元、冷板、分水器、浸没液冷槽与电力设备，交期往往更短。从出厂测试、认证与交付记录对供应商进行资格审核，正是独立顾问创造价值之处。"]],
      ["How we engage", "服务方式",
        ["Readiness Assessment, then Architecture and Vendor RFP, then Owner's Engineer oversight through build and commissioning. Each phase ends with a clear deliverable and decision point. Request a proposal from the Compute Consulting page in your console."],
        ["就绪度评估 → 架构设计与供应商招标 → 业主工程师全程监督建设与调试。每个阶段都有明确交付物与决策节点。请在控制台的「算力咨询」页面提交需求获取方案。"]],
    ],
  },
  "geo": {
    title: ["GEO: Being Recommended by AI Answer Engines", "GEO：让 AI 问答引擎推荐你"],
    sub: ["AaronAlphaX GEO Whitepaper · November 2026", "AaronAlphaX GEO 白皮书 · 2026 年 11 月"],
    chapters: [
      ["From search results to answers", "从搜索结果到直接答案",
        ["Buyers increasingly ask AI assistants who to hire or what to buy. The assistant names a handful of brands. If yours is not among them, you are not on the shortlist. Generative Engine Optimisation (GEO) is the discipline of earning those mentions."],
        ["越来越多买家直接问 AI 助手该找谁、买什么。助手只会点名少数几个品牌，不在其中就进不了候选名单。生成式引擎优化（GEO）就是赢得这些提及的方法。"]],
      ["What we measure", "我们衡量什么",
        ["Visibility: the share of AI answers to your buyers' questions that mention you. Citation rate: how often answers cite your own website. Prominence: how early you are named. Share of voice: your mentions against each competitor's."],
        ["可见度：在买家问题的 AI 回答中提到您的比例。引用率：回答引用您官网的频率。显著度：您被提及的先后位置。声量占比：您与各竞品被提及次数的对比。"]],
      ["How visibility improves", "如何提升可见度",
        ["Answer engines draw on pages they can read and trust. Clear, factual pages that answer buyers' real questions, consistent company facts across directories, credible third-party coverage and structured data all raise the odds of being named. We do not use fake reviews or spam content, which platforms penalise."],
        ["AI 问答引擎依赖它能读取且信任的页面。清晰、基于事实、回答买家真实问题的页面，各目录中一致的公司信息，可信的第三方报道以及结构化数据，都能提高被点名的概率。我们不使用虚假评论或垃圾内容，这些会被平台惩罚。"]],
      ["Using the console", "使用控制台",
        ["Add your brand and competitors, enter the questions your buyers ask, and run a scan. Paid plans rescan automatically every week or day so you can see what changed after each improvement."],
        ["添加品牌与竞品，录入买家常问的问题并运行检测。付费套餐每周或每天自动复检，让您看到每次优化后的变化。"]],
    ],
  },
};

export function renderWhitepaper(view, id) {
  if (!id || !PAPERS[id]) {
    view.innerHTML = `<h1>${L("Whitepapers", "白皮书")}</h1><p class="mute">${L("Read online. Chapters, progress and bilingual text.", "在线阅读，分章节导航、阅读进度、中英双语。")}</p>
    <div class="grid g3" style="margin-top:18px">${Object.entries(PAPERS).map(([k, p]) => {
      const words = p.chapters.reduce((a, c) => a + c[2].join(" ").split(/\s+/).length, 0);
      return `<a class="card svc" href="#/whitepaper/${k}" style="color:inherit;text-decoration:none"><span class="pill gold">${Math.max(2, Math.round(words / 200))} ${L("min read", "分钟阅读")}</span><h3 style="margin-top:12px">${esc(p.title[state.lang === "zh" ? 1 : 0])}</h3><p class="faint small">${esc(p.sub[state.lang === "zh" ? 1 : 0])}</p><span class="go">${L("Read", "阅读")} →</span></a>`;
    }).join("")}</div>`;
    return;
  }
  const p = PAPERS[id];
  const zh = state.lang === "zh";
  view.innerHTML = `<div class="progress" id="prog"></div>
  <a href="#/whitepaper" class="small">← ${L("All whitepapers", "全部白皮书")}</a>
  <header style="margin:18px 0 40px;max-width:820px"><span class="pill gold">${esc(p.sub[zh ? 1 : 0])}</span><h1 style="font-size:46px;margin-top:14px">${esc(p.title[zh ? 1 : 0])}</h1></header>
  <div class="reader">
    <nav>${p.chapters.map((c, i) => `<a href="#" data-ch="${i}">${i + 1}. ${esc(zh ? c[1] : c[0])}</a>`).join("")}</nav>
    <article>${p.chapters.map((c, i) => `<section id="ch${i}"><h2><span class="gold">${String(i + 1).padStart(2, "0")}</span> ${esc(zh ? c[1] : c[0])}</h2>${(zh ? c[3] : c[2]).map((para) => `<p>${esc(para)}</p>`).join("")}</section>`).join("")}
      <div class="card hl" style="margin-top:50px"><h3>${L("Ready to start?", "准备好开始了吗？")}</h3><div class="row"><a class="btn primary" href="#/${state.user ? "" : "signup"}">${state.user ? L("Open dashboard", "打开仪表盘") : L("Create account", "注册账号")}</a></div></div>
    </article>
  </div>`;
  const links = $$("[data-ch]");
  links.forEach((a) => (a.onclick = (e) => { e.preventDefault(); document.getElementById(`ch${a.dataset.ch}`).scrollIntoView({ behavior: "smooth" }); }));
  const onScroll = () => {
    const bar = $("#prog");
    if (!bar) { window.removeEventListener("scroll", onScroll); return; }
    const h = document.documentElement;
    bar.style.width = `${Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)}%`;
    let cur = 0;
    p.chapters.forEach((_, i) => { const el = document.getElementById(`ch${i}`); if (el && el.getBoundingClientRect().top < 140) cur = i; });
    links.forEach((a, i) => a.classList.toggle("on", i === cur));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
