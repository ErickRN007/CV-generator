/* ==========================================================================
   SkyCV — Export PDF (html2canvas + jsPDF), Word (.doc MHTML), impression et JSON
   ========================================================================== */
window.CVExport = (function () {
  'use strict';
  const T = window.CVTemplates;
  const { esc } = T;

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* --------------------------------- PDF --------------------------------- */
  // Le CV est rendu à taille réelle (794 px de large), capturé en une seule image
  // avec html2canvas, puis découpé en pages A4 sans couper une expérience en deux.
  const PAGE_W = 794;
  const PAGE_H = PAGE_W * 297 / 210; // ≈ 1122.5 px : ratio exact du A4
  const SCALE = 2;
  const CONT_PAD = 36; // marge haute des pages suivantes (px)

  // Éléments à ne jamais couper : chaque bloc + chaque titre collé à son premier élément
  function unbreakableBlocks(cv) {
    const origin = cv.getBoundingClientRect().top;
    const rect = (el) => { const r = el.getBoundingClientRect(); return { top: r.top - origin, bottom: r.bottom - origin }; };
    const blocks = Array.from(cv.querySelectorAll('.cv-head, .cv-photo, .cv-item, .cv-skill, .cv-lang, .cv-tags, .cv-contact li, .cv-sec-summary .cv-p')).map(rect);
    cv.querySelectorAll('.cv-sec').forEach((sec) => {
      const h = sec.querySelector('.cv-h');
      const first = sec.querySelector('.cv-sec-body > *');
      if (h && first) blocks.push({ top: rect(h).top, bottom: rect(first).bottom });
    });
    return blocks;
  }

  // Positions (en px CSS) où découper le CV en pages
  function pageSlices(total, blocks) {
    const slices = [];
    let start = 0;
    while (true) {
      const capacity = PAGE_H - (slices.length ? CONT_PAD : 0);
      if (total - start <= capacity + 1) { slices.push([start, total]); break; }
      let end = start + capacity;
      let moved = true;
      while (moved) {
        moved = false;
        for (const b of blocks) {
          // un bloc chevauche la coupure : on coupe juste au-dessus (s'il ne prend pas déjà toute la page)
          if (b.top < end && b.bottom > end && b.top - 6 > start + capacity * 0.25) { end = b.top - 6; moved = true; }
        }
      }
      slices.push([start, end]);
      start = end;
    }
    return slices;
  }

  // Étire une ligne de pixels pour combler les marges (prolonge ainsi la couleur de la colonne latérale)
  function stretchRow(ctx, src, srcY, destY, height) {
    if (height <= 0) return;
    const y = Math.max(0, Math.min(src.height - 1, Math.round(srcY)));
    ctx.drawImage(src, 0, y, src.width, 1, 0, destY, src.width, height);
  }

  function showOverlay() {
    const el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(6,11,24,.55);backdrop-filter:blur(6px);color:#fff;font:600 15px Inter,sans-serif';
    el.innerHTML = '<div style="display:flex;align-items:center;gap:12px;padding:16px 22px;border-radius:16px;background:rgba(15,23,42,.85)"><span class="spinner"></span>Génération du PDF…</div>';
    document.body.appendChild(el);
    return el;
  }

  async function pdf(state, filename) {
    const html2canvas = window.html2canvas;
    const JsPDF = window.jspdf && window.jspdf.jsPDF;
    if (typeof html2canvas !== 'function' || typeof JsPDF !== 'function') {
      throw new Error('Les bibliothèques PDF ne sont pas chargées (connexion Internet requise).');
    }

    const overlay = showOverlay();
    const scrollPos = [window.scrollX, window.scrollY];
    const stage = document.createElement('div');
    stage.style.cssText = `position:absolute;left:0;top:0;width:${PAGE_W}px;z-index:-1;pointer-events:none`;
    stage.innerHTML = T.render(state);
    document.body.appendChild(stage);

    try {
      // html2canvas se trompe de zone quand la page est défilée : on capture depuis le haut
      window.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await Promise.all(Array.from(stage.querySelectorAll('img')).map((img) => (img.decode ? img.decode().catch(() => {}) : null)));

      const cv = stage.firstElementChild;
      const total = cv.offsetHeight;
      const slices = pageSlices(total, unbreakableBlocks(cv));

      const canvas = await html2canvas(cv, {
        scale: SCALE, useCORS: true, backgroundColor: '#ffffff', logging: false,
        scrollX: 0, scrollY: 0, width: PAGE_W, height: total,
        windowWidth: Math.max(window.innerWidth, PAGE_W),
      });

      const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      const pageW = Math.round(PAGE_W * SCALE);
      const pageH = Math.round(PAGE_H * SCALE);

      slices.forEach(([from, to], i) => {
        const page = document.createElement('canvas');
        page.width = pageW;
        page.height = pageH;
        const ctx = page.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageW, pageH);

        const pad = i ? CONT_PAD * SCALE : 0;
        const sy = Math.round(from * SCALE);
        const sh = Math.min(Math.round(to * SCALE), canvas.height) - sy;
        stretchRow(ctx, canvas, sy - 2 * SCALE, 0, pad);
        ctx.drawImage(canvas, 0, sy, canvas.width, sh, 0, pad, pageW, sh);
        stretchRow(ctx, canvas, sy + sh - 2 * SCALE, pad + sh, pageH - pad - sh);

        if (i) doc.addPage();
        doc.addImage(page.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      });

      doc.save(filename + '.pdf');
    } finally {
      stage.remove();
      overlay.remove();
      window.scrollTo({ left: scrollPos[0], top: scrollPos[1], behavior: 'instant' });
    }
  }

  /* ------------------------------ Impression ------------------------------ */
  function print(state) {
    const area = document.getElementById('print-area');
    area.innerHTML = T.render(state);
    window.addEventListener('afterprint', () => { area.innerHTML = ''; }, { once: true });
    setTimeout(() => window.print(), 150);
  }

  /* ---------------------------------- JSON --------------------------------- */
  function json(state, filename) {
    const data = Object.assign({}, state);
    delete data.touched;
    download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename + '.json');
  }

  /* ---------------------------------- Word --------------------------------- */
  // Word ne comprend ni flexbox ni grid : on reconstruit le CV avec des tableaux et des styles en ligne.
  const WORD_FONTS = { classique: 'Georgia', elegant: 'Georgia', tech: 'Consolas' };

  function buildWord(s) {
    const type = T.typeOf(s.type);
    const design = T.designOf(s.design);
    const L = T.labelsFor(s.type);
    const P = T.palette(s.accent);
    const p = s.personal || {};
    const font = WORD_FONTS[design.id] || 'Calibri';
    const sidebar = design.layout === 'sidebar';
    const darkSide = sidebar && design.dark;
    const sideBg = design.id === 'tech' ? P.deep : darkSide ? P.a : P.softer;

    // Photo (embarquée comme pièce jointe MHTML)
    const images = [];
    let photoTag = '';
    if (s.showPhoto && p.photo && p.photo.startsWith('data:image')) {
      const [meta, data] = p.photo.split(',');
      const mime = meta.slice(5).split(';')[0];
      const ext = mime === 'image/png' ? 'png' : 'jpg';
      images.push({ name: 'photo.' + ext, type: mime, data });
      photoTag = `<img src="photo.${ext}" width="110" height="110" style="width:110px;height:110px" alt="">`;
    }

    const colors = (onDark) => (onDark
      ? { strong: '#ffffff', muted: '#e2e8f0', date: '#e0f2fe', text: '#f1f5f9', head: '#ffffff', line: '#ffffff', on: '#ffffff', off: P.light }
      : { strong: '#0f172a', muted: '#64748b', date: P.a, text: '#334155', head: P.a, line: P.mid, on: P.a, off: P.soft });

    const join = (arr, sep = ' · ') => arr.filter((v) => String(v || '').trim()).map(esc).join(sep);
    const heading = (t, o) => `<p style="margin:14pt 0 6pt 0;padding-bottom:3pt;border-bottom:solid 1.0pt ${o.line};font-size:11pt;font-weight:bold;letter-spacing:1pt;color:${o.head}">${esc(String(t).toUpperCase())}</p>`;

    const bullets = (text, o) => {
      const ls = T.lines(text);
      if (!ls.length) return '';
      if (ls.length === 1) return `<p style="margin:2pt 0 0 0;color:${o.text}">${esc(ls[0])}</p>`;
      return `<ul style="margin:2pt 0 0 0;padding-left:14pt;color:${o.text}">${ls.map((l) => `<li style="margin:1pt 0">${esc(l)}</li>`).join('')}</ul>`;
    };

    const item = (title, sub, date, desc, o) => `
      <table style="width:100%;border-collapse:collapse;margin-top:6pt"><tr>
        <td style="padding:0;vertical-align:top"><b style="font-size:11pt;color:${o.strong}">${title}</b>${sub ? `<br><span style="color:${o.muted};font-size:9.5pt">${sub}</span>` : ''}</td>
        ${date ? `<td style="padding:0;vertical-align:top;text-align:right;white-space:nowrap;width:28%;color:${o.date};font-size:9.5pt;font-weight:bold">${date}</td>` : ''}
      </tr></table>${bullets(desc, o)}`;

    const dots = (lv, o) => `<span style="color:${o.on};letter-spacing:1pt">${'●'.repeat(lv)}</span><span style="color:${o.off};letter-spacing:1pt">${'●'.repeat(5 - lv)}</span>`;

    const section = (key, title, items, fn, o) => {
      const html = (items || []).filter(T.hasContent).map(fn).join('');
      return html ? heading(title, o) + html : '';
    };

    function block(key, onDark) {
      const o = colors(onDark);
      switch (key) {
        case 'summary':
          return String(p.summary || '').trim() ? heading(L.summary, o) + `<p style="margin:0;color:${o.text}">${esc(p.summary)}</p>` : '';
        case 'experience':
          return section(key, L.experience, s.experiences, (x) => item(esc(x.role), join([x.company, x.city]), join([x.start, x.end], ' – '), x.desc, o), o);
        case 'education':
          return section(key, L.education, s.education, (x) => item(esc(x.degree), join([x.school, x.city]), join([x.start, x.end], ' – '), x.desc, o), o);
        case 'projects':
          return section(key, L.projects, s.projects, (x) => item(esc(x.name), esc(x.link), '', x.desc, o), o);
        case 'certifications':
          return section(key, L.certifications, s.certifications, (x) => item(esc(x.name), esc(x.org), esc(x.year), '', o), o);
        case 'skills': {
          const items = (s.skills || []).filter((x) => String(x.name || '').trim());
          if (!items.length) return '';
          return heading(L.skills, o) + items.map((x) => `<p style="margin:0 0 3pt 0;color:${o.strong}">${esc(x.name)}&nbsp;&nbsp;${dots(T.clampLevel(x.level), o)}</p>`).join('');
        }
        case 'languages': {
          const items = (s.languages || []).filter((x) => String(x.name || '').trim());
          if (!items.length) return '';
          return heading(L.languages, o) + items.map((x) => `<p style="margin:0 0 3pt 0;color:${o.strong}"><b>${esc(x.name)}</b> <span style="color:${o.muted}">— ${esc(T.langLabel(x.level))}</span></p>`).join('');
        }
        case 'interests': {
          const tags = String(s.interests || '').split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);
          return tags.length ? heading(L.interests, o) + `<p style="margin:0;color:${o.text}">${tags.map(esc).join(' · ')}</p>` : '';
        }
        case 'contact': {
          if (!sidebar) return '';
          const entries = T.contactEntries(p);
          if (!entries.length) return '';
          return heading(L.contact, o) + entries.map(([k, v]) => `<p style="margin:0 0 5pt 0"><span style="font-size:8pt;color:${o.muted}">${k.toUpperCase()}</span><br><span style="color:${o.strong}">${esc(v)}</span></p>`).join('');
        }
        default:
          return '';
      }
    }

    const main = type.order.main.map((k) => block(k, false)).join('');
    const side = type.order.side.map((k) => block(k, darkSide)).join('');
    const headFont = ['classique', 'elegant'].includes(design.id) ? "'Playfair Display', Georgia" : font;
    const nameHTML = `<p style="margin:0;font-size:24pt;font-weight:bold;color:#0f172a;font-family:${headFont}">${esc(p.firstName)} <span style="color:${P.a}">${esc(p.lastName)}</span></p>`
      + (p.title ? `<p style="margin:2pt 0 0 0;font-size:12pt;color:#475569">${esc(p.title)}</p>` : '');

    let body;
    if (sidebar) {
      const sideCell = `<td width="34%" style="width:34%;background:${sideBg};padding:20pt 14pt;vertical-align:top">${photoTag ? `<p style="text-align:center;margin:0 0 10pt 0">${photoTag}</p>` : ''}${side}</td>`;
      const mainCell = `<td style="padding:20pt 18pt;vertical-align:top"><div style="border-bottom:solid 2.0pt ${P.soft};padding-bottom:8pt;margin-bottom:6pt">${nameHTML}</div>${main}</td>`;
      body = `<table style="width:100%;border-collapse:collapse"><tr>${design.side === 'right' ? mainCell + sideCell : sideCell + mainCell}</tr></table>`;
    } else {
      const contactLine = T.contactEntries(p).map(([, v]) => esc(v)).join('&nbsp;&nbsp;•&nbsp;&nbsp;');
      const header = `<table style="width:100%;border-collapse:collapse;border-bottom:solid 2.0pt ${P.a}"><tr>
          ${photoTag ? `<td style="width:120px;padding:0 10pt 10pt 0;vertical-align:middle">${photoTag}</td>` : ''}
          <td style="padding:0 0 10pt 0;vertical-align:middle">${nameHTML}${contactLine ? `<p style="margin:6pt 0 0 0;font-size:9.5pt;color:#475569">${contactLine}</p>` : ''}</td>
        </tr></table>`;
      body = header + (design.layout === 'columns'
        ? `<table style="width:100%;border-collapse:collapse"><tr>
             <td style="width:64%;padding:0 14pt 0 0;vertical-align:top">${main}</td>
             <td style="width:36%;padding:0 0 0 14pt;vertical-align:top;border-left:solid 1.0pt ${P.soft}">${side}</td>
           </tr></table>`
        : main + side);
    }

    const margin = sidebar ? '0.8cm' : '1.6cm 1.8cm';
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>CV ${esc(p.firstName)} ${esc(p.lastName)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
<style>
  @page Section1 { size: 595.3pt 841.9pt; margin: ${margin}; }
  div.Section1 { page: Section1; }
  body, td, p, li { font-family: ${font}, Arial, sans-serif; font-size: 10.5pt; color: #1e293b; }
  p { margin: 0; }
</style></head>
<body><div class="Section1">${body}</div></body></html>`;

    return { html, images };
  }

  // Encodage base64 d'une chaîne UTF-8, découpé en lignes de 76 caractères (norme MIME)
  const b64utf8 = (str) => {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
  const wrap76 = (s) => s.replace(/(.{76})/g, '$1\r\n');

  function toMHT(html, images) {
    const b = '----=_NextPart_SkyCV';
    let out = 'MIME-Version: 1.0\r\n'
      + `Content-Type: multipart/related; boundary="${b}"; type="text/html"\r\n\r\n`
      + `--${b}\r\nContent-Type: text/html; charset="utf-8"\r\nContent-Transfer-Encoding: base64\r\nContent-Location: file:///C:/cv.htm\r\n\r\n`
      + wrap76(b64utf8(html)) + '\r\n';
    images.forEach((img) => {
      out += `--${b}\r\nContent-Type: ${img.type}\r\nContent-Transfer-Encoding: base64\r\nContent-Location: file:///C:/${img.name}\r\n\r\n`
        + wrap76(img.data) + '\r\n';
    });
    return out + `--${b}--\r\n`;
  }

  function word(state, filename) {
    const { html, images } = buildWord(state);
    download(new Blob([toMHT(html, images)], { type: 'application/msword' }), filename + '.doc');
  }

  return { pdf, word, print, json };
})();
