// English-only site. Kept as a compatibility shim for pages that still
// define window.I18N before loading this file and use data-i (innerHTML),
// data-i-ph (placeholder), data-i-alt (alt), _title, window.t,
// window.lang() or window.applyLang().
// I18N values may be a plain English string or a legacy [zh, en] pair;
// the English entry is always used. There is no language switcher.
(function () {
  var COMMON = {
    brand: "Nanhai Data Port",
    brand_sub: "Token Gateway",
    login_reg: "Sign in / Register",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    contract: "Contract",
    support: "Support",
    support_title: "Technical support",
    support_scan: "Use the Support button at the bottom right for a prefilled WhatsApp business inquiry.",
    no_wechat: "Email: ",
    close: "Close",
    home: "Back to home"
  };
  var dict = Object.assign({}, COMMON, window.I18N || {});
  function pick(v) {
    if (Array.isArray(v)) return v[1] != null ? v[1] : v[0];
    return v;
  }
  window.t = function (key) {
    var v = pick(dict[key]);
    return v != null ? v : key;
  };
  window.lang = function () { return "en"; };
  function apply() {
    try { localStorage.setItem("lang", "en"); } catch (e) {}
    document.documentElement.lang = "en";
    document.documentElement.setAttribute("data-lang", "en");
    document.querySelectorAll("[data-i]").forEach(function (el) {
      var v = pick(dict[el.getAttribute("data-i")]);
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll("[data-i-ph]").forEach(function (el) {
      var v = pick(dict[el.getAttribute("data-i-ph")]);
      if (v != null) el.placeholder = v;
    });
    document.querySelectorAll("[data-i-alt]").forEach(function (el) {
      var v = pick(dict[el.getAttribute("data-i-alt")]);
      if (v != null) el.alt = v;
    });
    var title = pick(dict._title);
    if (title != null) document.title = title;
    var b = document.getElementById("langBtn");
    if (b) b.remove();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: "en" } }));
  }
  window.applyLang = apply;
  apply();
})();
