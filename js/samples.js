// Personnages fictifs, utilisés pour l'aperçu des modèles et comme exemple dans l'éditeur.
const P = (fr, en) => ({ fr, en });

const amina = P({
  name: 'Amina Souley', title: 'Responsable logistique', email: 'amina.souley@example.com', phone: '+227 90 00 00 00', city: 'Niamey, Niger', link: 'linkedin.com/in/amina-souley',
  summary: "Six ans d'expérience dans l'approvisionnement et la gestion d'entrepôt. Je mets en place des procédures simples que les équipes suivent vraiment.",
  exp: [
    { role: 'Responsable logistique', org: 'Sahel Distribution', place: 'Niamey', period: '2023 – aujourd’hui', bullets: "Encadre une équipe de 8 magasiniers et chauffeurs\nOrganise un inventaire tournant chaque semaine sur 1 200 références\nNégocie les tarifs avec trois transporteurs régionaux" },
    { role: 'Gestionnaire de stock', org: 'Tillabéri Agro', place: 'Niamey', period: '2020 – 2023', bullets: "A remplacé les fiches papier par un suivi sur Excel\nA préparé les commandes fournisseurs et contrôlé les réceptions" },
  ],
  edu: [{ degree: 'Licence en transport et logistique', school: 'Université de Niamey', period: '2017 – 2020' }],
  projects: [], skills: 'Gestion des stocks, Approvisionnement, Excel, SAP, Douane, Planification des tournées', languages: 'Français (courant), Haoussa (langue maternelle), Anglais (intermédiaire)', certs: 'CACES chariot élévateur',
}, {
  name: 'Amina Souley', title: 'Logistics Manager', email: 'amina.souley@example.com', phone: '+227 90 00 00 00', city: 'Niamey, Niger', link: 'linkedin.com/in/amina-souley',
  summary: 'Six years in procurement and warehouse management. I set up simple procedures that teams actually follow.',
  exp: [
    { role: 'Logistics Manager', org: 'Sahel Distribution', place: 'Niamey', period: '2023 – present', bullets: 'Lead a team of 8 warehouse staff and drivers\nRun a weekly cycle count across 1,200 items\nNegotiate rates with three regional carriers' },
    { role: 'Inventory Officer', org: 'Tillabéri Agro', place: 'Niamey', period: '2020 – 2023', bullets: 'Replaced paper records with tracking in Excel\nPrepared supplier orders and checked deliveries' },
  ],
  edu: [{ degree: 'Bachelor in Transport and Logistics', school: 'University of Niamey', period: '2017 – 2020' }],
  projects: [], skills: 'Inventory management, Procurement, Excel, SAP, Customs, Route planning', languages: 'French (fluent), Hausa (native), English (intermediate)', certs: 'Forklift licence',
});

const youssef = P({
  name: 'Youssef El Idrissi', title: 'Data analyst', email: 'youssef.elidrissi@example.com', phone: '+212 600 000 000', city: 'Casablanca, Maroc', link: 'github.com/youssef-elidrissi',
  summary: 'Data analyst formé à la statistique. Je transforme des fichiers dispersés en tableaux de bord que les équipes métier consultent chaque matin.',
  exp: [
    { role: 'Data analyst', org: 'Atlas Assurances', place: 'Casablanca', period: '2024 – aujourd’hui', bullets: "Construit 14 tableaux de bord Power BI pour les équipes sinistres\nAutomatise l'extraction quotidienne des données en SQL et Python\nForme les responsables d'agence à la lecture des indicateurs" },
    { role: 'Stagiaire data', org: 'Medina Telecom', place: 'Rabat', period: '2023', bullets: "A nettoyé une base de 200 000 clients\nA présenté une analyse des départs de clients à la direction" },
  ],
  edu: [{ degree: 'Master en statistique et science des données', school: 'Université Mohammed V', period: '2021 – 2023' }, { degree: 'Licence en mathématiques appliquées', school: 'Université Hassan II', period: '2018 – 2021' }],
  projects: [{ role: 'Prévision de la demande en eau', org: 'Projet personnel', place: '', period: '2023', bullets: 'Modèle de séries temporelles en Python, code publié sur GitHub' }],
  skills: 'SQL, Python, Power BI, Excel, Statistiques, Git', languages: 'Arabe (langue maternelle), Français (courant), Anglais (courant)', certs: 'Microsoft PL-300',
}, {
  name: 'Youssef El Idrissi', title: 'Data Analyst', email: 'youssef.elidrissi@example.com', phone: '+212 600 000 000', city: 'Casablanca, Morocco', link: 'github.com/youssef-elidrissi',
  summary: 'Data analyst with a background in statistics. I turn scattered files into dashboards that business teams open every morning.',
  exp: [
    { role: 'Data Analyst', org: 'Atlas Assurances', place: 'Casablanca', period: '2024 – present', bullets: 'Built 14 Power BI dashboards for the claims teams\nAutomate daily data extraction with SQL and Python\nTrain branch managers to read their indicators' },
    { role: 'Data Intern', org: 'Medina Telecom', place: 'Rabat', period: '2023', bullets: 'Cleaned a database of 200,000 customers\nPresented a customer churn analysis to management' },
  ],
  edu: [{ degree: 'Master in Statistics and Data Science', school: 'Mohammed V University', period: '2021 – 2023' }, { degree: 'Bachelor in Applied Mathematics', school: 'Hassan II University', period: '2018 – 2021' }],
  projects: [{ role: 'Water demand forecasting', org: 'Personal project', place: '', period: '2023', bullets: 'Time series model in Python, code published on GitHub' }],
  skills: 'SQL, Python, Power BI, Excel, Statistics, Git', languages: 'Arabic (native), French (fluent), English (fluent)', certs: 'Microsoft PL-300',
});

const fatou = P({
  name: 'Fatou Diallo', title: 'Comptable principale', email: 'fatou.diallo@example.com', phone: '+221 77 000 00 00', city: 'Dakar, Sénégal', link: '',
  summary: "Comptable spécialisée dans les PME. Je tiens des comptes à jour, je prépare les clôtures et j'explique les chiffres aux dirigeants.",
  exp: [
    { role: 'Comptable principale', org: 'Cabinet Teranga', place: 'Dakar', period: '2021 – aujourd’hui', bullets: "Suit un portefeuille de 25 PME, de la saisie au bilan\nPrépare les déclarations fiscales et sociales mensuelles\nEncadre deux comptables juniors" },
    { role: 'Aide-comptable', org: 'Imprimerie du Port', place: 'Dakar', period: '2018 – 2021', bullets: 'A tenu la caisse et les rapprochements bancaires\nA relancé les factures clients impayées' },
  ],
  edu: [{ degree: 'DESCOGEF, premier cycle', school: 'ESP Dakar', period: '2016 – 2018' }, { degree: 'BTS Comptabilité et gestion', school: 'Lycée Delafosse', period: '2014 – 2016' }],
  projects: [], skills: 'SYSCOHADA, Sage 100, Excel, Fiscalité, Paie, Clôture mensuelle', languages: 'Français (courant), Wolof (langue maternelle), Anglais (notions)', certs: '',
}, {
  name: 'Fatou Diallo', title: 'Senior Accountant', email: 'fatou.diallo@example.com', phone: '+221 77 000 00 00', city: 'Dakar, Senegal', link: '',
  summary: 'Accountant for small and medium businesses. I keep the books current, prepare the close and explain the figures to owners.',
  exp: [
    { role: 'Senior Accountant', org: 'Cabinet Teranga', place: 'Dakar', period: '2021 – present', bullets: 'Manage 25 small business clients, from bookkeeping to balance sheet\nPrepare monthly tax and payroll filings\nSupervise two junior accountants' },
    { role: 'Accounting Assistant', org: 'Imprimerie du Port', place: 'Dakar', period: '2018 – 2021', bullets: 'Ran petty cash and bank reconciliations\nFollowed up on unpaid customer invoices' },
  ],
  edu: [{ degree: 'DESCOGEF, first cycle', school: 'ESP Dakar', period: '2016 – 2018' }, { degree: 'Diploma in Accounting', school: 'Lycée Delafosse', period: '2014 – 2016' }],
  projects: [], skills: 'SYSCOHADA, Sage 100, Excel, Tax, Payroll, Monthly close', languages: 'French (fluent), Wolof (native), English (basic)', certs: '',
});

const kofi = P({
  name: 'Kofi Mensah', title: 'Technicien de maintenance', email: 'kofi.mensah@example.com', phone: '+228 90 00 00 00', city: 'Lomé, Togo', link: '',
  summary: "Technicien électromécanicien. J'entretiens des lignes de production, je diagnostique les pannes et je forme les opérateurs aux premiers gestes.",
  exp: [
    { role: 'Technicien de maintenance', org: 'Brasserie du Golfe', place: 'Lomé', period: '2022 – aujourd’hui', bullets: "Assure l'entretien préventif de deux lignes d'embouteillage\nTient à jour le stock de pièces de rechange\nA rédigé 30 fiches de dépannage pour les opérateurs" },
    { role: 'Électricien industriel', org: 'Ateliers Kpalimé', place: 'Kpalimé', period: '2019 – 2022', bullets: 'A câblé et testé des armoires de commande\nA installé des moteurs et des variateurs de vitesse' },
  ],
  edu: [{ degree: 'BT Électrotechnique', school: 'Lycée technique de Lomé', period: '2016 – 2019' }],
  projects: [], skills: 'Électrotechnique, Automates Siemens, Hydraulique, Lecture de plans, Sécurité, GMAO', languages: 'Français (courant), Éwé (langue maternelle)', certs: 'Habilitation électrique B2V',
}, {
  name: 'Kofi Mensah', title: 'Maintenance Technician', email: 'kofi.mensah@example.com', phone: '+228 90 00 00 00', city: 'Lomé, Togo', link: '',
  summary: 'Electromechanical technician. I maintain production lines, diagnose faults and train operators in first-level care.',
  exp: [
    { role: 'Maintenance Technician', org: 'Brasserie du Golfe', place: 'Lomé', period: '2022 – present', bullets: 'Carry out preventive maintenance on two bottling lines\nKeep the spare parts inventory current\nWrote 30 troubleshooting sheets for operators' },
    { role: 'Industrial Electrician', org: 'Ateliers Kpalimé', place: 'Kpalimé', period: '2019 – 2022', bullets: 'Wired and tested control cabinets\nInstalled motors and variable speed drives' },
  ],
  edu: [{ degree: 'Technical Diploma in Electrical Engineering', school: 'Lomé Technical School', period: '2016 – 2019' }],
  projects: [], skills: 'Electrical engineering, Siemens PLCs, Hydraulics, Technical drawings, Safety, CMMS', languages: 'French (fluent), Ewe (native)', certs: 'Electrical safety B2V',
});

const letters = {
  fr: (d) => ({
    company: 'Entrepôts du Fleuve', recipient: 'Madame, Monsieur', place: d.city.split(',')[0], date: '4 janvier 2027', subject: `Candidature au poste de ${d.title.toLowerCase()}`,
    body: `Votre annonce décrit un poste que je connais bien : des équipes à coordonner, des délais à tenir et des outils à remettre en ordre. C'est mon quotidien chez ${d.exp[0].org}.\n\n${d.summary}\n\nChez vous, je commencerais par écouter les équipes et relever ce qui bloque. Mes premières propositions seraient simples et chiffrées, pour que vous puissiez juger du résultat.\n\nJe peux vous rencontrer dès la semaine prochaine, sur place ou en visioconférence.`,
  }),
  en: (d) => ({
    company: 'Riverside Warehouses', recipient: 'Dear Hiring Manager', place: d.city.split(',')[0], date: '4 January 2027', subject: `Application for the ${d.title} position`,
    body: `Your posting describes a job I know well: teams to coordinate, deadlines to meet and tools to put back in order. That is my daily work at ${d.exp[0].org}.\n\n${d.summary}\n\nI would start by listening to your teams and noting what slows them down. My first proposals would be simple and measurable, so you can judge the result.\n\nI can meet you as early as next week, on site or on a video call.`,
  }),
};

const PEOPLE = [amina, youssef, fatou, kofi];
export function sample(index, lang) {
  const d = structuredClone(PEOPLE[index % PEOPLE.length][lang]);
  return { ...d, avatar: true, letter: letters[lang](d) };
}
