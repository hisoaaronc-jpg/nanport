(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('ndp-support-root')) return;

  var WA_BASE = 'https://wa.me/8619510655537';

  function init() {
    if (document.getElementById('ndp-support-root')) return;
    if (!document.body) return;

    var host = document.createElement('div');
    host.id = 'ndp-support-root';
    host.setAttribute('data-component', 'ndp-support-widget');
    host.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;';

    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

    var style = document.createElement('style');
    style.textContent = [
      ':host{all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;color:#f0ece3;line-height:1.5;-webkit-font-smoothing:antialiased;}',
      '*{box-sizing:border-box;margin:0;padding:0;font-family:inherit;}',
      '.ndp-trigger{display:inline-flex;align-items:center;gap:10px;background:#0f1724;color:#f0ece3;text-decoration:none;border:1px solid rgba(34,197,94,.45);border-radius:999px;padding:10px 16px;font-size:13.5px;font-weight:600;letter-spacing:-.01em;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 1px rgba(240,236,227,.06) inset;transition:background .15s,border-color .15s,transform .15s;}',
      '.ndp-trigger:hover{background:#131d2e;border-color:rgba(34,197,94,.75);transform:translateY(-1px);}',
      '.ndp-trigger:focus-visible{outline:2px solid #e8b36a;outline-offset:2px;}',
      '.ndp-dot{position:relative;width:9px;height:9px;border-radius:50%;background:#22c55e;flex:0 0 9px;box-shadow:0 0 0 3px rgba(34,197,94,.22);}',
      '.ndp-status-sep{width:1px;height:12px;background:rgba(240,236,227,.16);}',
      '.ndp-status-txt{font-size:12px;font-weight:500;color:#86efac;}',
      '@media(max-width:480px){:host{right:12px;bottom:12px;}.ndp-trigger{padding:9px 13px;font-size:13px;}}',
      '@media(prefers-reduced-motion:reduce){.ndp-trigger{transition:none;}}',
      '@media print{:host{display:none!important;}}'
    ].join('');

    var trigger = document.createElement('a');
    trigger.id = 'ndp-wa-trigger';
    trigger.className = 'ndp-trigger';
    trigger.href = WA_BASE;
    trigger.target = '_blank';
    trigger.rel = 'noopener noreferrer';
    trigger.setAttribute('aria-label', 'Support via WhatsApp');
    trigger.title = 'Open WhatsApp';

    var dot = document.createElement('span');
    dot.className = 'ndp-dot';
    dot.setAttribute('aria-hidden', 'true');

    var labelSpan = document.createElement('span');
    labelSpan.textContent = 'Support';

    var sep = document.createElement('span');
    sep.className = 'ndp-status-sep';
    sep.setAttribute('aria-hidden', 'true');

    var statusSpan = document.createElement('span');
    statusSpan.className = 'ndp-status-txt';
    statusSpan.textContent = 'WhatsApp';

    trigger.appendChild(dot);
    trigger.appendChild(labelSpan);
    trigger.appendChild(sep);
    trigger.appendChild(statusSpan);

    window.NdpSupport = {
      open: function () {
        window.open(WA_BASE, '_blank', 'noopener,noreferrer');
      },
      close: function () {},
      getWhatsAppHref: function () {
        return WA_BASE;
      }
    };

    shadow.appendChild(style);
    shadow.appendChild(trigger);
    document.body.appendChild(host);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
