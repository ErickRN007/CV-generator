/* ==========================================================================
   SkyCV — Moteur de rendu des maquettes de CV (HTML au format A4 794×1123px)
   ========================================================================== */
window.CVTemplates = (function () {
  'use strict';
  const { TYPES, DESIGNS, LABELS, LANG_LEVELS } = window.CVData;

  /* ------------------------------ Utilitaires ------------------------------ */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const hexToRgb = (h) => {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (hex, target, p) => {
    const a = hexToRgb(hex), b = hexToRgb(target);
    return toHex(a.map((v, i) => v + (b[i] - v) * p));
  };

  // Couleurs dérivées de la couleur d'accent (toutes en hexadécimal → compatibles PDF & Word)
  function palette(accent) {
    const a = /^#[0-9a-f]{6}$/i.test(accent || '') ? accent : '#0ea5e9';
    return {
      a,
      dark: mix(a, '#000000', 0.28),
      deep: mix(a, '#0b1020', 0.8),
      light: mix(a, '#ffffff', 0.45),
      mid: mix(a, '#ffffff', 0.62),
      soft: mix(a, '#ffffff', 0.86),
      softer: mix(a, '#ffffff', 0.94),
    };
  }

  const typeOf = (id) => TYPES.find((t) => t.id === id) || TYPES[0];
  const designOf = (id) => DESIGNS.find((d) => d.id === id) || DESIGNS[0];
  const labelsFor = (type) => Object.assign({}, LABELS, typeOf(type).labels);
  const langLabel = (lv) => (LANG_LEVELS.find((l) => l.v === Number(lv)) || LANG_LEVELS[2]).label;
  const clampLevel = (lv) => Math.max(1, Math.min(5, Number(lv) || 3));

  const lines = (text) => String(text || '').split('\n').map((l) => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
  const hasContent = (x) => Object.entries(x || {}).some(([k, v]) => k !== 'level' && String(v ?? '').trim());
  const join = (arr, sep = ' · ') => arr.filter((v) => String(v || '').trim()).map(esc).join(sep);
  const range = (a, b) => join([a, b], ' – ');

  function contactEntries(p) {
    return [
      ['Email', p.email], ['Téléphone', p.phone], ['Adresse', p.address],
      ['Site web', p.website], ['LinkedIn', p.linkedin], ['Infos', p.extra],
    ].filter(([, v]) => String(v || '').trim());
  }

  /* ----------------------------- Blocs communs ----------------------------- */
  const sec = (key, title, body) => (body
    ? `<section class="cv-sec cv-sec-${key}"><h3 class="cv-h">${esc(title)}</h3><div class="cv-sec-body">${body}</div></section>`
    : '');

  function bullets(text) {
    const ls = lines(text);
    if (!ls.length) return '';
    if (ls.length === 1) return `<p class="cv-p">${esc(ls[0])}</p>`;
    return `<ul class="cv-ul">${ls.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
  }

  const item = (title, sub, date, desc) => `
    <div class="cv-item">
      <div class="cv-item-head">
        <div class="cv-item-main">
          ${title ? `<div class="cv-item-title">${title}</div>` : ''}
          ${sub ? `<div class="cv-item-sub">${sub}</div>` : ''}
        </div>
        ${date ? `<div class="cv-item-date">${date}</div>` : ''}
      </div>
      ${bullets(desc)}
    </div>`;

  const list = (c, key, arr, fn) => {
    const html = (arr || []).filter(hasContent).map(fn).join('');
    return html ? sec(key, c.L[key], html) : '';
  };

  function meters(items, style, note) {
    if (style === 'tags') {
      return `<div class="cv-tags">${items.map((x) => `<span class="cv-tag">${esc(x.name)}</span>`).join('')}</div>`;
    }
    return items.map((x) => {
      const lv = clampLevel(x.level);
      const n = note ? note(x) : '';
      const meter = style === 'dots'
        ? `<span class="cv-dots">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span>`
        : `<span class="cv-bar"><i style="width:${lv * 20}%"></i></span>`;
      return `<div class="cv-skill cv-skill-${style}"><div class="cv-skill-name"><span>${esc(x.name)}</span>${n ? `<em>${esc(n)}</em>` : ''}</div>${meter}</div>`;
    }).join('');
  }

  const BLOCKS = {
    summary: (c) => (String(c.p.summary || '').trim() ? sec('summary', c.L.summary, `<p class="cv-p">${esc(c.p.summary)}</p>`) : ''),

    experience: (c) => list(c, 'experience', c.s.experiences,
      (x) => item(esc(x.role), join([x.company, x.city]), range(x.start, x.end), x.desc)),

    education: (c) => list(c, 'education', c.s.education,
      (x) => item(esc(x.degree), join([x.school, x.city]), range(x.start, x.end), x.desc)),

    projects: (c) => list(c, 'projects', c.s.projects,
      (x) => item(esc(x.name), x.link ? `<span class="cv-link">${esc(x.link)}</span>` : '', '', x.desc)),

    certifications: (c) => list(c, 'certifications', c.s.certifications,
      (x) => item(esc(x.name), esc(x.org), esc(x.year), '')),

    skills: (c) => {
      const items = (c.s.skills || []).filter((x) => String(x.name || '').trim());
      return items.length ? sec('skills', c.L.skills, meters(items, c.design.skillStyle)) : '';
    },

    languages: (c) => {
      const items = (c.s.languages || []).filter((x) => String(x.name || '').trim());
      if (!items.length) return '';
      if (c.design.skillStyle === 'tags') {
        return sec('languages', c.L.languages, items.map((x) => `<div class="cv-lang"><b>${esc(x.name)}</b><span>${esc(langLabel(x.level))}</span></div>`).join(''));
      }
      return sec('languages', c.L.languages, meters(items, c.design.skillStyle, (x) => langLabel(x.level)));
    },

    interests: (c) => {
      const tags = String(c.s.interests || '').split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);
      return tags.length ? sec('interests', c.L.interests, `<div class="cv-tags">${tags.map((t) => `<span class="cv-tag">${esc(t)}</span>`).join('')}</div>`) : '';
    },

    contact: (c) => {
      if (c.inlineContact) return '';
      const entries = contactEntries(c.p);
      return entries.length ? sec('contact', c.L.contact, `<ul class="cv-contact">${entries.map(([k, v]) => `<li><span class="cv-contact-k">${k}</span><span class="cv-contact-v">${esc(v)}</span></li>`).join('')}</ul>`) : '';
    },
  };

  /* ------------------------------- En-têtes ------------------------------- */
  function photo(c) {
    if (!c.s.showPhoto) return '';
    const initials = ((c.p.firstName || '').charAt(0) + (c.p.lastName || '').charAt(0)).toUpperCase() || 'CV';
    return `<div class="cv-photo">${c.p.photo ? `<img src="${c.p.photo}" alt="">` : `<span>${esc(initials)}</span>`}</div>`;
  }

  function identity(c) {
    const contact = c.inlineContact
      ? `<div class="cv-contact-inline">${contactEntries(c.p).map(([, v]) => `<span>${esc(v)}</span>`).join('')}</div>`
      : '';
    return `<div class="cv-id">
      <h1 class="cv-name">${esc(c.p.firstName)} <span class="cv-last">${esc(c.p.lastName)}</span></h1>
      ${c.p.title ? `<div class="cv-title">${esc(c.p.title)}</div>` : ''}
      ${contact}
    </div>`;
  }

  const LAYOUTS = {
    sidebar: (c, main, side) => `
      <div class="cv-grid">
        <aside class="cv-side${c.design.dark ? ' cv-dark' : ''}">${photo(c)}${side}</aside>
        <main class="cv-main"><header class="cv-head">${identity(c)}</header>${main}</main>
      </div>`,
    columns: (c, main, side) => `
      <header class="cv-head">${photo(c)}${identity(c)}</header>
      <div class="cv-cols"><main class="cv-main">${main}</main><aside class="cv-side">${side}</aside></div>`,
    single: (c, main, side) => `
      <header class="cv-head">${photo(c)}${identity(c)}</header>
      <div class="cv-main">${main}</div>
      ${side ? `<div class="cv-extra">${side}</div>` : ''}`,
  };

  /* -------------------------------- Rendu -------------------------------- */
  function render(s) {
    const type = typeOf(s.type);
    const design = designOf(s.design);
    const P = palette(s.accent);
    const c = { s, p: s.personal || {}, L: labelsFor(s.type), design, inlineContact: design.layout !== 'sidebar' };

    const main = type.order.main.map((k) => BLOCKS[k](c)).join('');
    const side = type.order.side.map((k) => BLOCKS[k](c)).join('');
    const vars = `--a:${P.a};--a-dark:${P.dark};--a-deep:${P.deep};--a-light:${P.light};--a-mid:${P.mid};--a-soft:${P.soft};--a-softer:${P.softer}`;

    return `<div class="cv cv-${design.id}" style="${vars}">${LAYOUTS[design.layout](c, main, side)}</div>`;
  }

  return { render, esc, palette, typeOf, designOf, labelsFor, langLabel, clampLevel, lines, hasContent, contactEntries };
})();
