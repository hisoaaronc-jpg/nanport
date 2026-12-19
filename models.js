// Static model fallback: the 8 IDs returned by https://api.aaronalphax.com/v1/models
// (checked 2026-12-19). Pages render these immediately, then refresh from the
// API if it responds; a failed or empty response leaves this list in place,
// so the page never sits on "loading".
window.NP_MODELS = [
  { id: "wan3.0-video", zh: "阿里万相 Wan3.0 视频模型", en: "Alibaba Wan 3.0 video model" },
  { id: "wan3.0-video-prime", zh: "阿里万相 Wan3.0 视频模型 Prime 版", en: "Alibaba Wan 3.0 video model, Prime" },
  { id: "wan2.7-image-pro", zh: "阿里万相 2.7 图像模型 Pro 版", en: "Alibaba Wan 2.7 image model, Pro" },
  { id: "wan2.7-image", zh: "阿里万相 2.7 图像模型", en: "Alibaba Wan 2.7 image model" },
  { id: "Xing-Video2.0", zh: "中国电信星辰视频模型", en: "China Telecom Xing video model" },
  { id: "Xing4.1-Preview", zh: "中国电信星辰模型 Preview 版", en: "China Telecom Xing model, Preview" },
  { id: "TeleChat3-438B-A24B", zh: "中国电信 TeleChat3 文本对话模型", en: "China Telecom TeleChat3 text chat model" },
  { id: "Xing-VL2.0", zh: "中国电信星辰多模态模型", en: "China Telecom Xing multimodal model" }
];
// Calls render(list) now with the static list, and again only if the API
// returns a non-empty list (known descriptions are kept by ID).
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
        return known[m.id] || { id: m.id, zh: m.description || "", en: m.description || "" };
      }));
    })
    .catch(function () { /* keep static fallback */ });
};
