/* Nanhai Data Port — fill the contract form from a screenshot.
   OCR runs entirely in the client's browser (Tesseract.js, open source).
   The image is never uploaded: the only network traffic is downloading the
   OCR library and its language data from a public CDN, on first use.
   Nothing is applied until the client reviews the detected values and
   presses "Apply to form". This is plain OCR + pattern matching, not AI. */
(function () {
  'use strict';

  var COUNTRIES = {
    THA: 'Thailand', SGP: 'Singapore', MYS: 'Malaysia', VNM: 'Vietnam',
    IDN: 'Indonesia', PHL: 'Philippines', HKG: 'Hong Kong, China', TWN: 'Taiwan',
    JPN: 'Japan', KOR: 'South Korea', IND: 'India', ARE: 'United Arab Emirates',
    USA: 'United States', GBR: 'United Kingdom', AUS: 'Australia',
    CAN: 'Canada', DEU: 'Germany', FRA: 'France', NLD: 'Netherlands',
    CHN: 'China', KHM: 'Cambodia', MMR: 'Myanmar', LAO: 'Laos',
    BRN: 'Brunei', LKA: 'Sri Lanka', BGD: 'Bangladesh', PAK: 'Pakistan',
    NZL: 'New Zealand', CHE: 'Switzerland', ESP: 'Spain', ITA: 'Italy',
    SWE: 'Sweden', NOR: 'Norway', DNK: 'Denmark', FIN: 'Finland',
    IRL: 'Ireland', PRT: 'Portugal', POL: 'Poland', BRA: 'Brazil',
    MEX: 'Mexico', ZAF: 'South Africa', NGA: 'Nigeria', KEN: 'Kenya',
    EGY: 'Egypt', SAU: 'Saudi Arabia', QAT: 'Qatar', KWT: 'Kuwait',
    TUR: 'Türkiye', ISR: 'Israel', RUS: 'Russia', UKR: 'Ukraine'
  };
  var COUNTRY_NAMES = [];
  for (var c in COUNTRIES) COUNTRY_NAMES.push(COUNTRIES[c]);

  function clean(s) {
    return (s || '')
      .replace(/[|]/g, ' ')
      .replace(/([\u4e00-\u9fff])\s+(?=[\u4e00-\u9fff])/g, '$1')
      .replace(/\s+/g, ' ')
      .replace(/^[\s:：\-–—,.]+|[\s,;]+$/g, '')
      .trim();
  }
  function titleCase(s) {
    return s.toLowerCase().replace(/(^|[\s\-'])(\S)/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function looksLikeLabel(s) {
    return /^(name|company|address|email|e-mail|phone|tel|mobile|passport|nationality|date|place|sex|type|code|authority|registration|director|contact|title|country|surname|given|number|no\.?|id|website|fax|issued|expiry|birth)\b/i.test(s);
  }

  /* ---------- field extraction from OCR text ---------- */
  function parse(text) {
    var raw = String(text || '');
    var lines = raw.split(/\n+/).map(function (l) { return l.replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var joined = lines.join('\n');
    var out = {};
    var m;

    // Email (OCR often turns @ into (a) or adds spaces)
    m = joined.replace(/\s*@\s*/g, '@').replace(/\(a\)/gi, '@')
      .match(/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/);
    if (m) out.emailB = m[0].toLowerCase();

    // --- Passport MRZ (most reliable part of a passport) ---
    var mrz = lines.filter(function (l) { return /<<|P<[A-Z]{3}/.test(l.replace(/\s/g, '')); })
      .map(function (l) { return l.replace(/\s/g, '').toUpperCase(); });
    var mrz1 = mrz.filter(function (l) { return /^P[<A-Z][A-Z]{3}/.test(l); })[0];
    if (mrz1) {
      out.regType = 'Passport';
      var cc = mrz1.slice(2, 5);
      if (COUNTRIES[cc]) out.countryB = COUNTRIES[cc];
      var nm = mrz1.slice(5).split('<<');
      var surname = (nm[0] || '').replace(/</g, ' ').trim();
      var given = (nm[1] || '').replace(/</g, ' ').trim();
      if (surname && given) out.signatory = titleCase(given + ' ' + surname);
      else if (surname) out.signatory = titleCase(surname);
      var mrz2 = mrz.filter(function (l) { return l !== mrz1 && /^[A-Z0-9<]{20,}$/.test(l); })[0];
      if (mrz2) {
        var pn = mrz2.slice(0, 9).replace(/</g, '');
        if (/^[A-Z0-9]{5,9}$/.test(pn)) out.regNo = pn;
      }
    }

    // --- Document type from headings ---
    if (!out.regType) {
      if (/\bpassport\b/i.test(joined)) out.regType = 'Passport';
      else if (/(identity card|national id|identification card|id card|mykad|ic number)/i.test(joined)) out.regType = 'National ID (outside China)';
      else if (/(certificate of incorporation|business registration|company registration|commercial registration|\u8425\u4e1a\u6267\u7167|\u6ce8\u518c\u8bc1\u4e66|unique entity number|\bUEN\b|companies (house|registry|commission))/i.test(joined)) out.regType = 'Company registration number';
    }

    // --- Labelled values: "Label: value" or label line followed by value ---
    function labelled(re) {
      for (var i = 0; i < lines.length; i++) {
        var mm = lines[i].match(re);
        if (!mm) continue;
        var v = clean(mm[1] || '');
        if (v && v.length > 1 && !looksLikeLabel(v)) return v;
        if (lines[i + 1]) {
          var n = clean(lines[i + 1]);
          if (n && !looksLikeLabel(n)) return n;
        }
      }
      return '';
    }

    // Registration / ID number
    if (!out.regNo) {
      var reg = labelled(/(?:company|registration|reg\.?|business|incorporation|entity|licen[cs]e|tax|passport|identity|id|UEN|SSM|BRN)[^\n:]{0,24}?(?:number|no\.?|#|id)\s*[:：]\s*([A-Za-z0-9][A-Za-z0-9\-\/ ]{3,30})/i);
      if (reg && /\d/.test(reg)) out.regNo = reg.replace(/\s+/g, ' ').trim();
    }
    if (!out.regNo) {
      m = joined.match(/\u7edf\u4e00\u793e\u4f1a\u4fe1\u7528\u4ee3\u7801[^0-9A-Z]*([0-9A-Z]{18})/) || joined.match(/\b([0-9]{2}[0-9A-Z]{16})\b/);
      if (m) { out.regNo = m[1]; if (!out.regType) out.regType = 'Company registration number'; }
    }
    if (!out.regNo) {
      m = joined.match(/\bUEN\b[^A-Za-z0-9]*([0-9]{8,10}[A-Za-z])\b/i);
      if (m) out.regNo = m[1].toUpperCase();
    }

    // Company name
    var comp = labelled(/(?:company|business|entity|organisation|organization|registered)\s*name\s*[:：]\s*(.+)/i)
      || labelled(/^(?:\u540d\u79f0|\u540d\s*\u79f0|\u516c\u53f8\u540d\u79f0)\s*[:：]?\s*(.+)/);
    if (!comp) {
      var suffix = /(Co\.,?\s*Ltd\.?|Company Limited|Limited|Ltd\.?|Pte\.?\s*Ltd\.?|Sdn\.?\s*Bhd\.?|Inc\.?|LLC|L\.L\.C\.|Corp(?:oration)?\.?|GmbH|S\.A\.|B\.V\.|Pty\.?\s*Ltd\.?|Joint Stock Company|Public Company|\u6709\u9650\u516c\u53f8|\u80a1\u4efd\u6709\u9650\u516c\u53f8)\b/i;
      for (var i = 0; i < lines.length; i++) {
        var l = clean(lines[i]);
        if (suffix.test(l) && l.length >= 6 && l.length <= 90 &&
            !/@|www\.|http|address|registration number|certificate/i.test(l)) { comp = l; break; }
      }
    }
    if (comp) out.partyB = clean(comp).replace(/^(the\s+)?(company|name)\s*[:：]\s*/i, '');

    // Person / authorised representative
    if (!out.signatory) {
      var person = labelled(/(?:authori[sz]ed (?:representative|signatory)|director|legal representative|contact(?: person)?|representative|proprietor|owner)\s*[:：]\s*(.+)/i)
        || labelled(/^(?:\u6cd5\u5b9a\u4ee3\u8868\u4eba|\u8d1f\u8d23\u4eba|\u8054\u7cfb\u4eba)\s*[:：]?\s*(.+)/)
        || labelled(/(?:^|\b)(?:full )?name\s*[:：]\s*([A-Za-z][A-Za-z .'\-]{2,50})/i);
      if (person && !/@|\d{4}/.test(person)) out.signatory = clean(person);
    }
    // Title, and the name printed just above it on a business card
    var titleRe = /\b(Managing Director|Chief Executive(?: Officer)?|CEO|Founder|Co-?Founder|Director|General Manager|Owner|Partner|President|Chairman|Head of [A-Za-z ]+|Business Development(?: Manager| Director)?|Sales (?:Manager|Director)|Producer|Executive Producer)\b/i;
    for (var j = 0; j < lines.length; j++) {
      var tm = lines[j].match(titleRe);
      if (tm && lines[j].length <= 60) {
        out.title = clean(tm[1]);
        if (!out.signatory && j > 0) {
          var above = clean(lines[j - 1]);
          if (/^[A-Za-z][A-Za-z .'\-]{2,45}$/.test(above) && !looksLikeLabel(above) &&
              above !== out.partyB && !/limited|ltd|company|studio|group|media|technology/i.test(above)) {
            out.signatory = above;
          }
        }
        break;
      }
    }
    if (out.signatory && /^[A-Z .'\-]+$/.test(out.signatory)) out.signatory = titleCase(out.signatory);

    // Phone (international first; skip dates and long registration numbers)
    var phones = joined.match(/(\+\d[\d\s\-()]{7,18}\d)|(?:tel|phone|mobile|whatsapp|m)\s*[:：]?\s*([+0-9][\d\s\-()]{7,18}\d)/gi) || [];
    for (var p = 0; p < phones.length; p++) {
      var cand = phones[p].replace(/^(tel|phone|mobile|whatsapp|m)\s*[:：]?\s*/i, '').trim();
      var digits = cand.replace(/\D/g, '');
      if (digits.length >= 8 && digits.length <= 15 && cand !== out.regNo) { out.phoneB = cand.replace(/\s+/g, ' '); break; }
    }

    // Address
    var addr = labelled(/(?:registered |business |office )?address\s*[:：]\s*(.+)/i)
      || labelled(/^(?:\u4f4f\u6240|\u5730\u5740|\u6ce8\u518c\u5730\u5740)\s*[:：]?\s*(.+)/);
    if (!addr) {
      for (var a = 0; a < lines.length; a++) {
        var al = clean(lines[a]);
        if (/\d/.test(al) && /\b(road|rd\.?|street|st\.?|avenue|ave\.?|soi|floor|building|tower|district|jalan|lorong|blk|block|unit|suite|boulevard|drive|lane)\b/i.test(al) &&
            al.length >= 12 && !/@|www\./i.test(al)) {
          addr = al;
          var next = clean(lines[a + 1] || '');
          if (next && next.length <= 70 && !/@|tel|phone|www\.|limited|ltd/i.test(next) &&
              /(bangkok|singapore|kuala lumpur|jakarta|manila|hanoi|ho chi minh|hong kong, china|thailand|malaysia|vietnam|indonesia|philippines|\b\d{5,6}\b)/i.test(next)) {
            addr += ', ' + next;
          }
          break;
        }
      }
    }
    if (addr) out.addressB = clean(addr);

    // Country
    if (!out.countryB) {
      var nat = labelled(/(?:nationality|country(?: of (?:issue|incorporation|registration))?|place of issue)\s*[:：]\s*([A-Za-z ]{3,30})/i);
      if (nat) {
        var n = clean(nat);
        out.countryB = COUNTRIES[n.toUpperCase().slice(0, 3)] && n.length <= 4 ? COUNTRIES[n.toUpperCase().slice(0, 3)] : titleCase(n);
      }
    }
    if (!out.countryB) {
      var hay = (out.addressB || '') + '\n' + joined;
      for (var k = 0; k < COUNTRY_NAMES.length; k++) {
        if (new RegExp('\\b' + COUNTRY_NAMES[k].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(hay)) {
          out.countryB = COUNTRY_NAMES[k]; break;
        }
      }
      if (!out.countryB) {
        if (/bangkok/i.test(hay)) out.countryB = 'Thailand';
        else if (/kuala lumpur/i.test(hay)) out.countryB = 'Malaysia';
        else if (/jakarta/i.test(hay)) out.countryB = 'Indonesia';
        else if (/manila/i.test(hay)) out.countryB = 'Philippines';
        else if (/(hanoi|ho chi minh)/i.test(hay)) out.countryB = 'Vietnam';
      }
    }
    // A passport/ID is a person, not the company: never invent Customer entity details from it.
    if ((out.regType === 'Passport' || /National ID/.test(out.regType || '')) && out.partyB === out.signatory) delete out.partyB;
    return out;
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { parse: parse }; return; }
  window.NPOcr = { parse: parse };

  /* ---------- browser UI ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var input = $('#ocrFile'), drop = $('#ocrDrop'), msg = $('#ocrMsg'),
      preview = $('#ocrPreview'), chinese = $('#ocrChinese');
  if (!input) return;
  var LABELS = { partyB: 'Customer Company', countryB: 'Country', regType: 'Document type',
    regNo: 'Document / registration number', emailB: 'Email', addressB: 'Address',
    phoneB: 'Phone (optional)', signatory: 'Authorised representative', title: 'Title' };
  var detected = null, worker = null, workerLangs = '';

  function say(t, bad) { msg.className = 'msg' + (bad ? ' bad' : ''); msg.textContent = t; }

  function loadLib() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = res; s.onerror = function () { rej(new Error('OCR library could not be downloaded')); };
      document.head.appendChild(s);
    });
  }
  function prepare(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var w = img.naturalWidth, h = img.naturalHeight;
        var scale = w > 2200 ? 2200 / w : (w < 1100 ? Math.min(2, 1600 / w) : 1);
        var cv = document.createElement('canvas');
        cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
        var cx = cv.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
        cx.drawImage(img, 0, 0, cv.width, cv.height);
        cv.toBlob(function (b) { b ? res(b) : rej(new Error('image could not be read')); }, 'image/png');
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('that file is not a readable image')); };
      img.src = url;
    });
  }
  async function run(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { say('Please choose an image (photo or screenshot), not a PDF.', true); return; }
    preview.innerHTML = ''; detected = null;
    try {
      say('Loading OCR in your browser — first use downloads the language data, so it can take a while. Your image stays on this device.');
      await loadLib();
      var langs = chinese && chinese.checked ? 'eng+chi_sim' : 'eng';
      if (!worker || workerLangs !== langs) {
        if (worker) { try { await worker.terminate(); } catch (e) {} }
        worker = await Tesseract.createWorker(langs, 1, {
          logger: function (p) {
            if (p.status === 'recognizing text') say('Reading the image… ' + Math.round((p.progress || 0) * 100) + '%');
          }
        });
        workerLangs = langs;
      }
      say('Reading the image…');
      var blob = await prepare(file);
      var r = await worker.recognize(blob);
      detected = parse(r.data && r.data.text);
      show();
    } catch (e) {
      say('OCR did not run (' + (e && e.message ? e.message : 'unknown error') + '). You can still type the few fields below — company, country, document number and email are enough.', true);
    }
  }
  function show() {
    var keys = Object.keys(LABELS).filter(function (k) { return detected[k]; });
    if (!keys.length) {
      say('No fields could be read from that image. Try a straighter, sharper photo, or type the few fields below.', true);
      return;
    }
    say('Check these against your document — OCR misreads characters. Nothing is filled in until you apply it.');
    var html = '<table class="ct" style="width:100%">';
    keys.forEach(function (k) {
      html += '<tr><th style="color:inherit"></th><td style="color:inherit"></td></tr>';
    });
    html += '</table><div class="row"><button class="btn gold sm" id="ocrApply" type="button">Apply to form</button>' +
      '<button class="btn ghost sm" id="ocrDiscard" type="button">Discard</button></div>';
    preview.innerHTML = html;
    var rows = preview.querySelectorAll('tr');
    keys.forEach(function (k, i) {
      rows[i].querySelector('th').textContent = LABELS[k];
      rows[i].querySelector('td').textContent = detected[k];
    });
    $('#ocrApply').addEventListener('click', apply);
    $('#ocrDiscard').addEventListener('click', function () { preview.innerHTML = ''; detected = null; say(''); });
  }
  function apply() {
    var filled = [];
    Object.keys(detected).forEach(function (k) {
      var e = document.getElementById('f_' + k);
      if (!e || !detected[k]) return;
      if (e.tagName === 'SELECT') {
        var ok = Array.prototype.some.call(e.options, function (o) { return o.value === detected[k]; });
        if (!ok) return;
      }
      e.value = detected[k];
      e.dispatchEvent(new Event('input', { bubbles: true }));
      e.dispatchEvent(new Event('change', { bubbles: true }));
      e.style.outline = '2px solid var(--gold)';
      filled.push(LABELS[k] || k);
    });
    preview.innerHTML = '';
    say('Filled: ' + filled.join(', ') + '. Please correct anything OCR misread, add what is missing, then generate the agreement.');
    var first = $('#f_partyB'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  input.addEventListener('change', function () { run(input.files[0]); input.value = ''; });
  if (drop) {
    ['dragover', 'dragenter'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.style.borderColor = 'var(--gold)'; });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      drop.addEventListener(t, function (e) { e.preventDefault(); drop.style.borderColor = ''; });
    });
    drop.addEventListener('drop', function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      run(f);
    });
    document.addEventListener('paste', function (e) {
      var items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (var i = 0; i < items.length; i++) {
        if (/^image\//.test(items[i].type)) { run(items[i].getAsFile()); break; }
      }
    });
  }
  window.NPOcr.run = run;
})();
