/* ==========================================================================
   SkyCV — Application : navigation, état, formulaire dynamique, effets 3D
   ========================================================================== */
(function () {
  'use strict';
  const { TYPES, DESIGNS, PALETTES, LANG_LEVELS, sampleFor, emptyCV } = window.CVData;
  const T = window.CVTemplates;
  const X = window.CVExport;
  const { esc } = T;

  const STORE = 'skycv:data:v1';
  const THEME = 'skycv:theme';
  const STEPS = [
    { id: 'type', label: 'Type de CV' },
    { id: 'design', label: 'Design' },
    { id: 'infos', label: 'Informations' },
    { id: 'export', label: 'Export' },
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* -------------------------------- Icônes -------------------------------- */
  const ICONS = {
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12.5h18"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1-4 5-9 13-9 0 8-5 12-9 13z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
    graduation: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-1.2-1-1.6-1-2.7 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.4 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    text: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M9 9h12"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  };
  const icon = (name, cls = 'h-5 w-5') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* --------------------------------- État --------------------------------- */
  const typeById = (id) => TYPES.find((t) => t.id === id) || TYPES[0];
  const designById = (id) => DESIGNS.find((d) => d.id === id) || DESIGNS[0];

  function fresh(type) {
    const t = typeById(type);
    return Object.assign({ type: t.id, design: t.recommended[0], accent: PALETTES[0].value, showPhoto: true, touched: false }, sampleFor(t.id));
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE));
      if (saved && saved.personal) return Object.assign(fresh(saved.type), saved);
    } catch (e) { /* stockage indisponible */ }
    return null;
  }

  let state = load() || fresh('pro');
  let saveWarned = false;

  function persist() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (e) {
      if (!saveWarned) { saveWarned = true; toast('Sauvegarde locale impossible (stockage plein ?). Pensez à exporter en .json.', 'warn'); }
    }
  }

  // Change le type : si l'utilisateur n'a encore rien saisi, on charge l'exemple correspondant
  function setType(id) {
    const t = typeById(id);
    if (!state.touched) Object.assign(state, sampleFor(t.id));
    state.type = t.id;
    persist();
  }

  /* ------------------------------ Notifications ------------------------------ */
  function toast(msg, kind = 'ok') {
    const colors = { ok: 'bg-emerald-500', warn: 'bg-amber-500', error: 'bg-rose-500' };
    const el = document.createElement('div');
    el.className = 'toast glass pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium';
    el.innerHTML = `<span class="h-2.5 w-2.5 shrink-0 rounded-full ${colors[kind] || colors.ok}"></span><span>${esc(msg)}</span>`;
    $('#toasts').appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, 3500);
  }

  /* ------------------------ Aperçus mis à l'échelle ------------------------ */
  const PAGE_W = 794, PAGE_H = 1122;
  const ro = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));

  function fit(box) {
    const page = box.firstElementChild;
    if (!page || !box.clientWidth) return;
    const s = box.clientWidth / PAGE_W;
    page.style.transform = `scale(${s})`;
    const h = box.dataset.fit === 'content' ? Math.max(PAGE_H, page.offsetHeight) : PAGE_H;
    box.style.height = h * s + 'px';
  }

  function preview(box, s, mode = 'page') {
    box.dataset.fit = mode;
    box.innerHTML = T.render(s);
    fit(box);
    ro.observe(box);
  }

  /* -------------------------------- Thème -------------------------------- */
  function initTheme() {
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
      const dark = document.documentElement.classList.toggle('dark');
      try { localStorage.setItem(THEME, dark ? 'dark' : 'light'); } catch (e) { /* ignore */ }
    }));
  }

  /* ------------------------------- Composants ------------------------------- */
  function typeCard(t, selected) {
    return `
      <button type="button" data-type="${t.id}" class="tilt group rounded-3xl border bg-white/85 p-6 text-left shadow-xl shadow-sky-900/5 backdrop-blur hover:shadow-2xl hover:shadow-sky-500/15 dark:bg-night-900/75 ${selected ? 'border-sky-400 ring-4 ring-sky-400/20' : 'border-slate-200/70 hover:border-sky-300 dark:border-white/10 dark:hover:border-sky-500/50'}">
        <span class="tilt-glare"></span>
        <span class="depth-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-300 via-sky-500 to-blue-700 text-white shadow-lg shadow-sky-500/30">${icon(t.icon, 'h-7 w-7')}</span>
        <span class="depth-1 block">
          <span class="mt-5 block font-display text-xl font-semibold">${esc(t.name)}</span>
          <span class="mt-1 block text-sm font-medium text-sky-600 dark:text-sky-300">${esc(t.tagline)}</span>
          <span class="mt-3 block text-sm text-slate-600 dark:text-slate-400">${esc(t.desc)}</span>
          <span class="mt-5 flex items-center justify-between">
            <span class="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">${DESIGNS.length} designs × ${PALETTES.length} couleurs</span>
            <span class="grid h-9 w-9 place-items-center rounded-full ${selected ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-sky-500 group-hover:text-white dark:bg-white/5'} transition">${icon(selected ? 'check' : 'up', 'h-4 w-4 ' + (selected ? '' : 'rotate-90'))}</span>
          </span>
        </span>
      </button>`;
  }

  function palettesHTML() {
    return PALETTES.map((p) => `<button type="button" data-accent="${p.value}" title="${p.name}" aria-label="Couleur ${p.name}" class="swatch ${p.value === state.accent ? 'swatch-on' : ''}" style="--sw:${p.value}"></button>`).join('')
      + `<label class="swatch swatch-custom ${PALETTES.some((p) => p.value === state.accent) ? '' : 'swatch-on'}" title="Couleur personnalisée" style="--sw:${state.accent}"><input type="color" data-accent-input value="${state.accent}" aria-label="Couleur personnalisée"></label>`;
  }

  function renderPalettes() {
    $$('[data-palettes]').forEach((el) => { el.innerHTML = palettesHTML(); });
  }

  /* --------------------------------- Accueil -------------------------------- */
  function renderHome() {
    const inner = $('#hero-stack-inner');
    if (!inner.querySelector('.stack-card')) {
      [['creatif', 'moderne', '#3b82f6'], ['tech', 'tech', '#0891b2'], ['pro', 'horizon', '#0ea5e9']].forEach(([type, design, accent], i) => {
        const card = document.createElement('div');
        card.className = `stack-card stack-card-${i + 1}`;
        const box = document.createElement('div');
        box.className = 'fit';
        card.appendChild(box);
        inner.insertBefore(card, inner.firstChild);
        preview(box, Object.assign(fresh(type), { design, accent }));
      });
    }

    $('#home-types').innerHTML = TYPES.map((t) => `<div class="reveal">${typeCard(t, false)}</div>`).join('');

    const track = $('#showcase-track');
    if (!track.childElementCount) {
      track.innerHTML = DESIGNS.map((d, i) => `
        <a href="#/creer/type" class="tilt block w-60 shrink-0 rounded-2xl border border-slate-200/70 bg-white/80 p-3 shadow-xl shadow-sky-900/5 dark:border-white/10 dark:bg-night-900/70 sm:w-64">
          <span class="tilt-glare"></span>
          <div class="fit overflow-hidden rounded-xl ring-1 ring-slate-900/5" data-showcase="${i}"></div>
          <div class="mt-3 flex items-center justify-between px-1">
            <span class="font-semibold">${esc(d.name)}</span>
            <span class="h-3 w-3 rounded-full" style="background:${PALETTES[i % PALETTES.length].value}"></span>
          </div>
        </a>`).join('');
      $$('[data-showcase]', track).forEach((box) => {
        const i = Number(box.dataset.showcase);
        const d = DESIGNS[i];
        const type = TYPES.find((t) => t.recommended[0] === d.id) || TYPES[i % TYPES.length];
        preview(box, Object.assign(fresh(type.id), { design: d.id, accent: PALETTES[i % PALETTES.length].value }));
      });
    }

    const how = [
      ['layout', 'Choisissez le type', 'Professionnel, stage, étudiant, créatif, tech ou académique.'],
      ['palette', 'Sélectionnez un design', '8 maquettes et 9 couleurs, ou la vôtre.'],
      ['edit', 'Remplissez vos infos', 'Ajoutez, supprimez et réordonnez vos sections. Aperçu en direct.'],
      ['download', 'Exportez', 'Téléchargez votre CV en PDF ou en Word, prêt à envoyer.'],
    ];
    $('#how-steps').innerHTML = how.map(([ic, title, text], i) => `
      <div class="reveal" style="transition-delay:${i * 90}ms">
        <div class="tilt card h-full p-6">
          <span class="tilt-glare"></span>
          <div class="depth-2 flex items-center justify-between">
            <span class="grid h-12 w-12 place-items-center rounded-2xl bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">${icon(ic, 'h-6 w-6')}</span>
            <span class="font-display text-5xl font-bold text-sky-100 dark:text-white/5">0${i + 1}</span>
          </div>
          <h3 class="depth-1 mt-5 text-lg font-semibold">${title}</h3>
          <p class="depth-1 mt-2 text-sm text-slate-600 dark:text-slate-400">${text}</p>
        </div>
      </div>`).join('');

    observeReveal();
  }

  /* ------------------------------- Étapes ------------------------------- */
  function renderStepper(current) {
    const idx = STEPS.findIndex((s) => s.id === current);
    $('#stepper').innerHTML = STEPS.map((s, i) => {
      const done = i < idx, on = i === idx;
      return `<li><a href="#/creer/${s.id}" ${on ? 'aria-current="step"' : ''} class="flex items-center justify-center gap-2 rounded-xl px-2 py-2.5 transition ${on ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/25' : 'text-slate-600 hover:bg-sky-50 hover:text-sky-600 dark:text-slate-300 dark:hover:bg-white/5'}">
        <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${on ? 'bg-white/25' : done ? 'bg-sky-500 text-white' : 'bg-slate-200 dark:bg-white/10'}">${done ? icon('check', 'h-3.5 w-3.5') : i + 1}</span>
        <span class="hidden sm:inline">${s.label}</span>
      </a></li>`;
    }).join('');
  }

  function renderTypes() {
    $('#types-grid').innerHTML = TYPES.map((t) => typeCard(t, t.id === state.type)).join('');
  }

  function renderDesigns() {
    const t = typeById(state.type);
    $('#design-type-name').textContent = t.name;
    $('#design-type-pills').innerHTML = TYPES.map((x) => `<button type="button" data-pill-type="${x.id}" class="pill ${x.id === state.type ? 'pill-on' : ''}">${esc(x.name)}</button>`).join('');
    renderPalettes();

    const rec = (d) => t.recommended.indexOf(d.id);
    const sorted = DESIGNS.slice().sort((a, b) => (rec(a) < 0 ? 99 : rec(a)) - (rec(b) < 0 ? 99 : rec(b)));
    const grid = $('#designs-grid');
    grid.innerHTML = sorted.map((d) => {
      const selected = d.id === state.design;
      return `
        <button type="button" data-design="${d.id}" class="tilt group rounded-3xl border bg-white/85 p-3 text-left shadow-xl shadow-sky-900/5 dark:bg-night-900/75 ${selected ? 'border-sky-400 ring-4 ring-sky-400/20' : 'border-slate-200/70 hover:border-sky-300 dark:border-white/10 dark:hover:border-sky-500/50'}">
          <span class="tilt-glare"></span>
          <div class="fit overflow-hidden rounded-2xl ring-1 ring-slate-900/5" data-preview="${d.id}"></div>
          <div class="depth-1 mt-3 flex items-start justify-between gap-2 px-1 pb-1">
            <div>
              <p class="font-semibold">${esc(d.name)}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">${esc(d.desc)}</p>
            </div>
            ${rec(d) >= 0 ? '<span class="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">Recommandé</span>' : ''}
          </div>
        </button>`;
    }).join('');
    $$('[data-preview]', grid).forEach((box) => preview(box, Object.assign({}, state, { design: box.dataset.preview })));
  }

  /* ------------------------------ Formulaire ------------------------------ */
  const LISTS = {
    experiences: {
      key: 'experience', icon: 'briefcase', item: 'Expérience', heading: (x) => [x.role, x.company].filter(Boolean).join(' — '),
      empty: { role: '', company: '', city: '', start: '', end: '', desc: '' },
      fields: [
        { k: 'role', l: 'Poste', ph: 'Ex. Chef de projet' },
        { k: 'company', l: 'Entreprise', ph: 'Nom de l’entreprise' },
        { k: 'city', l: 'Ville', ph: 'Ex. Paris' },
        { k: 'start', l: 'Début', ph: 'Ex. Sept. 2022', half: true },
        { k: 'end', l: 'Fin', ph: 'Ex. Présent', half: true },
        { k: 'desc', l: 'Missions & réalisations (une par ligne)', type: 'textarea', full: true, ph: 'Ex. Pilotage d’une équipe de 5 personnes' },
      ],
    },
    education: {
      key: 'education', icon: 'graduation', item: 'Formation', heading: (x) => [x.degree, x.school].filter(Boolean).join(' — '),
      empty: { degree: '', school: '', city: '', start: '', end: '', desc: '' },
      fields: [
        { k: 'degree', l: 'Diplôme', ph: 'Ex. Master Marketing' },
        { k: 'school', l: 'Établissement', ph: 'Ex. Université de Lyon' },
        { k: 'city', l: 'Ville', ph: 'Ex. Lyon' },
        { k: 'start', l: 'Début', ph: '2020', half: true },
        { k: 'end', l: 'Fin', ph: '2022', half: true },
        { k: 'desc', l: 'Détails (mention, spécialité…)', type: 'textarea', full: true },
      ],
    },
    projects: {
      key: 'projects', icon: 'folder', item: 'Projet', heading: (x) => x.name,
      empty: { name: '', link: '', desc: '' },
      fields: [
        { k: 'name', l: 'Titre', ph: 'Nom du projet / de la publication' },
        { k: 'link', l: 'Lien', ph: 'Ex. github.com/…' },
        { k: 'desc', l: 'Description', type: 'textarea', full: true },
      ],
    },
    certifications: {
      key: 'certifications', icon: 'award', item: 'Certification', heading: (x) => x.name,
      empty: { name: '', org: '', year: '' },
      fields: [
        { k: 'name', l: 'Intitulé', ph: 'Ex. TOEIC 900' },
        { k: 'org', l: 'Organisme', ph: 'Ex. ETS' },
        { k: 'year', l: 'Année', ph: '2025' },
      ],
    },
    skills: { key: 'skills', icon: 'star', item: 'Compétence', compact: true, empty: { name: '', level: 3 }, ph: 'Ex. Excel, Photoshop, Négociation…' },
    languages: { key: 'languages', icon: 'globe', item: 'Langue', compact: true, empty: { name: '', level: 3 }, ph: 'Ex. Anglais' },
  };
  const LIST_BY_KEY = Object.fromEntries(Object.entries(LISTS).map(([name, s]) => [s.key, name]));

  const field = (path, f, value) => {
    const attrs = `data-path="${path}" placeholder="${esc(f.ph || '')}"`;
    const control = f.type === 'textarea'
      ? `<textarea class="input" rows="3" ${attrs}>${esc(value)}</textarea>`
      : `<input class="input" type="${f.inputType || 'text'}" value="${esc(value)}" ${attrs}${f.auto ? ` autocomplete="${f.auto}"` : ''}>`;
    return `<label class="block ${f.full ? 'sm:col-span-2' : ''}"><span class="label">${f.l}</span>${control}</label>`;
  };

  const tools = (name, i, n) => `
    <div class="flex shrink-0 items-center">
      <button type="button" class="mini-btn" data-act="up" data-list="${name}" data-idx="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Monter">${icon('up', 'h-4 w-4')}</button>
      <button type="button" class="mini-btn" data-act="down" data-list="${name}" data-idx="${i}" ${i === n - 1 ? 'disabled' : ''} aria-label="Descendre">${icon('down', 'h-4 w-4')}</button>
      <button type="button" class="mini-btn hover:!bg-rose-50 hover:!text-rose-600 dark:hover:!bg-rose-500/10" data-act="del" data-list="${name}" data-idx="${i}" aria-label="Supprimer">${icon('trash', 'h-4 w-4')}</button>
    </div>`;

  function itemHTML(name, x, i, n) {
    const S = LISTS[name];
    if (S.compact) {
      const level = name === 'languages'
        ? `<select class="input !w-auto !py-2" data-path="${name}.${i}.level" data-num aria-label="Niveau">${LANG_LEVELS.map((l) => `<option value="${l.v}" ${Number(x.level) === l.v ? 'selected' : ''}>${l.label}</option>`).join('')}</select>`
        : `<div class="flex w-32 shrink-0 items-center gap-2"><input type="range" min="1" max="5" step="1" class="range" value="${T.clampLevel(x.level)}" data-path="${name}.${i}.level" data-num aria-label="Niveau"><output class="w-8 text-xs font-semibold text-sky-600 dark:text-sky-300">${T.clampLevel(x.level)}/5</output></div>`;
      return `<div class="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-2 dark:border-white/10 dark:bg-white/[.03] sm:flex-nowrap">
        <input class="input min-w-0 flex-1 !py-2" type="text" value="${esc(x.name)}" data-path="${name}.${i}.name" placeholder="${esc(S.ph)}">
        ${level}${tools(name, i, n)}
      </div>`;
    }
    return `<div class="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[.03]">
      <div class="mb-3 flex items-center gap-2">
        <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-100 text-xs font-bold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">${i + 1}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-semibold" data-heading="${name}.${i}">${esc(S.heading(x) || S.item)}</span>
        ${tools(name, i, n)}
      </div>
      <div class="grid gap-3 sm:grid-cols-2">${S.fields.map((f) => field(`${name}.${i}.${f.k}`, f, x[f.k])).join('')}</div>
    </div>`;
  }

  function listBody(name) {
    const arr = state[name] || [];
    return arr.map((x, i) => itemHTML(name, x, i, arr.length)).join('')
      || `<p class="rounded-2xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">Aucun élément pour le moment.</p>`;
  }

  function renderList(name) {
    const box = $(`#list-${name}`);
    if (box) box.innerHTML = listBody(name);
    const count = $(`[data-count="${name}"]`);
    if (count) count.textContent = (state[name] || []).length;
  }

  const panel = (id, title, ic, body, open, count) => `
    <details class="ed-panel card overflow-hidden" ${open ? 'open' : ''}>
      <summary class="flex items-center gap-3 px-5 py-4">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">${icon(ic)}</span>
        <span class="flex-1 font-semibold">${esc(title)}</span>
        ${count !== undefined ? `<span data-count="${id}" class="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300">${count}</span>` : ''}
        ${icon('chevron', 'chev h-5 w-5 text-slate-400')}
      </summary>
      <div class="px-5 pb-5">${body}</div>
    </details>`;

  function photoHTML() {
    const p = state.personal;
    return `<div class="flex items-center gap-4 sm:col-span-2">
      <div class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-sky-100 text-sky-500 dark:bg-sky-500/15">
        ${p.photo ? `<img src="${p.photo}" alt="Photo" class="h-full w-full object-cover">` : icon('camera', 'h-7 w-7')}
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <label class="btn-ghost cursor-pointer !py-2">${p.photo ? 'Changer la photo' : 'Ajouter une photo'}<input type="file" accept="image/*" data-photo class="hidden"></label>
        ${p.photo ? '<button type="button" data-action="remove-photo" class="btn-ghost !py-2">Retirer</button>' : ''}
        <label class="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-300"><input type="checkbox" data-show-photo class="h-4 w-4 accent-sky-500" ${state.showPhoto ? 'checked' : ''}> Afficher la photo</label>
      </div>
    </div>`;
  }

  function renderEditor() {
    const L = T.labelsFor(state.type);
    const p = state.personal;
    const personalFields = [
      { k: 'firstName', l: 'Prénom', ph: 'Ex. Alex', auto: 'given-name' },
      { k: 'lastName', l: 'Nom', ph: 'Ex. Martin', auto: 'family-name' },
      { k: 'title', l: 'Titre du CV / poste visé', ph: 'Ex. Développeur web', full: true },
      { k: 'email', l: 'Email', ph: 'vous@email.com', inputType: 'email', auto: 'email' },
      { k: 'phone', l: 'Téléphone', ph: '+33 6 00 00 00 00', inputType: 'tel', auto: 'tel' },
      { k: 'address', l: 'Ville / Adresse', ph: 'Ex. Lyon, France', auto: 'address-level2' },
      { k: 'website', l: 'Site web / Portfolio', ph: 'Ex. monsite.fr', auto: 'url' },
      { k: 'linkedin', l: 'LinkedIn / Réseau', ph: 'linkedin.com/in/…' },
      { k: 'extra', l: 'Infos complémentaires', ph: 'Ex. Permis B · Disponible immédiatement' },
    ];

    // Sections dans l'ordre défini par le type de CV
    const type = typeById(state.type);
    const listOrder = type.order.main.concat(type.order.side)
      .map((k) => LIST_BY_KEY[k]).filter(Boolean);

    const panels = [
      panel('personal', 'Informations personnelles', 'user',
        `<div class="grid gap-3 sm:grid-cols-2">${photoHTML()}${personalFields.map((f) => field(`personal.${f.k}`, f, p[f.k])).join('')}</div>`, true),
      panel('summary', L.summary, 'text',
        field('personal.summary', { l: 'Quelques lignes pour vous présenter', type: 'textarea', full: true, ph: 'Présentez votre profil, vos forces et vos objectifs.' }, p.summary), true),
    ];
    listOrder.forEach((name) => {
      const S = LISTS[name];
      panels.push(panel(name, L[S.key], S.icon, `
        <div id="list-${name}" class="space-y-3">${listBody(name)}</div>
        <button type="button" data-act="add" data-list="${name}" class="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sky-200 py-2.5 text-sm font-semibold text-sky-600 transition hover:border-sky-400 hover:bg-sky-50 dark:border-sky-500/30 dark:text-sky-300 dark:hover:bg-sky-500/10">
          ${icon('plus', 'h-4 w-4')} Ajouter ${S.item === 'Projet' ? 'un' : 'une'} ${S.item.toLowerCase()}
        </button>`, false, (state[name] || []).length));
    });
    panels.push(panel('interests', L.interests, 'heart',
      field('interests', { l: 'Séparés par des virgules', type: 'textarea', full: true, ph: 'Ex. Voyages, Lecture, Basket' }, state.interests), false));

    $('#editor-form').innerHTML = panels.join('');

    $('#ed-design').innerHTML = DESIGNS.map((d) => `<option value="${d.id}" ${d.id === state.design ? 'selected' : ''}>Design : ${esc(d.name)}</option>`).join('');
    renderPalettes();
    updatePreview();
  }

  function setPath(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    const target = keys.reduce((o, k) => (o[k] = o[k] ?? {}), obj);
    target[last] = value;
  }

  let previewTimer;
  function schedulePreview() {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(updatePreview, 120);
  }

  function updatePreview() {
    const box = $('#editor-preview');
    if (!box || box.offsetParent === null) return;
    preview(box, state, 'content');
    const pages = Math.max(1, Math.ceil((box.firstElementChild.offsetHeight - 4) / PAGE_H));
    $('#page-count').textContent = pages > 1 ? `⚠ Votre CV fait ${pages} pages` : 'Votre CV tient sur 1 page ✓';
  }

  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const c = document.createElement('canvas');
        c.width = c.height = 360;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 360, 360);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image illisible')); };
      img.src = url;
    });
  }

  function refreshPhoto() {
    const host = $('[data-photo]')?.closest('.sm\\:col-span-2');
    if (host) host.outerHTML = photoHTML();
    schedulePreview();
  }

  function initEditorEvents() {
    const form = $('#editor-form');

    form.addEventListener('input', (e) => {
      const el = e.target;
      const path = el.dataset.path;
      if (!path) return;
      const value = 'num' in el.dataset ? Number(el.value) : el.value;
      setPath(state, path, value);
      state.touched = true;

      if (el.type === 'range') el.nextElementSibling.textContent = `${value}/5`;
      const [list, idx] = path.split('.');
      const S = LISTS[list];
      if (S && S.heading) {
        const h = $(`[data-heading="${list}.${idx}"]`);
        if (h) h.textContent = S.heading(state[list][idx]) || S.item;
      }
      persist();
      schedulePreview();
    });

    form.addEventListener('change', async (e) => {
      const el = e.target;
      if (el.matches('[data-show-photo]')) {
        state.showPhoto = el.checked;
        persist();
        schedulePreview();
      } else if (el.matches('[data-photo]') && el.files[0]) {
        try {
          state.personal.photo = await readPhoto(el.files[0]);
          state.touched = true;
          persist();
          refreshPhoto();
        } catch (err) {
          toast(err.message, 'error');
        }
      }
    });

    form.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b) {
        const { act, list } = b.dataset;
        const i = Number(b.dataset.idx);
        const arr = state[list] || (state[list] = []);
        if (act === 'add') arr.push(JSON.parse(JSON.stringify(LISTS[list].empty)));
        else if (act === 'del') arr.splice(i, 1);
        else if (act === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
        else if (act === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
        state.touched = true;
        renderList(list);
        if (act === 'add') {
          const inputs = $$(`#list-${list} [data-path]`);
          const first = inputs.find((x) => x.dataset.path.startsWith(`${list}.${arr.length - 1}.`));
          if (first) first.focus();
        }
        persist();
        schedulePreview();
        return;
      }
      if (e.target.closest('[data-action="remove-photo"]')) {
        state.personal.photo = '';
        persist();
        refreshPhoto();
      }
    });

    $('#ed-design').addEventListener('change', (e) => {
      state.design = e.target.value;
      persist();
      updatePreview();
    });
  }

  /* --------------------------------- Export --------------------------------- */
  function defaultFileName() {
    const p = state.personal;
    const base = ['CV', p.firstName, p.lastName].filter(Boolean).join('_');
    return base.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '_');
  }

  function renderExport() {
    preview($('#export-preview'), state, 'content');
    const nameInput = $('#export-name');
    if (!nameInput.value) nameInput.value = defaultFileName();
    const palette = PALETTES.find((p) => p.value === state.accent);
    $('#export-summary').innerHTML = [
      ['Type', typeById(state.type).name, 'type'],
      ['Design', designById(state.design).name, 'design'],
      ['Couleur', `<span class="inline-flex items-center gap-2"><span class="h-3 w-3 rounded-full" style="background:${state.accent}"></span>${palette ? palette.name : 'Personnalisée'}</span>`, 'design'],
    ].map(([k, v, step]) => `<div class="flex items-center justify-between gap-3"><dt class="text-slate-500 dark:text-slate-400">${k}</dt><dd class="flex items-center gap-3 font-medium">${v}<a href="#/creer/${step}" class="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300">Modifier</a></dd></div>`).join('')
      + `<div class="flex items-center justify-between gap-3"><dt class="text-slate-500 dark:text-slate-400">Contenu</dt><dd><a href="#/creer/infos" class="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300">Modifier mes informations</a></dd></div>`;
  }

  function setBusy(btn, busy) {
    if (busy) {
      btn.dataset.label = btn.innerHTML;
      btn.innerHTML = '<span class="spinner"></span> Génération…';
      btn.disabled = true;
    } else if (btn.dataset.label) {
      btn.innerHTML = btn.dataset.label;
      btn.disabled = false;
    }
  }

  async function handleExport(btn) {
    const kind = btn.dataset.export;
    const name = ($('#export-name').value.trim() || defaultFileName()).replace(/\.(pdf|docx?|json)$/i, '');
    setBusy(btn, true);
    try {
      if (kind === 'pdf') { await X.pdf(state, name); toast('PDF téléchargé ✓'); }
      else if (kind === 'word') { X.word(state, name); toast('Document Word téléchargé ✓'); }
      else if (kind === 'print') X.print(state);
      else if (kind === 'json') { X.json(state, name); toast('Sauvegarde .json téléchargée ✓'); }
    } catch (err) {
      console.error(err);
      toast(err.message || 'Une erreur est survenue pendant l’export.', 'error');
    } finally {
      setBusy(btn, false);
    }
  }

  function importJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== 'object' || !data.personal) throw new Error('format');
        state = Object.assign(fresh(data.type), data, { touched: true });
        persist();
        $('#export-name').value = '';
        toast('CV importé ✓');
        route();
      } catch (e) {
        toast('Fichier invalide : ce n’est pas une sauvegarde SkyCV.', 'error');
      }
    };
    reader.readAsText(file);
  }

  /* -------------------------------- Routeur -------------------------------- */
  let currentView = null;
  let currentStep = null;
  let pendingScroll = null;

  function showView(v) {
    if (currentView === v) return;
    $$('[data-view]').forEach((el) => el.classList.toggle('hidden', el.dataset.view !== v));
    currentView = v;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function route() {
    const [view, step] = location.hash.replace(/^#\/?/, '').split('/');
    if (view === 'creer') {
      const s = STEPS.some((x) => x.id === step) ? step : 'type';
      showView('builder');
      $$('[data-step]').forEach((el) => el.classList.toggle('hidden', el.dataset.step !== s));
      if (currentStep !== s) window.scrollTo({ top: 0, behavior: 'instant' });
      currentStep = s;
      renderStepper(s);
      ({ type: renderTypes, design: renderDesigns, infos: renderEditor, export: renderExport })[s]();
    } else {
      currentStep = null;
      showView('home');
      renderHome();
      if (pendingScroll) {
        const target = document.getElementById(pendingScroll);
        pendingScroll = null;
        if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 50);
      }
    }
  }

  /* ---------------------------- Effets 3D / parallaxe ---------------------------- */
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealObserver;

  function observeReveal() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
      }), { threshold: 0.12 });
    }
    $$('.reveal:not(.in)').forEach((el) => revealObserver.observe(el));
  }

  function initEffects() {
    const nav = $('#nav');
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        nav.classList.toggle('nav-scrolled', y > 10);
        if (!reduceMotion && currentView === 'home') {
          $$('[data-parallax]').forEach((el) => el.style.setProperty('--py', (y * parseFloat(el.dataset.parallax)).toFixed(1) + 'px'));
          $$('[data-parallax-x]').forEach((el) => {
            const r = el.parentElement.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight) return;
            const progress = (innerHeight - r.top) / (innerHeight + r.height);
            el.style.setProperty('--px', ((0.5 - progress) * parseFloat(el.dataset.parallaxX)).toFixed(1) + 'px');
          });
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (reduceMotion) return;

    // Hero : la pile de CV et les formes suivent la souris
    const hero = $('#hero');
    const stack = $('#hero-stack');
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stack.style.setProperty('--rx', (-y * 16).toFixed(2) + 'deg');
      stack.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg');
      $$('[data-depth]', hero).forEach((el) => {
        const d = Number(el.dataset.depth);
        el.style.setProperty('--mx', (x * d).toFixed(1) + 'px');
        el.style.setProperty('--my', (y * d).toFixed(1) + 'px');
      });
    });
    hero.addEventListener('pointerleave', () => {
      stack.style.setProperty('--rx', '0deg');
      stack.style.setProperty('--ry', '0deg');
    });

    // Cartes inclinables
    let active = null;
    const reset = (el) => {
      el.classList.remove('tilting');
      el.style.setProperty('--tx', '0deg');
      el.style.setProperty('--ty', '0deg');
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = e.target.closest('.tilt');
      if (active && active !== el) reset(active);
      active = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.setProperty('--tx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      el.style.setProperty('--ty', ((x - 0.5) * 12).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    document.addEventListener('pointerleave', () => { if (active) reset(active); });
  }

  /* ------------------------------ Événements globaux ------------------------------ */
  function initGlobalEvents() {
    document.addEventListener('click', (e) => {
      const goto = e.target.closest('[data-goto]');
      if (goto) {
        const id = goto.dataset.goto;
        if (currentView === 'home') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        else { pendingScroll = id; location.hash = '#/'; }
        return;
      }

      const typeBtn = e.target.closest('[data-type]');
      if (typeBtn) {
        setType(typeBtn.dataset.type);
        location.hash = '#/creer/design';
        return;
      }

      const pill = e.target.closest('[data-pill-type]');
      if (pill) {
        setType(pill.dataset.pillType);
        renderDesigns();
        return;
      }

      const designBtn = e.target.closest('[data-design]');
      if (designBtn) {
        state.design = designBtn.dataset.design;
        persist();
        location.hash = '#/creer/infos';
        return;
      }

      const sw = e.target.closest('[data-accent]');
      if (sw) {
        state.accent = sw.dataset.accent;
        persist();
        refreshAccent();
        return;
      }

      const exp = e.target.closest('[data-export]');
      if (exp) { handleExport(exp); return; }

      const action = e.target.closest('[data-action]');
      if (action && action.dataset.action === 'load-sample') {
        Object.assign(state, sampleFor(state.type), { touched: false });
        persist();
        renderEditor();
        toast('Exemple chargé');
      } else if (action && action.dataset.action === 'clear') {
        if (!confirm('Effacer toutes vos informations ? Cette action est irréversible.')) return;
        Object.assign(state, emptyCV(), { touched: true });
        persist();
        renderEditor();
        toast('Formulaire vidé');
      }
    });

    let accentTimer;
    document.addEventListener('input', (e) => {
      if (!e.target.matches('[data-accent-input]')) return;
      state.accent = e.target.value;
      persist();
      clearTimeout(accentTimer);
      accentTimer = setTimeout(refreshAccent, 80);
    });

    document.addEventListener('change', (e) => {
      if (e.target.matches('[data-import]') && e.target.files[0]) {
        importJSON(e.target.files[0]);
        e.target.value = '';
      }
    });
  }

  function refreshAccent() {
    if (currentStep === 'design') renderDesigns();
    else if (currentStep === 'infos') { renderPalettes(); updatePreview(); }
  }

  /* -------------------------------- Démarrage -------------------------------- */
  function init() {
    $('#year').textContent = new Date().getFullYear();
    initTheme();
    initEditorEvents();
    initGlobalEvents();
    initEffects();
    window.addEventListener('hashchange', route);
    route();
    if (document.fonts) document.fonts.ready.then(() => $$('.fit').forEach(fit));
  }

  init();
})();
