(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (document.getElementById('ndp-support-root')) return;

  var WA_BASE = 'https://wa.me/8619510655537';
  var EMAIL = 'sales@aaronalphax.com';

  function buildMessage(fields) {
    var company = (fields.company || '').trim() || '[Your company legal name]';
    var contact = (fields.contact || '').trim() || '[Company website or work email]';
    var role = (fields.role || '').trim() || '[Your name and role/title]';
    var usecase = (fields.usecase || '').trim() || '[Production use case & target models]';
    var volume = (fields.volume || '').trim() || '[Approx. monthly usage & target timeline]';

    return [
      'Hello Nanhai Data Port team,',
      '',
      'I am submitting a business inquiry for cross-border Chinese AI model API access:',
      '',
      '1. Company Name: ' + company,
      '2. Company Website or Business Email: ' + contact,
      '3. Contact Name & Role: ' + role,
      '4. Specific Use Case & Target Models: ' + usecase,
      '5. Approx. Monthly Usage & Timeline: ' + volume,
      '',
      'Upfront terms acknowledged:',
      '- Genuine B2B inquiry evaluating a paid pilot or contracted prepaid usage (not price-only comparison or credit/deferred payment).',
      '- Model availability, upstream authorization scope, pricing, DPA/data routing, and SLA require written confirmation and verification before activation.'
    ].join('\n');
  }

  function buildWaHref(fields) {
    return WA_BASE + '?text=' + encodeURIComponent(buildMessage(fields));
  }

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
      '.ndp-wrap{position:relative;display:flex;flex-direction:column;align-items:flex-end;}',
      '.ndp-trigger{display:inline-flex;align-items:center;gap:10px;background:#0f1724;color:#f0ece3;border:1px solid rgba(34,197,94,.45);border-radius:999px;padding:10px 16px;font-size:13.5px;font-weight:600;letter-spacing:-.01em;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 1px rgba(240,236,227,.06) inset;transition:background .15s,border-color .15s,transform .15s;}',
      '.ndp-trigger:hover{background:#131d2e;border-color:rgba(34,197,94,.72);transform:translateY(-1px);}',
      '.ndp-trigger:focus-visible{outline:2px solid #e8b36a;outline-offset:2px;}',
      '.ndp-dot{position:relative;width:9px;height:9px;border-radius:50%;background:#22c55e;flex:0 0 9px;box-shadow:0 0 0 3px rgba(34,197,94,.22);}',
      '.ndp-status-sep{width:1px;height:12px;background:rgba(240,236,227,.16);}',
      '.ndp-status-txt{font-size:12px;font-weight:500;color:#86efac;}',
      '.ndp-panel{display:none;width:min(396px,calc(100vw - 24px));max-height:min(650px,calc(100vh - 90px));overflow-y:auto;margin-bottom:12px;background:#0b111b;color:#f0ece3;border:1px solid rgba(240,236,227,.15);border-radius:14px;box-shadow:0 22px 54px rgba(0,0,0,.62);padding:18px;text-align:left;}',
      '.ndp-panel.open{display:block;}',
      '.ndp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid rgba(240,236,227,.1);}',
      '.ndp-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}',
      '.ndp-title{font-size:15px;font-weight:650;color:#f0ece3;letter-spacing:-.01em;}',
      '.ndp-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:#86efac;background:rgba(34,197,94,.12);border:1px solid rgba(34,197,94,.28);border-radius:999px;padding:2px 8px;}',
      '.ndp-badge-dot{width:6px;height:6px;border-radius:50%;background:#22c55e;}',
      '.ndp-close{background:transparent;border:1px solid rgba(240,236,227,.14);color:#9aa7b8;width:28px;height:28px;border-radius:8px;font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:0 0 28px;}',
      '.ndp-close:hover{color:#f0ece3;border-color:rgba(240,236,227,.3);}',
      '.ndp-close:focus-visible{outline:2px solid #e8b36a;outline-offset:1px;}',
      '.ndp-disclosure{margin-top:10px;font-size:12px;line-height:1.5;color:#9aa7b8;}',
      '.ndp-terms{margin-top:12px;background:#0f1724;border:1px solid rgba(232,179,106,.26);border-radius:10px;padding:10px 12px;}',
      '.ndp-terms-k{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;color:#e8b36a;margin-bottom:6px;font-weight:600;}',
      '.ndp-terms ul{list-style:none;display:grid;gap:5px;font-size:12px;color:#cbd5e1;line-height:1.45;}',
      '.ndp-terms li{position:relative;padding-left:12px;}',
      '.ndp-terms li::before{content:"·";position:absolute;left:2px;color:#e8b36a;font-weight:700;}',
      '.ndp-form{margin-top:12px;display:grid;gap:8px;}',
      '.ndp-form-head{font-size:12px;font-weight:600;color:#e2e8f0;}',
      '.ndp-form-sub{font-size:11.5px;color:#8a99ad;margin-top:2px;}',
      '.ndp-field{display:grid;gap:4px;}',
      '.ndp-field label{font-size:11.5px;color:#9aa7b8;font-weight:500;}',
      '.ndp-field input{width:100%;background:#0f1724;color:#f0ece3;border:1px solid rgba(240,236,227,.14);border-radius:7px;padding:7px 10px;font-size:12.5px;line-height:1.35;}',
      '.ndp-field input::placeholder{color:#64748b;}',
      '.ndp-field input:focus{outline:none;border-color:#e8b36a;}',
      '.ndp-preview{margin-top:10px;border:1px solid rgba(240,236,227,.11);border-radius:8px;background:#070b12;}',
      '.ndp-preview summary{padding:7px 10px;font-size:11.5px;color:#9aa7b8;cursor:pointer;user-select:none;}',
      '.ndp-preview summary:hover{color:#f0ece3;}',
      '.ndp-preview pre{padding:0 10px 10px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.45;color:#cbd5e1;white-space:pre-wrap;word-break:break-word;max-height:150px;overflow-y:auto;}',
      '.ndp-cta{margin-top:12px;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;background:#15803d;color:#ffffff;text-decoration:none;font-size:13.5px;font-weight:650;padding:11px 14px;border-radius:9px;border:1px solid rgba(255,255,255,.1);transition:background .15s;}',
      '.ndp-cta:hover{background:#166534;}',
      '.ndp-cta:focus-visible{outline:2px solid #e8b36a;outline-offset:2px;}',
      '.ndp-send-note{margin-top:6px;font-size:11.5px;color:#8a99ad;text-align:center;}',
      '.ndp-foot{margin-top:12px;padding-top:10px;border-top:1px solid rgba(240,236,227,.1);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11.5px;color:#9aa7b8;}',
      '.ndp-foot a{color:#e8b36a;text-decoration:none;}',
      '.ndp-foot a:hover{text-decoration:underline;}',
      '@media(max-width:480px){:host{right:12px;bottom:12px;}.ndp-trigger{padding:9px 13px;font-size:13px;}.ndp-panel{padding:14px;}}',
      '@media(prefers-reduced-motion:reduce){.ndp-trigger,.ndp-cta{transition:none;}}'
    ].join('');

    var wrap = document.createElement('div');
    wrap.className = 'ndp-wrap';

    var panel = document.createElement('div');
    panel.id = 'ndp-support-panel';
    panel.className = 'ndp-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'ndp-sup-title');

    // Header
    var head = document.createElement('div');
    head.className = 'ndp-head';

    var titleCol = document.createElement('div');
    var titleRow = document.createElement('div');
    titleRow.className = 'ndp-title-row';

    var title = document.createElement('div');
    title.id = 'ndp-sup-title';
    title.className = 'ndp-title';
    title.textContent = 'Support & Pre-Sales';

    var badge = document.createElement('span');
    badge.className = 'ndp-badge';
    var badgeDot = document.createElement('span');
    badgeDot.className = 'ndp-badge-dot';
    badgeDot.setAttribute('aria-hidden', 'true');
    badge.appendChild(badgeDot);
    badge.appendChild(document.createTextNode('WhatsApp'));

    titleRow.appendChild(title);
    titleRow.appendChild(badge);
    titleCol.appendChild(titleRow);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ndp-close';
    closeBtn.setAttribute('aria-label', 'Close support panel');
    closeBtn.textContent = '\u00d7';

    head.appendChild(titleCol);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    // Disclosure
    var disclosure = document.createElement('p');
    disclosure.className = 'ndp-disclosure';
    disclosure.textContent = 'Direct WhatsApp inquiry channel for overseas business teams (no email required). This is an inquiry channel; live availability is not monitored and no response time is guaranteed.';
    panel.appendChild(disclosure);

    // Upfront terms
    var terms = document.createElement('div');
    terms.className = 'ndp-terms';
    var termsK = document.createElement('div');
    termsK.className = 'ndp-terms-k';
    termsK.textContent = 'Before You Message';
    var termsList = document.createElement('ul');
    [
      'B2B prepaid & written contract basis only (no price-only quotes, vendor-financed credit, or unpaid trials).',
      'Model availability, upstream authorization, unit pricing, DPA/data flow, and SLA require written confirmation and verification before activation.'
    ].forEach(function (txt) {
      var li = document.createElement('li');
      li.textContent = txt;
      termsList.appendChild(li);
    });
    terms.appendChild(termsK);
    terms.appendChild(termsList);
    panel.appendChild(terms);

    // Qualification fields
    var formBox = document.createElement('div');
    formBox.className = 'ndp-form';

    var formIntro = document.createElement('div');
    var formHead = document.createElement('div');
    formHead.className = 'ndp-form-head';
    formHead.textContent = 'Business Qualification (Optional)';
    var formSub = document.createElement('div');
    formSub.className = 'ndp-form-sub';
    formSub.textContent = 'Fill here to personalize the WhatsApp template, or open WhatsApp directly and complete it before sending.';
    formIntro.appendChild(formHead);
    formIntro.appendChild(formSub);
    formBox.appendChild(formIntro);

    var state = { company: '', contact: '', role: '', usecase: '', volume: '' };
    var fieldSpecs = [
      { key: 'company', id: 'ndp-f-company', label: 'Company Name', ph: 'e.g. Acme Digital Pte. Ltd.' },
      { key: 'contact', id: 'ndp-f-contact', label: 'Company Website or Business Email', ph: 'e.g. acme.com or name@acme.com' },
      { key: 'role', id: 'ndp-f-role', label: 'Your Name & Role', ph: 'e.g. Alex Chen, CTO / Procurement' },
      { key: 'usecase', id: 'ndp-f-usecase', label: 'Specific Use Case & Target Models', ph: 'e.g. Video/image or LLM production API workload' },
      { key: 'volume', id: 'ndp-f-volume', label: 'Approx. Monthly Usage & Timeline', ph: 'e.g. 50M tokens/mo or 5,000 calls/mo, Q1' }
    ];

    var previewPre = document.createElement('pre');
    var waLink = document.createElement('a');

    function sync() {
      previewPre.textContent = buildMessage(state);
      waLink.href = buildWaHref(state);
    }

    fieldSpecs.forEach(function (spec) {
      var field = document.createElement('div');
      field.className = 'ndp-field';
      var lbl = document.createElement('label');
      lbl.setAttribute('for', spec.id);
      lbl.textContent = spec.label;
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.id = spec.id;
      inp.placeholder = spec.ph;
      inp.autocomplete = 'off';
      inp.addEventListener('input', function () {
        state[spec.key] = inp.value;
        sync();
      });
      field.appendChild(lbl);
      field.appendChild(inp);
      formBox.appendChild(field);
    });
    panel.appendChild(formBox);

    // Collapsible preview
    var preview = document.createElement('details');
    preview.className = 'ndp-preview';
    var previewSum = document.createElement('summary');
    previewSum.textContent = 'Preview prefilled WhatsApp message';
    preview.appendChild(previewSum);
    preview.appendChild(previewPre);
    panel.appendChild(preview);

    // Primary WhatsApp CTA
    waLink.id = 'ndp-wa-link';
    waLink.className = 'ndp-cta';
    waLink.target = '_blank';
    waLink.rel = 'noopener noreferrer';
    waLink.textContent = 'Open WhatsApp (Review & Send)';
    panel.appendChild(waLink);

    var sendNote = document.createElement('div');
    sendNote.className = 'ndp-send-note';
    sendNote.textContent = 'Opens WhatsApp with the prefilled inquiry for you to review and send yourself.';
    panel.appendChild(sendNote);

    // Footer fallback
    var foot = document.createElement('div');
    foot.className = 'ndp-foot';
    var mailSpan = document.createElement('span');
    mailSpan.appendChild(document.createTextNode('Prefer email? '));
    var mailA = document.createElement('a');
    mailA.href = 'mailto:' + EMAIL;
    mailA.textContent = EMAIL;
    mailSpan.appendChild(mailA);

    var formA = document.createElement('a');
    formA.href = '/#contact';
    formA.textContent = 'Inquiry Form';
    formA.addEventListener('click', function () {
      setOpen(false);
    });

    foot.appendChild(mailSpan);
    foot.appendChild(formA);
    panel.appendChild(foot);

    // Trigger button
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ndp-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'ndp-support-panel');
    trigger.setAttribute('aria-label', 'Open Support WhatsApp inquiry panel');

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

    function setOpen(next) {
      if (next) {
        panel.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      } else {
        panel.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    }

    trigger.addEventListener('click', function () {
      setOpen(!panel.classList.contains('open'));
    });

    closeBtn.addEventListener('click', function () {
      setOpen(false);
      trigger.focus();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        setOpen(false);
        trigger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!panel.classList.contains('open')) return;
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(host) === -1 && !host.contains(e.target)) {
        setOpen(false);
      }
    });

    // Expose programmatic open helper for in-page secondary links
    window.NdpSupport = {
      open: function () { setOpen(true); },
      close: function () { setOpen(false); },
      getWhatsAppHref: function () { return buildWaHref(state); }
    };

    sync();

    wrap.appendChild(panel);
    wrap.appendChild(trigger);
    shadow.appendChild(style);
    shadow.appendChild(wrap);
    document.body.appendChild(host);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
