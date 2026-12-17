// Les 20 modèles et le rendu des documents. Une page fait toujours 794 x 1123 px (A4 à 96 ppp).
export const PAGE = { w: 794, h: 1123 };
export const FONTS = { sans: 'Source Sans', serif: 'Source Serif', grotesk: 'Archivo', lora: 'Lora' };
export const COLORS = ['#14201b', '#0b6b45', '#1d4e89', '#8a2b2b', '#6a4c93', '#a65a12'];

// layout : one (une colonne), left / right (colonne latérale). ats : une seule colonne, sans photo obligatoire.
export const TEMPLATES = [
  { id: 'niamey', name: 'Niamey', kind: 'cv', ats: true, layout: 'one', font: 'serif', color: 0, who: 0, tag: { fr: 'Classique centré', en: 'Classic, centred' } },
  { id: 'colonne', name: 'Casablanca', kind: 'cv', ats: false, layout: 'left', font: 'sans', color: 1, who: 1, photo: true, tag: { fr: 'Colonne foncée', en: 'Dark sidebar' } },
  { id: 'dakar', name: 'Dakar', kind: 'cv', ats: true, layout: 'one', font: 'sans', color: 2, who: 2, tag: { fr: 'Net, titres en couleur', en: 'Crisp, coloured headings' } },
  { id: 'bandeau', name: 'Agadez', kind: 'cv', ats: false, layout: 'right', font: 'grotesk', color: 5, who: 3, photo: true, tag: { fr: 'Grand bandeau', en: 'Bold banner' } },
  { id: 'direct', name: 'Abidjan', kind: 'cv', ats: true, layout: 'one', font: 'grotesk', color: 0, who: 1, tag: { fr: 'Nom très visible', en: 'Name up front' } },
  { id: 'l-classique', name: 'Lettre Niamey', kind: 'letter', ats: true, layout: 'one', font: 'serif', color: 0, who: 0, tag: { fr: 'Lettre classique', en: 'Classic letter' } },
  { id: 'campus', name: 'Rabat', kind: 'cv', ats: true, layout: 'one', font: 'lora', color: 0, who: 1, order: ['summary', 'edu', 'projects', 'exp', 'skills', 'languages', 'certs'], tag: { fr: 'Étudiant, formation en premier', en: 'Student, education first' } },
  { id: 'riviere', name: 'Bamako', kind: 'cv', ats: false, layout: 'right', font: 'sans', color: 1, who: 0, photo: true, tag: { fr: 'Colonne claire', en: 'Light sidebar' } },
  { id: 'technique', name: 'Lomé', kind: 'cv', ats: true, layout: 'one', font: 'sans', color: 1, who: 3, order: ['summary', 'skills', 'exp', 'projects', 'edu', 'certs', 'languages'], tag: { fr: 'Compétences en premier', en: 'Skills first' } },
  { id: 'portrait', name: 'Tunis', kind: 'cv', ats: false, layout: 'left', font: 'lora', color: 3, who: 2, photo: true, tag: { fr: 'Grande photo', en: 'Large photo' } },
  { id: 'l-couleur', name: 'Lettre Dakar', kind: 'letter', ats: true, layout: 'one', font: 'sans', color: 2, who: 2, tag: { fr: 'Lettre nette', en: 'Crisp letter' } },
  { id: 'cadre', name: 'Fès', kind: 'cv', ats: true, layout: 'one', font: 'serif', color: 3, who: 2, tag: { fr: 'Cadre, sobre', en: 'Executive' } },
  { id: 'bloc', name: 'Cotonou', kind: 'cv', ats: false, layout: 'right', font: 'grotesk', color: 2, who: 1, tag: { fr: 'Bloc initiales', en: 'Monogram block' } },
  { id: 'compact', name: 'Accra', kind: 'cv', ats: true, layout: 'one', font: 'sans', color: 0, who: 0, tag: { fr: 'Dense, tient sur une page', en: 'Dense, fits one page' } },
  { id: 'l-bandeau', name: 'Lettre Agadez', kind: 'letter', ats: true, layout: 'one', font: 'grotesk', color: 5, who: 3, tag: { fr: 'Lettre à bandeau', en: 'Banner letter' } },
  { id: 'trait', name: 'Kigali', kind: 'cv', ats: true, layout: 'one', font: 'grotesk', color: 1, who: 3, tag: { fr: 'Filet vertical', en: 'Side rule' } },
  { id: 'nuit', name: 'Nairobi', kind: 'cv', ats: false, layout: 'left', font: 'grotesk', color: 0, who: 3, tag: { fr: 'Contraste fort', en: 'High contrast' } },
  { id: 'l-direct', name: 'Lettre Abidjan', kind: 'letter', ats: true, layout: 'one', font: 'grotesk', color: 0, who: 1, tag: { fr: 'Lettre directe', en: 'Direct letter' } },
  { id: 'l-cadre', name: 'Lettre Fès', kind: 'letter', ats: true, layout: 'one', font: 'serif', color: 3, who: 2, tag: { fr: 'Lettre de cadre', en: 'Executive letter' } },
  { id: 'l-colonne', name: 'Lettre Bamako', kind: 'letter', ats: false, layout: 'right', font: 'sans', color: 1, who: 0, tag: { fr: 'Lettre à colonne', en: 'Sidebar letter' } },
];
export const byId = (id) => TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];

const HEADINGS = {
  fr: { summary: 'Profil', exp: 'Expérience professionnelle', edu: 'Formation', projects: 'Projets', skills: 'Compétences', languages: 'Langues', certs: 'Certifications', contact: 'Contact', subject: 'Objet' },
  en: { summary: 'Profile', exp: 'Work Experience', edu: 'Education', projects: 'Projects', skills: 'Skills', languages: 'Languages', certs: 'Certifications', contact: 'Contact', subject: 'Subject' },
};
export const headings = (lang) => HEADINGS[lang];
const ORDER = ['summary', 'exp', 'projects', 'edu', 'skills', 'certs', 'languages'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const list = (s) => String(s ?? '').split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
export const lines = (s) => String(s ?? '').split('\n').map((x) => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
const filled = (e) => Object.values(e).some((v) => String(v).trim());
export const entries = (arr) => (arr ?? []).filter(filled);
export const initials = (name) => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

const AVATAR = '<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#c9d3cd" d="M0 0h80v80H0z"/><circle cx="40" cy="31" r="14" fill="#8fa097"/><path fill="#8fa097" d="M12 80c2-20 13-29 28-29s26 9 28 29z"/></svg>';
const hasPhoto = (d) => d.photo !== false && (d.photoUrl || d.avatar);
const photoHtml = (d) => `<div class="ph">${d.photoUrl ? `<img src="${esc(d.photoUrl)}" alt="">` : AVATAR}</div>`;

/** Chaque bloc reste entier d'une page à l'autre. Un titre de section voyage avec son premier contenu. */
function sections(d, lang, ghosts, inline) {
  const H = HEADINGS[lang];
  const g = (key) => (ghosts.has(key) ? ' ghost' : '');
  const wrap = (key, parts) => parts.map((html, i) => `<div class="b${i ? '' : ' first'}${g(key)}">${i ? '' : `<h2>${H[key]}</h2>`}${html}</div>`);
  const entry = (e) => `<div class="en"><p class="er"><b>${esc(e.role ?? e.degree)}</b>${e.period ? ` <span class="pe">${esc(e.period)}</span>` : ''}</p>${
    (e.org ?? e.school) || e.place ? `<p class="eo">${esc([e.org ?? e.school, e.place].filter(Boolean).join(', '))}</p>` : ''}${
    lines(e.bullets).length ? `<ul>${lines(e.bullets).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}</div>`;
  const tags = (s) => `<p class="tags">${list(s).map(esc).join('<i>, </i>')}</p>`;
  const rows = (s) => inline ? tags(s) : `<ul class="rows">${list(s).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
  const out = {};
  if (d.summary?.trim()) out.summary = wrap('summary', [`<p>${esc(d.summary)}</p>`]);
  for (const key of ['exp', 'projects', 'edu']) if (entries(d[key]).length) out[key] = wrap(key, entries(d[key]).map(entry));
  if (list(d.skills).length) out.skills = wrap('skills', [tags(d.skills)]);
  if (list(d.languages).length) out.languages = wrap('languages', [rows(d.languages)]);
  if (list(d.certs).length) out.certs = wrap('certs', [rows(d.certs)]);
  return out;
}

const contactItems = (d) => [d.email, d.phone, d.city, d.link].filter((x) => x?.trim());

function header(d, t, ghosts, withContact) {
  const g = ghosts.has('head') ? ' ghost' : '';
  const photo = t.photo && hasPhoto(d) && t.layout !== 'left' && t.kind === 'cv' ? photoHtml(d) : '';
  const mono = t.id === 'bloc' ? `<div class="mono">${esc(initials(d.name))}</div>` : '';
  return `<header class="hd${g}">${photo}${mono}<div class="id"><h1${d.name.length > 36 ? ' class="xl"' : d.name.length > 22 ? ' class="lg"' : ''}>${esc(d.name)}</h1>${d.title ? `<p class="ti">${esc(d.title)}</p>` : ''}${
    withContact ? `<p class="co">${contactItems(d).map((x) => `<span>${esc(x)}</span>`).join('<i> | </i>')}</p>` : ''}</div></header>`;
}

/** Page vierge d'un modèle : même structure, sans contenu. */
function shell(t, o, first, head, main, side) {
  const style = `--a:${o.color};--f:'${FONTS[o.font]}';--k:${o.density}`;
  const sideHtml = t.layout === 'one' ? '' : `<aside class="sd" data-flow="side">${side}</aside>`;
  return `<section class="page t-${t.id} k-${t.kind} l-${t.layout}${first ? '' : ' next'}" style="${esc(style)}" lang="${o.lang}">${first ? head : ''}<div class="bd"><div class="mn" data-flow="main">${main}</div>${sideHtml}</div></section>`;
}

export function firstPage(d, t, o, ghosts = new Set()) {
  if (t.kind === 'letter') return shell(t, o, true, header(d, t, ghosts, t.layout === 'one'), letterBody(d, o.lang, ghosts), t.layout === 'one' ? '' : contactBlock(d, o.lang, ghosts));
  const s = sections(d, o.lang, ghosts, t.layout === 'one');
  const order = t.order ?? ORDER;
  if (t.layout === 'one') return shell(t, o, true, header(d, t, ghosts, true), order.flatMap((k) => s[k] ?? []).join(''), '');
  const aside = ['skills', 'languages', 'certs'];
  const photo = t.photo && hasPhoto(d) && t.layout === 'left' ? `<div class="b">${photoHtml(d)}</div>` : '';
  return shell(t, o, true, header(d, t, ghosts, false), order.filter((k) => !aside.includes(k)).flatMap((k) => s[k] ?? []).join(''),
    photo + contactBlock(d, o.lang, ghosts) + aside.flatMap((k) => s[k] ?? []).join(''));
}

const contactBlock = (d, lang, ghosts) => (contactItems(d).length ? `<div class="b first${ghosts.has('head') ? ' ghost' : ''}"><h2>${HEADINGS[lang].contact}</h2><ul class="rows">${contactItems(d).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');

function letterBody(d, lang, ghosts) {
  const l = d.letter;
  const g = ghosts.has('letter') ? ' ghost' : '';
  const paragraphs = String(l.body ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const closing = lang === 'fr' ? `Je vous prie d'agréer, ${l.recipient || 'Madame, Monsieur'}, mes salutations distinguées.` : 'Sincerely,';
  return [
    `<div class="b to${g}">${l.company ? `<p><b>${esc(l.company)}</b></p>` : ''}<p>${esc([l.place, l.date].filter(Boolean).join(', '))}</p></div>`,
    l.subject ? `<div class="b sj${g}"><p><b>${HEADINGS[lang].subject}${lang === 'fr' ? ' ' : ''}:</b> ${esc(l.subject)}</p></div>` : '',
    `<div class="b${g}"><p>${esc(l.recipient || (lang === 'fr' ? 'Madame, Monsieur' : 'Dear Hiring Manager'))},</p></div>`,
    ...paragraphs.map((p) => `<div class="b${g}"><p>${esc(p).replace(/\n/g, '<br>')}</p></div>`),
    `<div class="b${g}"><p>${esc(closing)}</p></div>`,
    `<div class="b sg${ghosts.has('head') ? ' ghost' : ''}"><p><b>${esc(d.name)}</b></p></div>`,
  ].join('');
}

/** Répartit le document sur des pages A4 réelles. `host` doit être dans le document, à l'échelle 1. */
export function paginate(host, d, t, o, ghosts) {
  host.innerHTML = firstPage(d, t, o, ghosts);
  for (let index = 0; index < 5; index += 1) {
    const page = host.children[index];
    const limit = page.getBoundingClientRect().bottom - parseFloat(getComputedStyle(page).getPropertyValue('--bottom') || 48);
    const moved = { main: [], side: [] };
    for (const flow of page.querySelectorAll('[data-flow]')) {
      const blocks = [...flow.children];
      const cut = blocks.findIndex((b, i) => i > 0 && b.getBoundingClientRect().bottom > limit + 1);
      if (cut > 0) moved[flow.dataset.flow] = blocks.slice(cut);
    }
    if (!moved.main.length && !moved.side.length) break;
    host.insertAdjacentHTML('beforeend', shell(t, o, false, '', '', ''));
    const next = host.children[index + 1];
    for (const key of ['main', 'side']) next.querySelector(`[data-flow="${key}"]`)?.append(...moved[key]);
  }
  return [...host.children];
}

/** Densité automatique : la plus aérée qui garde le document sur une page. */
export function layout(host, d, t, o, ghosts) {
  if (o.density !== 'auto') return paginate(host, d, t, o, ghosts);
  for (const density of [1.14, 1.07, 1, .94, .88]) {
    const pages = paginate(host, d, t, { ...o, density }, ghosts);
    if (pages.length === 1) return pages;
  }
  return paginate(host, d, t, { ...o, density: 1 }, ghosts);
}

const SECTION_KEYS = ['summary', 'exp', 'projects', 'edu', 'skills', 'languages', 'certs'];
const isEmpty = (v) => (Array.isArray(v) ? entries(v).length === 0 : !String(v ?? '').trim());

/** Complète ce qui manque avec l'exemple, en gris : la mise en page se voit avant la première ligne écrite. */
export function withGhosts(d, example, kind) {
  const ghosts = new Set();
  const out = { ...d, letter: { ...d.letter } };
  const head = ['name', 'title', 'email', 'phone', 'city'];
  if (head.every((k) => isEmpty(d[k]))) {
    for (const k of [...head, 'link']) out[k] = example[k];
    out.avatar = true;
    ghosts.add('head');
  }
  if (kind === 'letter') {
    if (['company', 'subject', 'body'].every((k) => isEmpty(d.letter[k]))) {
      out.letter = { ...example.letter };
      ghosts.add('letter');
    }
    return { data: out, ghosts };
  }
  // Dès que le CV a du contenu, les rubriques facultatives vides disparaissent de l'aperçu.
  const started = SECTION_KEYS.filter((k) => !isEmpty(d[k])).length;
  for (const k of SECTION_KEYS) {
    if (!isEmpty(d[k])) continue;
    if (started >= 3 || (started > 0 && ['projects', 'certs'].includes(k))) continue;
    out[k] = example[k];
    if (!isEmpty(example[k])) ghosts.add(k);
  }
  return { data: out, ghosts };
}
