// Static model fallback: the 8 IDs returned by https://api.aaronalphax.com/v1/models
// (checked 2026-12-19). Pages render these immediately, then refresh from the
// API if it responds; a failed or empty response leaves this list in place,
// so the page never sits on "loading".
// English only. The legacy "zh" field name is kept (with an English value)
// so older render code that reads m.zh does not break.
window.NP_MODELS = [
  { id: "wan3.0-video", zh: "Alibaba Wan 3.0 video model", en: "Alibaba Wan 3.0 video model" },
  { id: "wan3.0-video-prime", zh: "Alibaba Wan 3.0 video model, Prime", en: "Alibaba Wan 3.0 video model, Prime" },
  { id: "wan2.7-image-pro", zh: "Alibaba Wan 2.7 image model, Pro", en: "Alibaba Wan 2.7 image model, Pro" },
  { id: "wan2.7-image", zh: "Alibaba Wan 2.7 image model", en: "Alibaba Wan 2.7 image model" },
  { id: "Xing-Video2.0", zh: "China Telecom Xing video model", en: "China Telecom Xing video model" },
  { id: "Xing4.1-Preview", zh: "China Telecom Xing model, Preview", en: "China Telecom Xing model, Preview" },
  { id: "TeleChat3-438B-A24B", zh: "China Telecom TeleChat3 text chat model", en: "China Telecom TeleChat3 text chat model" },
  { id: "Xing-VL2.0", zh: "China Telecom Xing multimodal model", en: "China Telecom Xing multimodal model" }
];
// Calls render(list) now with the static list, and again only if the API
// returns a non-empty list (known descriptions are kept by ID).
// Unknown models are shown by ID only: the API description is never
// displayed, so non-English upstream text cannot reach the page.
window.npLoadModels = function (render) {
  render(window.NP_MODELS);
  fetch("https://api.aaronalphax.com/v1/models")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var list = (d && d.data) || [];
      if (!list.length) return;
      var known = {};
      window.NP_MODELS.forEach(function (m) { known[m.id] = m; });
      render(list.map(function (m) {
        return known[m.id] || { id: m.id, zh: "", en: "" };
      }));
    })
    .catch(function () { /* keep static fallback */ });
};
