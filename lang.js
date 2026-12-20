// Shared zh/EN toggle for all pages. Choice persists in localStorage "lang".
// Each page may define window.I18N = { key: ["中文", "English"], _title: ["…","…"] }
// before loading this file. Elements opt in with data-i="key" (innerHTML),
// data-i-ph="key" (placeholder) or data-i-alt="key" (alt).
(function () {
  var COMMON = {
    brand: ["南海数港", "Nanhai Data Port"],
    brand_sub: ["Nanhai Data Port · Token", "南海数港 · Token"],
    login_reg: ["登录 / 注册", "Sign in / Register"],
    privacy: ["隐私政策", "Privacy Policy"],
    terms: ["服务条款", "Terms of Service"],
    contract: ["合同签约", "Contract"],
    support: ["技术支持", "Support"],
    support_title: ["技术支持", "Technical support"],
    support_scan: ["WeChat: scan to add us", "WeChat: scan to add us"],
    no_wechat: ["No WeChat: ", "No WeChat: "],
    close: ["关闭", "Close"],
    home: ["返回首页", "Back to home"]
  };
  var dict = Object.assign({}, COMMON, window.I18N || {});
  function current() {
    try { return localStorage.getItem("lang") === "en" ? "en" : "zh"; }
    catch (e) { return "zh"; }
  }
  window.t = function (key) {
    var v = dict[key];
    return v ? v[current() === "en" ? 1 : 0] : key;
  };
  window.lang = current;
  function apply() {
    var l = current(), i = l === "en" ? 1 : 0;
    document.documentElement.lang = l === "en" ? "en" : "zh-CN";
    document.documentElement.setAttribute("data-lang", l);
    document.querySelectorAll("[data-i]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i")]; if (v) el.innerHTML = v[i];
    });
    document.querySelectorAll("[data-i-ph]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i-ph")]; if (v) el.placeholder = v[i];
    });
    document.querySelectorAll("[data-i-alt]").forEach(function (el) {
      var v = dict[el.getAttribute("data-i-alt")]; if (v) el.alt = v[i];
    });
    if (dict._title) document.title = dict._title[i];
    var b = document.getElementById("langBtn");
    if (b) b.textContent = l === "en" ? "中文" : "EN";
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: l } }));
  }
  window.applyLang = apply;
  var b = document.getElementById("langBtn");
  if (b) b.addEventListener("click", function () {
    try { localStorage.setItem("lang", current() === "en" ? "zh" : "en"); } catch (e) {}
    apply();
  });
  apply();
})();
