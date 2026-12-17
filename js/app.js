import { TEMPLATES, COLORS, FONTS, byId, esc, firstPage, layout, withGhosts, entries, list } from './templates.js';
import { sample } from './samples.js';
import { analyse, compare, plain, SKILLS, norm } from './ats.js';
import { docx, fileName, pdf, save, txt } from './export.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const empty = () => ({ name: '', title: '', email: '', phone: '', city: '', link: '', summary: '', photo: true, photoUrl: '', exp: [{}], projects: [], edu: [{}], skills: '', languages: '', certs: '', letter: { company: '', recipient: '', place: '', date: '', subject: '', body: '' } });
const BLANK = { exp: { role: '', org: '', place: '', period: '', bullets: '' }, projects: { role: '', org: '', period: '', bullets: '' }, edu: { degree: '', school: '', period: '' } };

let lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fr';
const state = { d: empty(), kind: 'cv', tpl: { cv: 'niamey', letter: 'l-classique' }, color: null, font: null, density: 'auto', ad: '', step: 'contact', tab: 'form', dirty: false, pages: 1 };
const L = (fr, en) => (lang === 'fr' ? fr : en);
const tpl = () => byId(state.tpl[state.kind]);
const look = (t = tpl()) => ({ lang, color: state.color ?? COLORS[t.color], font: state.font ?? t.font, density: state.density });

const ICON = {
  ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m2 8 4 4 8-9"/></svg>',
  plus: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>',
  form: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/></svg>',
  view: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM15 3v4h4M8.5 12h7M8.5 16h7"/></svg>',
  score: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h9M4 12h6M4 18h6M13 16l3 3 5-7"/></svg>',
  get: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
};

let toastTimer;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 4200);
}

/* Miniatures : une vraie page A4, réduite à la largeur disponible. */
const resize = new ResizeObserver((all) => all.forEach(({ target, contentRect }) => {
  if (contentRect.width) for (const p of target.children) p.style.transform = `scale(${contentRect.width / 794})`;
}));
function putPage(box, html) {
  if (typeof html === 'string') box.innerHTML = html; else box.replaceChildren(html);
  if (box.clientWidth) box.firstElementChild.style.transform = `scale(${box.clientWidth / 794})`;
  resize.observe(box);
}
const densities = new Map();
function example(t, name) {
  const key = `${t.id}-${lang}`;
  const d = sample(t.who, lang);
  if (!densities.has(key)) {
    layout($('#measure'), d, t, { lang, color: COLORS[t.color], font: t.font, density: 'auto' });
    densities.set(key, parseFloat($('#measure').firstElementChild.style.getPropertyValue('--k')));
    $('#measure').replaceChildren();
  }
  if (name) d.name = name;
  return firstPage(d, t, { lang, color: COLORS[t.color], font: t.font, density: densities.get(key) });
}

/* Accueil */
const FILTERS = [['all', 'Tous', 'All', () => true], ['ats', 'CV pour ATS', 'ATS CVs', (t) => t.kind === 'cv' && t.ats], ['free', 'CV graphiques', 'Design CVs', (t) => t.kind === 'cv' && !t.ats], ['photo', 'Avec photo', 'With photo', (t) => t.photo], ['letter', 'Lettres', 'Letters', (t) => t.kind === 'letter']];
let filter = 'all';
const DESK = [['dakar', 'bandeau'], ['colonne', 'l-classique'], ['niamey', 'bloc']];

function buildHome() {
  $('#desk').innerHTML = DESK.map((c) => `<div class="col">${c.map((id) => `<div class="thumb" data-t="${id}"></div>`).join('')}</div>`).join('');
  $('#grid').innerHTML = TEMPLATES.map((t) => `<li class="card" data-id="${t.id}"><button type="button" data-use="${t.id}"><span class="thumb" data-t="${t.id}" aria-hidden="true"></span><b>${esc(lang === 'en' ? t.name.replace('Lettre', 'Letter') : t.name)}${t.ats ? ' <span>ATS</span>' : ''}</b><small>${esc(t.tag[lang])}</small></button></li>`).join('');
  paintFilters();
  paintThumbs();
}
function paintFilters() {
  $('#filters').innerHTML = FILTERS.map(([id, fr, en, fn]) => `<button type="button" class="chip" data-filter="${id}" aria-pressed="${id === filter}">${L(fr, en)} (${TEMPLATES.filter(fn).length})</button>`).join('');
  const fn = FILTERS.find((f) => f[0] === filter)[3];
  $$('#grid .card').forEach((c) => { c.hidden = !fn(byId(c.dataset.id)); });
}
const paintThumbs = () => { const name = $('#hero-name').value.trim(); $$('#home .thumb').forEach((b) => putPage(b, example(byId(b.dataset.t), name))); };

function translateHome() {
  document.documentElement.lang = lang;
  for (const el of $$('[data-en]')) {
    el.dataset.fr ??= el.textContent;
    el.textContent = el.dataset[lang];
  }
  const b = $('[data-lang]');
  b.textContent = L('English', 'Français');
  b.lang = L('en', 'fr');
  b.setAttribute('aria-label', L('Switch to English', 'Passer en français'));
  document.title = L('CVFlow : créer un CV et une lettre de motivation, gratuit et sans compte', 'CVFlow: create a CV and cover letter, free with no account');
}

/* Éditeur */
const STEPS = () => [
  ['design', L('Modèle', 'Template')], ['contact', L('Contact', 'Contact')],
  ...(state.kind === 'cv' ? [['profile', L('Profil', 'Profile')], ['exp', L('Expérience', 'Experience')], ['edu', L('Formation', 'Education')], ['skills', L('Compétences', 'Skills')]] : [['letter', L('Lettre', 'Letter')]]),
  ...(state.kind === 'cv' ? [['score', L('Score', 'Score'), 1]] : []), ['get', L('Télécharger', 'Download'), 1],
];

function openEditor({ template, name, push = true } = {}) {
  if (template) { const t = byId(template); state.kind = t.kind; state.tpl[t.kind] = t.id; state.color = null; state.font = null; }
  if (name) { state.d.name = name; state.dirty = true; }
  state.step = 'contact';
  state.tab = 'form';
  if (push && location.hash !== '#editeur') history.pushState(null, '', '#editeur');
  $('#home').hidden = true;
  $('#editor').hidden = false;
  drawEditor();
  scrollTo(0, 0);
}
function closeEditor() {
  $('#editor').hidden = true;
  $('#home').hidden = false;
  if (state.d.name) $('#hero-name').value = state.d.name;
  paintThumbs();
}

function drawEditor() {
  const tabs = [['form', L('Remplir', 'Fill in')], ['view', L('Aperçu', 'Preview')], ['score', 'Score'], ['get', L('Télécharger', 'Download')]];
  $('#editor').innerHTML = `
    <header class="bar"><button type="button" class="logo" data-home aria-label="${L("Retour à l'accueil", 'Back to home')}">${$('.logo svg').outerHTML}<span class="keep">CVFlow</span></button>
      <div class="seg" role="group" aria-label="Document"><button type="button" data-kind="cv">CV</button><button type="button" data-kind="letter">${L('Lettre', 'Letter')}</button></div>
      <button type="button" class="link push keep" data-save>${L('Enregistrer mon travail', 'Save my work')}</button>
      <button type="button" class="btn" data-step="get">${L('Télécharger', 'Download')}</button></header>
    <nav class="steps" aria-label="${L('Étapes', 'Steps')}"></nav>
    <main class="panel" tabindex="-1"></main>
    <section class="view" aria-label="${L('Aperçu', 'Preview')}"><p class="note"></p><div class="sheets"></div></section>
    <nav class="tabs" aria-label="${L('Vues', 'Views')}">${tabs.map(([id, n]) => `<button type="button" data-tab="${id}">${ICON[id]}${n}</button>`).join('')}</nav>`;
  drawStep();
  render();
}

function drawNav() {
  $('#editor').dataset.tab = state.tab;
  $$('#editor [data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === state.kind));
  $('.steps').innerHTML = STEPS().map(([id, n, far]) => `<button type="button" data-step="${id}" class="${far ? 'far' : ''}"${id === state.step ? ' aria-current="step"' : ''}>${n}${id === 'score' ? '<span class="sc"></span>' : ''}</button>`).join('');
  $$('.tabs button').forEach((b) => b.toggleAttribute('aria-current', b.dataset.tab === state.tab));
  $('.tabs [data-tab=score]').hidden = state.kind === 'letter';
  $('.tabs').style.gridTemplateColumns = `repeat(${state.kind === 'letter' ? 3 : 4}, 1fr)`;
  const now = $('.steps [aria-current]');
  if (now && innerWidth <= 820) now.parentElement.scrollLeft = now.offsetLeft - 60;
}

const value = (path) => path.split('.').reduce((o, k) => o?.[k], state.d) ?? '';
const field = (path, label, o = {}) => `<label class="f"><span>${label}</span>${o.rows ? `<textarea data-path="${path}" rows="${o.rows}" placeholder="${esc(o.ph ?? '')}">${esc(value(path))}</textarea>` : `<input data-path="${path}" value="${esc(value(path))}" type="${o.type ?? 'text'}" autocomplete="${o.auto ?? 'off'}" ${o.mode ? `inputmode="${o.mode}"` : ''} placeholder="${esc(o.ph ?? '')}">`}</label>`;

const PANELS = {
  design() {
    const t = tpl();
    return `<h2>${L('Modèle', 'Template')}</h2><p class="hint">${L('Votre texte reste en place quand vous changez de modèle.', 'Your text stays in place when you switch templates.')}</p>
      <div class="opts">${TEMPLATES.filter((x) => x.kind === state.kind).map((x) => `<button type="button" data-tpl="${x.id}" aria-pressed="${x.id === t.id}"><span class="thumb" data-t="${x.id}" aria-hidden="true"></span>${esc(x.name.replace('Lettre', L('Lettre', 'Letter')))}${x.ats ? ', ATS' : ''}</button>`).join('')}</div>
      <h3>${L('Couleur', 'Colour')}</h3><div class="colors">${COLORS.map((c, i) => `<button type="button" data-color="${c}" style="background:${c}" aria-pressed="${look().color === c}" aria-label="${L('Couleur', 'Colour')} ${i + 1}"></button>`).join('')}</div>
      <div class="two"><label class="f"><span>${L('Police', 'Font')}</span><select data-look="font">${Object.entries(FONTS).map(([k, n]) => `<option value="${k}"${look().font === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="f"><span>${L('Taille du texte', 'Text size')}</span><select data-look="density">${[['auto', L('Ajustée à la page', 'Fit to page')], [0.94, L('Petite', 'Small')], [1, L('Normale', 'Normal')], [1.1, L('Grande', 'Large')]].map(([v, n]) => `<option value="${v}"${String(state.density) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
  },
  contact() {
    const d = state.d;
    return `<h2>${L('Vos coordonnées', 'Your contact details')}</h2>
      ${field('name', L('Nom complet', 'Full name'), { auto: 'name', ph: 'Amina Souley' })}
      ${field('title', L('Poste visé', 'Target job title'), { auto: 'organization-title', ph: L('Responsable logistique', 'Logistics Manager') })}
      <div class="two">${field('email', 'E-mail', { type: 'email', auto: 'email', ph: 'amina@example.com' })}${field('phone', L('Téléphone', 'Phone'), { type: 'tel', auto: 'tel', ph: '+227 90 00 00 00' })}</div>
      <div class="two">${field('city', L('Ville et pays', 'City and country'), { ph: 'Niamey, Niger' })}${field('link', L('Lien (facultatif)', 'Link (optional)'), { mode: 'url', ph: 'linkedin.com/in/…' })}</div>
      ${state.kind === 'cv' && tpl().photo ? `<div class="photo">${d.photoUrl ? `<img src="${esc(d.photoUrl)}" alt="">` : ''}<label class="btn alt">${d.photoUrl ? L('Changer la photo', 'Change photo') : L('Ajouter une photo', 'Add a photo')}<input type="file" accept="image/*" data-photo></label>${d.photoUrl ? `<button type="button" class="link" data-nophoto>${L('Retirer', 'Remove')}</button>` : ''}</div><p class="hint">${L('Sans photo, son emplacement disparaît du document.', 'Without a photo, its space disappears from the document.')}</p>` : ''}
      <details><summary>${L('Voir avec un exemple rempli', 'See a filled-in example')}</summary><p class="hint">${L("L'exemple remplace ce que vous avez saisi.", 'The example replaces what you have typed.')}</p><button type="button" class="btn alt" data-example>${L("Charger l'exemple", 'Load the example')}</button></details>`;
  },
  profile: () => `<h2>${L('Profil', 'Profile')}</h2><p class="hint">${L("Deux ou trois phrases : votre métier, votre expérience, ce que vous apportez à ce poste.", 'Two or three sentences: your job, your experience, what you bring to this role.')}</p>${field('summary', L('Votre profil', 'Your profile'), { rows: 7, ph: L("Six ans d'expérience dans…", 'Six years in…') })}${assistant('summary')}`,
  exp() {
    return `<h2>${L('Expérience', 'Experience')}</h2><p class="hint">${L('La plus récente en premier. Une mission par ligne, avec un chiffre réel quand vous en avez un.', 'Most recent first. One task per line, with a real figure when you have one.')}</p>${items('exp', L('Ajouter une expérience', 'Add a job'))}
      <h3>${L('Projets', 'Projects')}</h3><p class="hint">${L("Utile si vous avez peu d'expérience.", 'Useful if you have little work experience.')}</p>${items('projects', L('Ajouter un projet', 'Add a project'))}`;
  },
  edu: () => `<h2>${L('Formation', 'Education')}</h2><p class="hint">${L('Le diplôme le plus récent en premier.', 'Most recent degree first.')}</p>${items('edu', L('Ajouter une formation', 'Add education'))}`,
  skills() {
    const groups = SKILLS[lang];
    state.field = groups[state.field] ? state.field : Object.keys(groups)[0];
    const mine = list(state.d.skills).map(norm);
    return `<h2>${L('Compétences', 'Skills')}</h2>${field('skills', L('Compétences, séparées par des virgules', 'Skills, separated by commas'), { rows: 4, ph: 'Excel, SAP…' })}
      <label class="f"><span>${L('Idées par métier', 'Ideas by field')}</span><select data-field>${Object.keys(groups).map((g) => `<option${g === state.field ? ' selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
      <div class="words" style="margin-top:12px">${list(groups[state.field]).filter((s) => !mine.includes(norm(s))).map((s) => `<button type="button" class="chip" data-skill="${esc(s)}">${ICON.plus}${esc(s)}</button>`).join('')}</div>
      ${field('languages', L('Langues et niveau', 'Languages and level'), { ph: L('Français (courant), Anglais (intermédiaire)', 'French (fluent), English (intermediate)') })}
      ${field('certs', L('Certifications (facultatif)', 'Certifications (optional)'))}`;
  },
  letter: () => `<h2>${L('Votre lettre', 'Your letter')}</h2>
      ${field('letter.company', L('Entreprise', 'Company'))}${field('letter.recipient', L('Destinataire', 'Recipient'), { ph: L('Madame, Monsieur', 'Dear Hiring Manager') })}
      <div class="two">${field('letter.place', L('Fait à', 'Written in'))}${field('letter.date', 'Date')}</div>
      ${field('letter.subject', L('Objet', 'Subject'), { ph: L('Candidature au poste de…', 'Application for…') })}
      ${field('letter.body', L('Texte (une ligne vide sépare les paragraphes)', 'Text (an empty line separates paragraphs)'), { rows: 13 })}
      <p class="hint">${L('La formule de politesse et votre nom sont ajoutés automatiquement.', 'The closing line and your name are added automatically.')}</p>
      <button type="button" class="link" data-frame>${L("Partir d'une trame à compléter", 'Start from an outline to complete')}</button>${assistant('letter')}`,
  score() {
    return `<h2>${L('Score', 'Score')}</h2><div id="score-top"></div>
      <label class="f"><span>${L("Collez l'offre d'emploi", 'Paste the job ad')}</span><textarea data-ad rows="6" placeholder="${L('Missions, profil recherché, compétences…', 'Tasks, required profile, skills…')}">${esc(state.ad)}</textarea></label><div id="score-out"></div>`;
  },
  get() {
    const blanks = /\[[^\]]{2,}\]/.test(state.kind === 'cv' ? plain(state.d, lang) : Object.values(state.d.letter).join(' '));
    const missing = state.kind === 'cv' ? ![...entries(state.d.exp), ...entries(state.d.edu), ...entries(state.d.projects)].length || !state.d.name : !state.d.letter.body.trim() || !state.d.name;
    return `<h2>${L('Télécharger', 'Download')}</h2>
      ${missing ? `<p class="alert">${L("Votre document est encore incomplet. Les textes gris de l'aperçu sont des exemples : ils n'apparaîtront pas dans le fichier.", 'Your document is not complete yet. The grey text in the preview is sample text: it will not appear in the file.')}</p>` : ''}
      ${blanks ? `<p class="alert">${L('Il reste des passages entre crochets à remplacer.', 'Some text in square brackets still needs replacing.')}</p>` : ''}
      <div class="formats"><button type="button" data-get="pdf"><b>PDF</b><small>${L('La mise en page de votre modèle, avec un texte lisible par les logiciels', 'Your template layout, with text that software can read')}</small></button>
      <button type="button" data-get="docx"><b>Word (.docx)</b><small>${L('Une colonne, modifiable', 'One column, editable')}</small></button>
      <button type="button" data-get="txt"><b>${L('Texte', 'Text')} (.txt)</b><small>${L('À coller dans un formulaire en ligne', 'To paste into an online form')}</small></button></div>
      <h3>${L('Continuer plus tard', 'Continue later')}</h3><p class="hint">${L("CVFlow ne garde rien. Enregistrez votre fichier de travail et rouvrez-le quand vous voulez.", 'CVFlow keeps nothing. Save your work file and reopen it whenever you like.')}</p>
      <div class="next" style="margin-top:12px;justify-content:start;flex-wrap:wrap"><button type="button" class="btn alt" data-save>${L('Enregistrer mon travail', 'Save my work')}</button><button type="button" class="btn alt" data-resume>${L('Ouvrir un fichier', 'Open a file')}</button></div>
      <button type="button" class="link" data-reset style="margin-top:18px">${L('Tout effacer', 'Erase everything')}</button>`;
  },
};

function items(key, addLabel) {
  const arr = state.d[key];
  return `${arr.map((_, i) => `<div class="item">${key === 'edu'
    ? `${field(`edu.${i}.degree`, L('Diplôme', 'Degree'))}${field(`edu.${i}.school`, L('Établissement', 'School'))}${field(`edu.${i}.period`, L('Années', 'Years'), { ph: '2017 – 2020' })}`
    : `${field(`${key}.${i}.role`, key === 'exp' ? L('Poste', 'Job title') : L('Nom du projet', 'Project name'))}${field(`${key}.${i}.org`, key === 'exp' ? L('Entreprise', 'Company') : L('Cadre', 'Context'), { ph: key === 'exp' ? '' : L('Projet personnel, associatif…', 'Personal, volunteer…') })}<div class="two">${key === 'exp' ? field(`exp.${i}.place`, L('Ville', 'City')) : ''}${field(`${key}.${i}.period`, L('Période', 'Dates'), { ph: L('2023 – aujourd’hui', '2023 – present') })}</div>${field(`${key}.${i}.bullets`, L('Missions et résultats, un par ligne', 'Tasks and results, one per line'), { rows: 4 })}`}
    <div class="tools">${i ? `<button type="button" class="link" data-up="${key}.${i}">${L('Monter', 'Move up')}</button>` : ''}<button type="button" class="link" data-del="${key}.${i}">${L('Supprimer', 'Delete')}</button></div></div>`).join('')}
    <button type="button" class="btn alt" data-add="${key}" style="margin-top:14px">${addLabel}</button>`;
}

/* Assistant Gemini, facultatif : la clé reste en mémoire, le texte proposé est toujours à relire. */
let geminiKey = '';
const assistant = (target) => `<details><summary>${L("M'aider avec Gemini (facultatif)", 'Help me with Gemini (optional)')}</summary><p class="hint">${L("Il faut votre propre clé Google AI Studio. Vos expériences et l'offre sont envoyées à Google ; la clé disparaît quand vous fermez la page.", 'You need your own Google AI Studio key. Your experience and the job ad are sent to Google; the key disappears when you close the page.')}</p><label class="f"><span>${L('Clé API', 'API key')}</span><input type="password" data-key autocomplete="off" value="${esc(geminiKey)}"></label><button type="button" class="btn alt" data-ai="${target}" style="margin-top:12px">${L('Proposer un texte', 'Suggest a text')}</button></details>`;
async function askGemini(target, button) {
  if (!geminiKey) return toast(L('Collez d’abord votre clé API.', 'Paste your API key first.'));
  if (!entries(state.d.exp).length && !entries(state.d.edu).length) return toast(L("Remplissez d'abord une expérience ou une formation.", 'Fill in a job or your education first.'));
  if (String(target === 'summary' ? state.d.summary : state.d.letter.body).trim() && !confirm(L('Remplacer le texte actuel ?', 'Replace the current text?'))) return null;
  button.disabled = true;
  const cv = plain({ ...state.d, name: '', email: '', phone: '', link: '' }, lang);
  const ask = target === 'summary'
    ? 'Write the profile section of this CV: 2 or 3 sentences, 60 words at most.'
    : `Write the body of a cover letter: 3 or 4 short paragraphs, no greeting, no closing formula, no signature. Company: ${state.d.letter.company || 'unknown'}. Subject: ${state.d.letter.subject || state.d.title}.`;
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: `${ask}\nLanguage: ${lang === 'fr' ? 'French' : 'English'}. Plain text only. Use only facts present in the CV. Never invent a figure, employer, degree or skill.\n\nCV:\n${cv}\n\nJob ad:\n${state.ad || 'none'}` }] }] }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const text = (await res.json()).candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
    if (!text) throw new Error('vide');
    if (target === 'summary') state.d.summary = text; else state.d.letter.body = text;
    changed();
    drawStep();
    toast(L('Texte proposé. Relisez-le avant de l’envoyer.', 'Text suggested. Read it through before sending.'));
  } catch (e) {
    toast(['400', '401', '403'].includes(e.message) ? L('Gemini refuse cette clé. Vérifiez-la dans Google AI Studio.', 'Gemini rejects this key. Check it in Google AI Studio.') : L('Gemini ne répond pas. Réessayez dans un instant.', 'Gemini is not responding. Try again in a moment.'));
  } finally { button.disabled = false; }
  return null;
}

function drawStep() {
  const steps = STEPS();
  if (!steps.some((s) => s[0] === state.step)) state.step = state.kind === 'cv' ? 'exp' : 'letter';
  const i = steps.findIndex((s) => s[0] === state.step);
  drawNav();
  const next = steps[i + 1];
  $('.panel').innerHTML = PANELS[state.step]() + (next ? `<div class="next">${i ? `<button type="button" class="btn alt" data-step="${steps[i - 1][0]}">${L('Retour', 'Back')}</button>` : ''}<button type="button" class="btn" data-step="${next[0]}">${L('Suivant', 'Next')} : ${next[1].toLowerCase()}</button></div>` : '');
  $('.panel').scrollTop = 0;
  $$('.panel .thumb').forEach((b) => putPage(b, example(byId(b.dataset.t), state.d.name)));
  paintScore();
}
function go(step) {
  state.step = step;
  state.tab = step === 'score' || step === 'get' ? step : 'form';
  drawStep();
  if (innerWidth <= 820) scrollTo(0, 0);
}

function paintScore() {
  if (state.kind !== 'cv') return;
  const r = analyse(state.d, tpl(), lang, state.ad);
  const started = entries(state.d.exp).length || entries(state.d.edu).length || state.d.summary.trim();
  const sc = $('.steps .sc');
  if (sc) sc.textContent = started ? r.score : '';
  if (state.step !== 'score') return;
  $('#score-top').innerHTML = `<p class="total">${r.score}<span>/ 100</span></p><p class="hint">${state.ad.trim().length > 20
    ? L("Une indication calculée sur les points ci-dessous, pas une garantie : chaque employeur règle son logiciel à sa façon.", 'An indication based on the points below, not a guarantee: each employer sets up its software differently.')
    : L("Calculé sans offre. Collez l'annonce pour comparer aussi les mots-clés.", 'Calculated without a job ad. Paste the ad to compare keywords too.')}</p>`;
  const n = r.hits.length + r.misses.length;
  $('#score-out').innerHTML = `${n ? `<h3 class="grp">${L("Mots de l'offre", 'Words from the ad')} <span>${r.hits.length} / ${n}</span></h3>${words(r, true)}` : state.ad.trim().length > 20 ? `<p class="hint">${L("Aucun mot-clé reconnu. Collez le texte complet de l'offre.", 'No keyword recognised. Paste the full text of the ad.')}</p>` : ''}
    ${r.groups.map((g) => `<h3 class="grp">${g.name} <span>${g.items.filter((x) => x.ok).length} / ${g.items.length}</span></h3><ul class="checks">${g.items.map((x) => `<li>${x.ok ? `<span class="ok">${ICON.ok}${esc(x.text)}</span>` : `<button type="button" class="no" data-step="${x.step}">${esc(x.text)}</button>`}</li>`).join('')}</ul>`).join('')}
    <details><summary>${L('Voir le texte lu par un logiciel', 'See the text a system reads')}</summary><div class="raw">${esc(plain(state.d, lang))}</div></details>`;
}
const words = (r, canAdd) => `${r.hits.length ? `<div class="words">${r.hits.map((k) => `<span>${ICON.ok}${esc(k)}</span>`).join('')}</div>` : ''}${r.misses.length ? `<p class="hint">${canAdd ? L("Absents de votre CV. N'ajoutez que ce que vous maîtrisez vraiment.", 'Missing from your CV. Only add what you can really do.') : L('Absents de votre CV', 'Missing from your CV')}</p><div class="words miss">${r.misses.map((k) => (canAdd ? `<button type="button" data-skill="${esc(k)}">${ICON.plus}${esc(k)}</button>` : `<span>${esc(k)}</span>`)).join('')}</div>` : ''}`;

let timer;
const changed = () => { state.dirty = true; clearTimeout(timer); timer = setTimeout(() => { render(); paintScore(); }, 90); };

function render() {
  if ($('#editor').hidden) return;
  const t = tpl();
  const { data, ghosts } = withGhosts(state.d, sample(0, lang), state.kind);
  const pages = layout($('#measure'), data, t, look(t), ghosts);
  state.pages = pages.length;
  const sheets = $('.sheets');
  while (sheets.children.length > pages.length) sheets.lastElementChild.remove();
  while (sheets.children.length < pages.length) sheets.insertAdjacentHTML('beforeend', '<div class="thumb"></div>');
  pages.forEach((p, i) => putPage(sheets.children[i], p));
  $('.view .note').textContent = ghosts.size ? L("En gris : un exemple, remplacé dès que vous écrivez. Il n'est pas téléchargé.", 'In grey: sample text, replaced as you write. It is not downloaded.') : pages.length > 1 ? L(`${pages.length} pages. Pour un CV, une page suffit souvent.`, `${pages.length} pages. One page is often enough for a CV.`) : '';
}

async function download(format, button) {
  if (!state.d.name.trim()) { go('contact'); return toast(L('Ajoutez votre nom avant de télécharger.', 'Add your name before downloading.')); }
  const { d, kind } = state;
  const t = tpl();
  const name = fileName(d, kind, lang, format);
  button.disabled = true;
  try {
    if (format === 'txt') save(new Blob([`\ufeff${txt(d, kind, lang)}`], { type: 'text/plain;charset=utf-8' }), name);
    else if (format === 'docx') save(docx(d, t, kind, lang, look(t)), name);
    else {
      await Promise.all([400, 700].map((w) => document.fonts.load(`${w} 16px '${FONTS[look(t).font]}'`)));
      const pages = layout($('#measure'), d, t, look(t));
      const blob = await pdf(pages, d, kind, lang, look(t).font);
      if (!blob) {
        $('#print').replaceChildren(...pages);
        toast(L("Votre texte contient des caractères spéciaux : choisissez « Enregistrer en PDF » dans la fenêtre d'impression.", 'Your text has special characters: choose "Save as PDF" in the print window.'));
        setTimeout(() => print(), 300);
        return null;
      }
      save(blob, name);
    }
    toast(L(`${name} est téléchargé.`, `${name} downloaded.`));
  } catch (e) {
    console.error(e);
    toast(L('Le fichier n’a pas pu être créé. Vérifiez votre connexion, puis réessayez.', 'The file could not be created. Check your connection, then try again.'));
  } finally { button.disabled = false; $('#measure').replaceChildren(); }
  return null;
}

/* Fichier de travail */
function saveWork() {
  const { d, kind, tpl: templates, color, font, density, ad } = state;
  save(new Blob([JSON.stringify({ cvflow: 1, lang, d, kind, tpl: templates, color, font, density, ad })], { type: 'application/json' }), `CVFlow-${fileName(d, 'cv', lang, 'json').slice(3)}`);
  state.dirty = false;
  toast(L('Travail enregistré dans vos téléchargements.', 'Work saved to your downloads.'));
}
async function openWork(file) {
  try {
    if (file.size > 8e6) throw new Error('trop gros');
    const w = JSON.parse(await file.text());
    if (w.cvflow !== 1) throw new Error('autre fichier');
    // Seuls les champs connus sont repris, en texte : le fichier peut venir de n'importe où.
    const str = (v, max = 20000) => (typeof v === 'string' ? v.slice(0, max) : '');
    const d = empty();
    for (const k of ['name', 'title', 'email', 'phone', 'city', 'link', 'summary', 'skills', 'languages', 'certs']) d[k] = str(w.d?.[k]);
    for (const k of Object.keys(d.letter)) d.letter[k] = str(w.d?.letter?.[k]);
    for (const k of ['exp', 'projects', 'edu']) d[k] = (Array.isArray(w.d?.[k]) ? w.d[k] : []).slice(0, 40).map((e) => Object.fromEntries(Object.keys(BLANK[k]).map((f) => [f, str(e?.[f])])));
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(w.d?.photoUrl ?? '')) d.photoUrl = w.d.photoUrl;
    state.d = d;
    state.kind = w.kind === 'letter' ? 'letter' : 'cv';
    for (const k of ['cv', 'letter']) if (TEMPLATES.some((t) => t.id === w.tpl?.[k] && t.kind === k)) state.tpl[k] = w.tpl[k];
    state.color = COLORS.includes(w.color) ? w.color : null;
    state.font = Object.hasOwn(FONTS, w.font ?? '') ? w.font : null;
    state.density = [0.94, 1, 1.1].includes(w.density) ? w.density : 'auto';
    state.ad = str(w.ad);
    if (w.lang === 'fr' || w.lang === 'en') setLang(w.lang);
    openEditor();
    state.dirty = false;
  } catch { toast(L("Ce fichier n'est pas un travail CVFlow.", 'This is not a CVFlow work file.')); }
}

async function setPhoto(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(bmp, 0, 0, c.width, c.height);
    state.d.photoUrl = c.toDataURL('image/jpeg', 0.88);
    changed();
    drawStep();
  } catch { toast(L('Cette image ne peut pas être lue. Essayez un fichier JPG ou PNG.', 'This image cannot be read. Try a JPG or PNG file.')); }
}

const FRAME = {
  fr: (d) => `Votre annonce pour le poste de ${d.title || '[poste]'} a retenu mon attention parce que [ce qui vous attire dans cette entreprise].\n\nChez ${entries(d.exp)[0]?.org || '[entreprise ou école]'}, j'ai [une réalisation en lien avec le poste]. Cette expérience m'a appris à [une compétence demandée dans l'offre].\n\nDans votre équipe, je pourrais [ce que vous feriez dans les premiers mois].\n\nJe suis disponible à partir du [date] et serais heureux d'en parler avec vous.`,
  en: (d) => `Your posting for the ${d.title || '[job title]'} role caught my attention because [what draws you to this company].\n\nAt ${entries(d.exp)[0]?.org || '[company or school]'}, I [an achievement related to the job]. That experience taught me to [a skill the ad asks for].\n\nOn your team, I could [what you would do in the first months].\n\nI am available from [date] and would be glad to discuss it with you.`,
};

function setLang(next) {
  lang = next;
  history.replaceState(null, '', `${location.pathname}${lang === 'en' ? '?lang=en' : ''}${location.hash}`);
  translateHome();
  buildHome();
}

/* Actions */
document.addEventListener('click', (e) => {
  const b = e.target.closest('button, a');
  if (!b) return;
  const s = b.dataset;
  const { d } = state;
  if ('lang' in s) setLang(lang === 'fr' ? 'en' : 'fr');
  else if (s.use) openEditor({ template: s.use, name: $('#hero-name').value.trim() });
  else if (s.filter) { filter = s.filter; paintFilters(); $(`[data-filter=${filter}]`).focus({ preventScroll: true }); }
  else if ('home' in s) { if (history.state === null && location.hash === '#editeur') history.pushState(null, '', location.pathname + location.search); closeEditor(); scrollTo(0, 0); }
  else if (s.kind) { state.kind = s.kind; if (state.tab === 'score' && s.kind === 'letter') state.tab = 'form'; if (s.kind === 'letter' && ['exp', 'score'].includes(state.step)) state.step = 'letter'; drawStep(); render(); }
  else if (s.tab) { if (s.tab === 'score' || s.tab === 'get') go(s.tab); else { state.tab = s.tab; if (s.tab === 'form' && ['score', 'get'].includes(state.step)) { state.step = state.kind === 'cv' ? 'contact' : 'letter'; drawStep(); } else drawNav(); paintScore(); scrollTo(0, 0); } }
  else if (s.step) go(s.step);
  else if (s.tpl) { state.tpl[state.kind] = s.tpl; state.color = null; state.font = null; const y = $('.panel').scrollTop; drawStep(); $('.panel').scrollTop = y; render(); if (innerWidth <= 820) toast(L('Modèle appliqué. Voyez-le dans Aperçu.', 'Template applied. See it in Preview.')); }
  else if (s.color) { state.color = s.color; $$('[data-color]').forEach((x) => x.setAttribute('aria-pressed', x === b)); render(); }
  else if (s.add) { d[s.add].push({}); drawStep(); changed(); const all = $$(`[data-path^="${s.add}."]`); all.find((x) => x.dataset.path.startsWith(`${s.add}.${d[s.add].length - 1}.`))?.focus(); }
  else if (s.del) { const [k, i] = s.del.split('.'); if (entries([d[k][i]]).length && !confirm(L('Supprimer cette entrée ?', 'Delete this entry?'))) return; d[k].splice(i, 1); drawStep(); changed(); }
  else if (s.up) { const [k, i] = s.up.split('.'); d[k].splice(i - 1, 0, d[k].splice(i, 1)[0]); drawStep(); changed(); }
  else if (s.skill) { d.skills = [...list(d.skills), s.skill].join(', '); const y = $('.panel').scrollTop; const w = scrollY; drawStep(); $('.panel').scrollTop = y; scrollTo(0, w); changed(); }
  else if ('nophoto' in s) { d.photoUrl = ''; drawStep(); changed(); }
  else if ('example' in s) { if (state.dirty && !confirm(L('Remplacer votre saisie par l’exemple ?', 'Replace your text with the example?'))) return; const x = sample(0, lang); delete x.avatar; state.d = { ...empty(), ...x }; drawStep(); render(); paintScore(); }
  else if ('frame' in s) { if (d.letter.body.trim() && !confirm(L('Remplacer le texte actuel ?', 'Replace the current text?'))) return; d.letter.body = FRAME[lang](d); d.letter.subject ||= d.title ? L(`Candidature au poste de ${d.title}`, `Application for the ${d.title} position`) : ''; d.letter.date ||= new Date().toLocaleDateString(L('fr-FR', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' }); d.letter.place ||= d.city.split(',')[0]; drawStep(); changed(); }
  else if (s.ai) askGemini(s.ai, b);
  else if (s.get) download(s.get, b);
  else if ('save' in s) saveWork();
  else if ('resume' in s) { if (state.dirty && !confirm(L('Le travail en cours sera remplacé. Continuer ?', 'Your current work will be replaced. Continue?'))) return; $('#file').click(); }
  else if ('reset' in s) { if (!confirm(L('Effacer tout ce que vous avez saisi ?', 'Erase everything you have typed?'))) return; state.d = empty(); state.ad = ''; state.dirty = false; $('#hero-name').value = ''; go('contact'); render(); }
});

document.addEventListener('input', (e) => {
  const s = e.target.dataset;
  if (s.path) {
    const keys = s.path.split('.');
    const last = keys.pop();
    keys.reduce((o, k) => o[k], state.d)[last] = e.target.value;
    changed();
  } else if ('ad' in s) { state.ad = e.target.value; state.dirty = true; clearTimeout(timer); timer = setTimeout(paintScore, 250); }
  else if ('key' in s) geminiKey = e.target.value.trim();
  else if (e.target.id === 'hero-name') { clearTimeout(timer); timer = setTimeout(paintThumbs, 60); }
});
document.addEventListener('change', (e) => {
  const s = e.target.dataset;
  if (s.look) { state[s.look] = s.look === 'density' && e.target.value !== 'auto' ? Number(e.target.value) : e.target.value; render(); }
  else if ('field' in s) { state.field = e.target.value; drawStep(); }
  else if ('photo' in s && e.target.files[0]) setPhoto(e.target.files[0]);
  else if (e.target.id === 'file' && e.target.files[0]) { openWork(e.target.files[0]); e.target.value = ''; }
});
$('#start').addEventListener('submit', (e) => { e.preventDefault(); openEditor({ name: $('#hero-name').value.trim() }); });
$('#compare').addEventListener('submit', (e) => {
  e.preventDefault();
  const r = compare(e.target.cv.value, e.target.ad.value);
  const n = r.hits.length + r.misses.length;
  $('#compare-out').innerHTML = n ? `<p><strong>${L(`${r.hits.length} mots-clés de l'offre sur ${n} figurent dans votre CV.`, `${r.hits.length} of ${n} keywords from the ad are in your CV.`)}</strong></p>${words(r, false)}` : `<p>${L("Aucun mot-clé reconnu dans l'offre. Collez le texte complet.", 'No keyword recognised in the ad. Paste the full text.')}</p>`;
});
addEventListener('popstate', () => {
  if (location.hash === '#editeur') { if ($('#editor').hidden) openEditor({ push: false }); } else if (!$('#editor').hidden) closeEditor();
});
addEventListener('beforeunload', (e) => { if (state.dirty) e.preventDefault(); });

state.d.exp = [{ ...BLANK.exp }];
state.d.edu = [{ ...BLANK.edu }];
Promise.race([Promise.all(Object.values(FONTS).flatMap((f) => [400, 700].map((w) => document.fonts.load(`${w} 16px '${f}'`)))), new Promise((r) => { setTimeout(r, 2500); })]).catch(() => {}).then(() => {
  if (lang === 'en') translateHome();
  buildHome();
  if (location.hash === '#editeur') openEditor({ push: false });
});
