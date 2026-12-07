export const DICT = {
  en: {
    console: "Console", dashboard: "Dashboard", geo: "GEO", token: "Nanport", consulting: "Compute Consulting",
    whitepaper: "Whitepaper", billing: "Billing", team: "Team", admin: "Admin", signout: "Sign out", signin: "Sign in", signup: "Create account",
    email: "Email", password: "Password", forgot: "Forgot password?", reset_send: "Send reset link", new_password: "New password",
    have_account: "Already have an account?", no_account: "New here?", welcome: "Welcome back",
    tagline: "Compute strategy, AI search visibility and token services, in one console.",
    svc1: "Compute Infrastructure Strategy & Technical Consulting", svc1d: "Site and power assessment, liquid-cooling architecture, China supplier matching and owner's engineering for AI data centres.",
    svc2: "GEO · AI Search Visibility", svc2d: "Track how ChatGPT-style answer engines mention and cite your brand against competitors, then grow your share of AI answers.",
    svc3: "Token Value-Added Services", svc3d: "Nanport: Qwen, DeepSeek and GLM through one OpenAI-compatible API, with contracts, keys and usage in one place.",
    open: "Open", personal: "Personal", teamed: "Team Edition", per_month: "/ month", subscribe: "Subscribe now", current: "Current plan",
    contact_sales: "Contact sales", request_proposal: "Request proposal", loading: "Loading…", save: "Save", cancel: "Cancel", delete: "Delete",
    add: "Add", brands: "Brands", prompts: "Prompts", competitors: "Competitors", run_scan: "Run scan", scanning: "Scanning…",
    visibility: "Visibility", citation: "Citation rate", position: "Avg. position", sov: "Share of voice", history: "Scan history",
    answers: "Answers", engine: "Engine", mentioned: "Mentioned", cited: "Cited", yes: "Yes", no: "No",
    plan: "Plan", usage: "Usage this month", upgrade: "Upgrade", manage_sub: "Manage subscription",
    models: "Model Plaza", packages: "Packages", select_models: "Select models", continue: "Continue", back: "Back",
    agreements: "Agreements", keys: "API keys", docs: "Quick start", sign: "Sign agreement", signed: "Signed",
    customer_info: "Customer details", review: "Review agreement", signature: "Signature", done: "Done",
    invite: "Invite member", seats: "Seats",
  },
  zh: {
    console: "控制台", dashboard: "仪表盘", geo: "GEO", token: "南海数港", consulting: "算力咨询",
    whitepaper: "白皮书", billing: "账单", team: "团队", admin: "管理", signout: "退出", signin: "登录", signup: "注册账号",
    email: "邮箱", password: "密码", forgot: "忘记密码？", reset_send: "发送重置链接", new_password: "新密码",
    have_account: "已有账号？", no_account: "还没有账号？", welcome: "欢迎回来",
    tagline: "算力战略、AI 搜索可见度与 Token 服务，一个控制台全部管理。",
    svc1: "算力基础设施战略与技术咨询", svc1d: "选址与电力评估、液冷架构设计、中国供应商匹配，以及 AI 数据中心业主工程师服务。",
    svc2: "GEO · AI 搜索可见度", svc2d: "监测 AI 问答引擎如何提及和引用您的品牌与竞品，持续提升品牌在 AI 回答中的占比。",
    svc3: "Token 增值服务", svc3d: "南海数港：通过一个兼容 OpenAI 的接口调用千问、DeepSeek、GLM，合同、密钥与用量统一管理。",
    open: "进入", personal: "个人版", teamed: "团队版", per_month: "/ 月", subscribe: "立即订阅", current: "当前套餐",
    contact_sales: "联系销售", request_proposal: "获取方案", loading: "加载中…", save: "保存", cancel: "取消", delete: "删除",
    add: "添加", brands: "品牌", prompts: "监测问题", competitors: "竞品", run_scan: "开始检测", scanning: "检测中…",
    visibility: "可见度", citation: "引用率", position: "平均位置", sov: "声量占比", history: "检测记录",
    answers: "AI 回答", engine: "引擎", mentioned: "提及", cited: "引用", yes: "是", no: "否",
    plan: "套餐", usage: "本月用量", upgrade: "升级", manage_sub: "管理订阅",
    models: "模型广场", packages: "套餐", select_models: "选择模型", continue: "下一步", back: "上一步",
    agreements: "合同", keys: "API 密钥", docs: "快速接入", sign: "签署合同", signed: "已签署",
    customer_info: "客户信息", review: "审阅合同", signature: "签名", done: "完成",
    invite: "邀请成员", seats: "席位",
  },
};

export function detectLang() {
  const saved = localStorage.getItem("lang");
  if (saved === "en" || saved === "zh") return saved;
  return (navigator.language || "en").toLowerCase().startsWith("zh") ? "zh" : "en";
}
