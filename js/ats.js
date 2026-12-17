// Comparaison d'un CV avec une offre. Tout se calcule dans le navigateur.
import { entries, lines, list, headings } from './templates.js';

export const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9+#./&\s-]/g, ' ').replace(/[./-](?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();

// Termes reconnus dans les offres. Les variantes d'une même ligne sont équivalentes.
const TERMS = `Python|SQL|Excel|Microsoft Excel|Power BI|PowerBI|Tableau Software|VBA|R Studio|Pandas|Scikit-learn|TensorFlow|PyTorch|Machine learning|Apprentissage automatique|Deep learning|Intelligence artificielle|Artificial intelligence|Statistiques|Statistics|Analyse de données|Data analysis|Data visualization|Visualisation de données|ETL|Big data|Spark|Airflow|MongoDB|PostgreSQL|MySQL|Oracle
JavaScript|TypeScript|React|Vue.js|Angular|Node.js|HTML|CSS|PHP|Laravel|Symfony|WordPress|Java|Spring|C++|C#|.NET|Go|Flutter|Kotlin|Swift|Git|GitHub|GitLab|Docker|Kubernetes|Linux|AWS|Azure|Google Cloud|API|REST|CI/CD|DevOps|Tests unitaires|Unit testing|Cybersécurité|Cybersecurity|Figma|Photoshop|Illustrator|Canva|UX|UI
Lean|Lean Manufacturing|Six Sigma|5S|8D|Kaizen|AMDEC|FMEA|SIPOC|Pareto|TPM|TRS|OEE|GMAO|CMMS|GPAO|MRP|ERP|SAP|Sage|Odoo|Dynamics|AutoCAD|SolidWorks|CATIA|Automatisme|Automates|PLC|Électrotechnique|Hydraulique|Pneumatique|Maintenance préventive|Preventive maintenance|Amélioration continue|Continuous improvement|Contrôle qualité|Quality control|ISO 9001|ISO 14001|HACCP|HSE|QHSE|Sécurité au travail
Supply chain|Logistique|Logistics|Approvisionnement|Procurement|Achats|Purchasing|Gestion des stocks|Inventory management|Entrepôt|Warehouse|WMS|TMS|Transport|Douane|Customs|Incoterms|Planification|Planning|Ordonnancement|Prévision de la demande|Demand forecasting
Comptabilité|Accounting|SYSCOHADA|IFRS|Fiscalité|Audit|Contrôle de gestion|Trésorerie|Treasury|Budget|Paie|Payroll|Facturation|Invoicing|Rapprochement bancaire|Analyse financière|Financial analysis|Reporting|KPI|Tableaux de bord|Dashboards
Marketing digital|Digital marketing|SEO|SEA|Google Ads|Google Analytics|Meta Ads|Réseaux sociaux|Social media|Community management|Rédaction|Copywriting|E-mailing|CRM|Salesforce|HubSpot|Prospection|Négociation|Negotiation|Vente|Sales|Relation client|Customer service|Service client|E-commerce|Merchandising
Gestion de projet|Project management|Agile|Scrum|Kanban|Jira|MS Project|PMP|Prince2|Management d'équipe|Team management|Encadrement|Leadership|Communication|Travail en équipe|Teamwork|Autonomie|Rigueur|Organisation|Formation|Training|Recrutement|Recruitment|Ressources humaines|Human resources
Français|French|Anglais|English|Arabe|Arabic|Espagnol|Spanish|Haoussa|Permis B|Permis de conduire|Driving licence|Télétravail|Pack Office|Microsoft Office|Word|PowerPoint
BTP|Génie civil|Civil engineering|Topographie|Conduite de travaux|Métré|Photovoltaïque|Énergie solaire|Solar energy|Soins infirmiers|Nursing|Pharmacie|Laboratoire|Pédagogie|Enseignement|Teaching|Suivi et évaluation|Monitoring and evaluation|Collecte de données|Data collection|KoboToolbox|SPSS|Stata`.split(/[|\n]/);

const SAME = [['gestion de projet', 'project management'], ['anglais', 'english'], ['francais', 'french'], ['arabe', 'arabic'], ['power bi', 'powerbi'], ['excel', 'microsoft excel'], ['pack office', 'microsoft office'], ['gmao', 'cmms'], ['amdec', 'fmea'], ['trs', 'oee'], ['logistique', 'logistics'], ['comptabilite', 'accounting'], ['vente', 'sales'], ['entrepot', 'warehouse'], ['lean', 'lean manufacturing'], ['tableaux de bord', 'dashboards', 'tableau de bord']];
// Formes courtes qui sont aussi des mots courants : la casse exacte est exigée dans l'offre.
const CASED = new Set(['Go', 'Word', 'Swift', 'Spring', 'Lean', 'Tableau Software', 'UI', 'UX', 'REST', 'Spark', 'Oracle', 'Sage', 'SEA', 'Formation', 'Vente', 'Transport', 'Organisation', 'Communication', 'Planning', 'Training', 'Sales', 'Budget']);
const NOT_ACRONYMS = new Set('CDI CDD CV RH PME PMI SARL SA SAS ONG NGO CEO CTO DRH BAC BTS DUT TTC HT EUR USD FCFA XOF MAD KM THE AND FOR YOU ALL JOB PDF FAQ VOS NOS LES DES UNE SUR AVEC POUR DANS OFFRE POSTE PROFIL MISSIONS ENTREPRISE LIEU DATE CONTRAT SALAIRE URGENT STAGE EMPLOI'.split(' '));
const SOFT = new Set('a au aux avec ce ces cette dans de des du elle en et est etre il ils je la le les leur lui ma mais me mes mon ne nos notre nous on ou par pas pour qu que qui sa se ses son sont sur te tes ton tu un une vos votre vous y afin ainsi alors apres aupres autre autres avant avoir bien chez comme dont entre fait faire jour moins niveau non plus sans selon si sous tout toute tous toutes tres vers the a an and are as at be by for from has have in is it its of on or our that this to we will with you your who can all more must their they able about also any both each other such than then these those within across work working job role team teams company experience years year poste profil mission missions candidat candidate entreprise societe recherche recherchons annee annees experience competences competence connaissance connaissances maitrise bonne bon bonnes travail equipe equipes assurer participer realiser mettre place contrat offre emploi skills strong good knowledge looking join required requirements responsibilities minimum salaire lieu type ideal capacite sens esprit diplome formation bac licence master'.split(' '));

const has = (hay, needle) => {
  const n = norm(needle);
  if (!n) return false;
  const body = n.split(' ').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(?<=[a-z]{3})s$/, '') + (/[a-z]{4}$/.test(w) ? 's?' : '')).join('[ -]');
  return new RegExp(`(^|[^a-z0-9+#])${body}(?![a-z0-9+#])`).test(hay);
};
const alternatives = (term) => SAME.find((g) => g.includes(norm(term))) ?? [term];
export const matches = (haystack, term) => alternatives(term).some((x) => has(norm(haystack), x));

export function keywords(ad) {
  const text = norm(ad);
  if (text.length < 20) return [];
  const found = new Map();
  const add = (label) => {
    const key = alternatives(label).map(norm).sort()[0];
    if (!found.has(key)) found.set(key, label);
  };
  for (const term of TERMS) {
    const ok = CASED.has(term) ? new RegExp(`(^|[^\\p{L}])${term}(?![\\p{L}])`, 'u').test(ad) : has(text, term);
    if (ok) add(term);
  }
  for (const m of ad.matchAll(/(?<![\p{L}\d])[A-Z][A-Z0-9]{1,6}(?![\p{L}\d])/gu)) if (!NOT_ACRONYMS.has(m[0]) && ![...found.values()].some((f) => f.split(/[ /]/).includes(m[0]))) add(m[0]);
  const count = new Map();
  for (const w of text.split(/[\s/]+/)) if (w.length > 5 && !SOFT.has(w) && !SOFT.has(w.replace(/s$/, '')) && !/\d/.test(w)) count.set(w.replace(/s$/, ''), (count.get(w.replace(/s$/, '')) ?? 0) + 1);
  const original = new Map((ad.match(/[\p{L}-]{6,}/gu) ?? []).map((w) => [norm(w).replace(/s$/, ''), w.toLowerCase()]));
  for (const [w, n] of [...count].sort((a, b) => b[1] - a[1]).slice(0, 8)) if (n > 1 && ![...found.values()].some((f) => norm(f).includes(w))) add(original.get(w) ?? w);
  // « Lean » est inutile quand « Lean Six Sigma » est déjà là, sauf s'il a été cité seul.
  return [...found.values()].filter((k, _, all) => !all.some((o) => o !== k && norm(o).startsWith(`${norm(k)} `))).slice(0, 26);
}

/** Texte du CV dans l'ordre où un logiciel le lit. */
export function plain(d, lang) {
  const H = headings(lang);
  const out = [d.name, d.title, [d.email, d.phone, d.city, d.link].filter(Boolean).join(' | ')];
  const part = (key, body) => body.length && out.push('', H[key].toUpperCase(), ...body);
  const block = (e) => [[e.role ?? e.degree, e.period].filter(Boolean).join(' | '), [e.org ?? e.school, e.place].filter(Boolean).join(', '), ...lines(e.bullets).map((l) => `- ${l}`)].filter(Boolean);
  part('summary', d.summary?.trim() ? [d.summary.trim()] : []);
  for (const k of ['exp', 'projects', 'edu']) part(k, entries(d[k]).flatMap((e, i) => (i ? ['', ...block(e)] : block(e))));
  for (const k of ['skills', 'certs', 'languages']) part(k, list(d[k]).length ? [list(d[k]).join(', ')] : []);
  return out.filter((x) => x !== undefined && x !== null).join('\n').replace(/^\n+/, '').replace(/\n{3,}/g, '\n\n');
}

/** Contrôles visibles un par un : le total n'est que leur somme pondérée. */
export function analyse(d, t, lang, ad) {
  const L = (fr, en) => (lang === 'fr' ? fr : en);
  const exp = entries(d.exp);
  const bullets = [...exp, ...entries(d.projects)].flatMap((e) => lines(e.bullets));
  const everything = JSON.stringify({ ...d, letter: 0, photoUrl: 0 });
  const words = (d.summary ?? '').trim().split(/\s+/).filter(Boolean).length;
  const check = (ok, good, bad, step) => ({ ok: Boolean(ok), text: ok ? good : bad, step });
  const groups = [
    { name: L('Coordonnées', 'Contact details'), weight: 15, items: [
      check(d.name?.trim(), L('Nom présent', 'Name present'), L('Ajoutez votre nom', 'Add your name'), 'contact'),
      check(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email?.trim() ?? ''), L('Adresse e-mail valide', 'Valid email address'), L('Ajoutez une adresse e-mail valide', 'Add a valid email address'), 'contact'),
      check((d.phone ?? '').replace(/\D/g, '').length >= 8, L('Numéro de téléphone présent', 'Phone number present'), L('Ajoutez un numéro de téléphone avec son indicatif', 'Add a phone number with its country code'), 'contact'),
      check(d.city?.trim(), L('Ville indiquée', 'City present'), L('Indiquez votre ville', 'Add your city'), 'contact'),
    ] },
    { name: L('Rubriques', 'Sections'), weight: 20, items: [
      check(d.title?.trim(), L('Intitulé de poste présent', 'Job title present'), L("Reprenez l'intitulé du poste visé sous votre nom", 'Put the target job title under your name'), 'contact'),
      check(words >= 15 && words <= 80, L('Profil de bonne longueur', 'Profile is a good length'), words > 80 ? L(`Raccourcissez le profil : ${words} mots, visez 80 au plus`, `Shorten the profile: ${words} words, aim for 80 at most`) : L('Rédigez un profil de 15 à 80 mots', 'Write a profile of 15 to 80 words'), 'profile'),
      check(exp.length || entries(d.projects).length, L('Expérience ou projets présents', 'Experience or projects present'), L('Ajoutez une expérience, un stage ou un projet', 'Add a job, an internship or a project'), 'exp'),
      check(entries(d.edu).length, L('Formation présente', 'Education present'), L('Ajoutez votre formation', 'Add your education'), 'edu'),
      check(list(d.skills).length >= 5, L('Au moins 5 compétences', 'At least 5 skills'), L('Listez au moins 5 compétences', 'List at least 5 skills'), 'skills'),
    ] },
    { name: L('Contenu', 'Content'), weight: 20, items: [
      check(exp.length && exp.every((e) => /\d{4}/.test(e.period)), L('Chaque expérience est datée', 'Every job has dates'), L("Datez chaque expérience avec l'année", 'Give each job a year'), 'exp'),
      check(bullets.length >= 3, L('Missions détaillées', 'Tasks are detailed'), L('Décrivez vos missions en 3 lignes au moins', 'Describe your tasks in at least 3 lines'), 'exp'),
      check(bullets.some((b) => /\d/.test(b)), L('Au moins un résultat chiffré', 'At least one figure'), L('Ajoutez un chiffre réel : volume, délai, taille d’équipe', 'Add a real figure: volume, deadline, team size'), 'exp'),
      check(!/\[[^\]"]{2,}\]/.test(everything.replace(/\[\{|\[\]/g, '')), L('Aucun texte à compléter', 'No blanks left'), L('Remplacez les passages entre crochets', 'Replace the text in square brackets'), 'exp'),
    ] },
    { name: L('Lecture du modèle', 'Template readability'), weight: 10, items: [
      check(t.layout === 'one', L('Une seule colonne, lecture sans ambiguïté', 'Single column, unambiguous reading order'), L('Deux colonnes : certains logiciels les lisent mal. Prenez un modèle ATS pour un dépôt en ligne', 'Two columns: some systems misread them. Use an ATS template for online applications'), 'design'),
      check(!(d.photoUrl && t.photo), L('Pas de photo dans le document', 'No photo in the document'), L('La photo est ignorée par les logiciels, et déconseillée dans certains pays', 'Software ignores the photo, and some countries advise against it'), 'contact'),
    ] },
  ];
  const result = { groups, hits: [], misses: [] };
  const text = plain(d, lang);
  const keys = keywords(ad ?? '');
  for (const k of keys) (matches(text, k) ? result.hits : result.misses).push(k);
  let points = 0;
  let total = 0;
  for (const g of groups) {
    g.score = g.items.filter((i) => i.ok).length / g.items.length;
    points += g.score * g.weight;
    total += g.weight;
  }
  if (keys.length) {
    result.match = result.hits.length / keys.length;
    points += result.match * 35;
    total += 35;
  }
  result.score = Math.round((points / total) * 100);
  return result;
}

export const compare = (cv, ad) => {
  const keys = keywords(ad);
  return { hits: keys.filter((k) => matches(cv, k)), misses: keys.filter((k) => !matches(cv, k)) };
};

export const SKILLS = {
  fr: {
    'Industrie et maintenance': 'Lean Manufacturing, 5S, AMDEC, GMAO, Maintenance préventive, Contrôle qualité, AutoCAD, Sécurité au travail, Lecture de plans',
    'Logistique et achats': 'Gestion des stocks, Approvisionnement, SAP, Incoterms, Douane, Planification, Inventaire, Négociation, Excel',
    'Données et IA': 'SQL, Python, Power BI, Excel, Statistiques, Machine learning, Pandas, Git, Visualisation de données',
    'Développement web': 'JavaScript, TypeScript, React, Node.js, HTML, CSS, SQL, Git, API REST, Docker',
    'Comptabilité et finance': 'SYSCOHADA, Sage, Excel, Fiscalité, Paie, Trésorerie, Contrôle de gestion, Rapprochement bancaire, Audit',
    'Commerce et marketing': 'Prospection, Négociation, Relation client, CRM, Réseaux sociaux, SEO, Rédaction, Canva, Google Analytics',
    'Administration et projets': 'Gestion de projet, Pack Office, Rédaction de rapports, Suivi et évaluation, Organisation, Budget, Archivage',
  },
  en: {
    'Industry and maintenance': 'Lean Manufacturing, 5S, FMEA, CMMS, Preventive maintenance, Quality control, AutoCAD, Workplace safety, Technical drawings',
    'Logistics and purchasing': 'Inventory management, Procurement, SAP, Incoterms, Customs, Planning, Cycle counting, Negotiation, Excel',
    'Data and AI': 'SQL, Python, Power BI, Excel, Statistics, Machine learning, Pandas, Git, Data visualization',
    'Web development': 'JavaScript, TypeScript, React, Node.js, HTML, CSS, SQL, Git, REST API, Docker',
    'Accounting and finance': 'IFRS, Sage, Excel, Tax, Payroll, Treasury, Management control, Bank reconciliation, Audit',
    'Sales and marketing': 'Prospecting, Negotiation, Customer service, CRM, Social media, SEO, Copywriting, Canva, Google Analytics',
    'Administration and projects': 'Project management, Microsoft Office, Report writing, Monitoring and evaluation, Budget, Filing',
  },
};
