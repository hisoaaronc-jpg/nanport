/* Token package configurator (draft) + live consumption refresh.
   Boundary: registering only configures a draft. No quota, no charge and
   no key activation until qualification, a signed contract, an invoice
   and received prepayment. Rates and the enterprise minimum are
   confirmed in writing in the contract — never invented here. */
(function () {
  "use strict";
  var dash = document.getElementById("dash");
  if (!dash || document.querySelector(".pkg")) return;

  var ROUTES = [
    ["wan3.0-video", "Text-to-video · 720p tested end to end"],
    ["wan3.0-video-prime", "Text-to-video, prime tier"],
    ["wan2.7-image-pro", "Text-to-image"],
    ["Xing4.1-Preview", "Text, code and agent tasks"]
  ];

  var card = document.createElement("div");
  card.className = "pkg";
  card.id = "package";
  card.innerHTML =
    "<h3>Configure your token package</h3>" +
    '<p class="boundary">Anyone who registers can configure a package draft here. ' +
    "<b>A draft grants no quota and charges nothing.</b> The path stays fixed: " +
    "qualification first, signed contract second, prepayment third, key last. " +
    "Rates and the enterprise minimum are confirmed in writing in the contract. " +
    "Consumption appears online below the moment calls land — HP is remaining calls, " +
    "MP is prepaid balance, XP is used calls.</p>" +
    '<div class="routes" role="group" aria-label="Live routes">' +
    ROUTES.map(function (r, i) {
      return '<label class="route"><input type="checkbox" data-route="' + r[0] + '"' +
        (i === 0 ? " checked" : "") + "><span>" + r[0] +
        ' <span class="live">Live</span><small>' + r[1] + "</small></span></label>";
    }).join("") +
    "</div>" +
    '<div class="pkg-grid">' +
    '<label>Company<input id="pkg-company" autocomplete="organization" placeholder="Company legal name"></label>' +
    '<label>Country<input id="pkg-country" autocomplete="country-name" placeholder="Operating country"></label>' +
    '<label>Estimated calls / month<input id="pkg-calls" type="number" min="0" step="1" inputmode="numeric" placeholder="e.g. 50000"></label>' +
    '<label>Estimated video seconds / month<input id="pkg-seconds" type="number" min="0" step="1" inputmode="numeric" placeholder="Optional"></label>' +
    '<label>Term<select id="pkg-term"><option value="12 months, prepaid monthly">12 months, prepaid monthly</option></select></label>' +
    '<label>Start<select id="pkg-start"><option>As soon as contract and prepayment clear</option><option>Within this quarter</option><option>Planning ahead</option></select></label>' +
    "</div>" +
    '<label style="margin-top:14px">Use case<textarea id="pkg-use" placeholder="What will the tokens produce, for whom, in which markets?"></textarea></label>' +
    '<div class="pkg-summary" id="pkg-summary" aria-live="polite"></div>' +
    '<div class="pkg-actions">' +
    '<a class="btn gold sm" id="pkg-send" href="#">Send package for qualification</a>' +
    '<a class="btn ghost sm" href="/contract/">Generate the contract</a>' +
    '<button class="btn ghost sm" type="button" id="pkg-copy">Copy summary</button>' +
    '<span class="pkg-note" id="pkg-note">Draft saves on this device only.</span>' +
    "</div>" +
    '<div class="live-sync"><span class="dot" aria-hidden="true"></span>' +
    '<span id="pkg-live">Live consumption: waiting for account data.</span>' +
    '<button class="btn ghost sm" type="button" id="pkg-refresh">Refresh now</button>' +
    '<a href="/statement/">Statement</a><a href="/usage/">Usage &amp; archive</a></div>';

  var stats = dash.querySelector(".stats");
  if (stats && stats.parentNode) stats.parentNode.insertBefore(card, stats.nextSibling);
  else dash.insertBefore(card, dash.firstChild);

  function $(id) { return document.getElementById(id); }
  function email() {
    var w = document.getElementById("who");
    return (w && w.textContent.trim()) || "guest";
  }
  function draftKey() { return "np_package_" + email(); }
  function val(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function routes() {
    return Array.prototype.slice
      .call(card.querySelectorAll("[data-route]:checked"))
      .map(function (e) { return e.getAttribute("data-route"); });
  }
  function summary() {
    var r = routes();
    var lines = [
      "Nanhai Data Port — token package draft",
      "Account: " + email(),
      "Company: " + (val("pkg-company") || "—"),
      "Country: " + (val("pkg-country") || "—"),
      "Live routes: " + (r.length ? r.join(", ") : "none selected"),
      "Estimated calls / month: " + (val("pkg-calls") || "—"),
      "Estimated video seconds / month: " + (val("pkg-seconds") || "—"),
      "Term: " + val("pkg-term"),
      "Start: " + val("pkg-start"),
      "Use case: " + (val("pkg-use") || "—"),
      "Boundary: draft only. No quota, no charge, no key activation until qualification, signed contract, invoice and received prepayment. Rates and enterprise minimum confirmed in writing."
    ];
    return lines.join("\n");
  }
  function render() {
    var s = summary();
    $("pkg-summary").textContent = s;
    $("pkg-send").href =
      "mailto:hisoaaronc@gmail.com?subject=" +
      encodeURIComponent("Token package qualification — " + (val("pkg-company") || email())) +
      "&body=" + encodeURIComponent(s);
    try {
      var d = {};
      ["pkg-company", "pkg-country", "pkg-calls", "pkg-seconds", "pkg-term", "pkg-start", "pkg-use"]
        .forEach(function (id) { d[id] = val(id); });
      d.routes = routes();
      localStorage.setItem(draftKey(), JSON.stringify(d));
      localStorage.setItem("np_package_latest", JSON.stringify(d));
    } catch (e) {}
  }
  function restore() {
    try {
      var d = JSON.parse(localStorage.getItem(draftKey()) || "null");
      if (!d) return;
      Object.keys(d).forEach(function (id) {
        var e = $(id);
        if (e && typeof d[id] === "string") e.value = d[id];
      });
      if (Array.isArray(d.routes)) {
        card.querySelectorAll("[data-route]").forEach(function (e) {
          e.checked = d.routes.indexOf(e.getAttribute("data-route")) >= 0;
        });
      }
    } catch (e) {}
  }
  card.addEventListener("input", render);
  card.addEventListener("change", render);
  $("pkg-copy").addEventListener("click", function () {
    var done = function () { $("pkg-note").textContent = "Summary copied."; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary()).then(done, done);
    } else done();
  });

  /* Live consumption: re-read the account every 30s while the dashboard
     is open. HP/MP/XP bars already observe the stat values, so they
     move on their own when consumption lands. */
  var lastUsed = null;
  function stamp(delta) {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    var ss = String(now.getSeconds()).padStart(2, "0");
    $("pkg-live").textContent =
      "Live consumption · updated " + hh + ":" + mm + ":" + ss +
      (delta > 0 ? " · +" + delta + " calls since last check" : " · auto-refresh 30s");
  }
  function refresh() {
    if (dash.style.display === "none" || document.hidden) return;
    if (typeof window.npRefresh !== "function") return;
    Promise.resolve(window.npRefresh()).then(function () {
      var u = document.getElementById("used");
      var used = u ? parseFloat(String(u.textContent).replace(/[^0-9.-]/g, "")) : NaN;
      var delta = (!isNaN(used) && lastUsed !== null) ? used - lastUsed : 0;
      if (!isNaN(used)) lastUsed = used;
      stamp(delta);
      render();
    }).catch(function () {});
  }
  $("pkg-refresh").addEventListener("click", refresh);
  setInterval(refresh, 30 * 1000);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) refresh();
  });

  restore();
  render();
  /* Account email arrives after login; re-key the draft then. */
  var who = document.getElementById("who");
  if (who) new MutationObserver(function () { restore(); render(); stamp(0); })
    .observe(who, { childList: true, characterData: true, subtree: true });
})();
