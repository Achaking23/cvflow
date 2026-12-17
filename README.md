# CVFlow

Générateur de CV et de lettres de motivation, en français et en anglais : https://cvflow.xyz

Site statique, sans compilation ni base de données. Les données saisies restent dans la mémoire du navigateur.

## Organisation

| Fichier | Rôle |
|---|---|
| `index.html` | Accueil et structure |
| `js/app.js` | Interface, galerie et éditeur |
| `js/templates.js`, `css/doc.css` | Les 20 modèles et la mise en page A4 |
| `js/ats.js` | Extraction des mots-clés et score |
| `js/export.js` | PDF, Word (.docx), texte |
| `js/samples.js` | Exemples fictifs en français et en anglais |
| `fonts/`, `vendor/` | Polices (licence OFL) et jsPDF (licence MIT), hébergés ici |
| `_headers` | Sécurité et cache (Cloudflare Pages) |

## Ajouter un modèle

Ajoutez une ligne dans `TEMPLATES` (`js/templates.js`), puis les règles `.t-identifiant` dans `css/doc.css`. `ats: true` est réservé aux modèles à une seule colonne.

## Essayer en local

```
python3 -m http.server 4400
```

Puis ouvrez http://localhost:4400.

## Publier

Le projet Cloudflare Pages `cvflow` a été créé par envoi direct : Cloudflare ne permet pas de le relier à GitHub après coup. Un push ici ne déploie donc rien par lui-même.

Deux façons de mettre le site en ligne :

1. **Tableau de bord** : Workers & Pages → `cvflow` → *Create deployment* → Production → déposer le dossier ou une archive .zip de ces fichiers.
2. **Ligne de commande** : `npx wrangler pages deploy . --project-name=cvflow` (demande `npx wrangler login` la première fois).

Pour que chaque push déploie tout seul, ajoutez les secrets `CLOUDFLARE_API_TOKEN` (permission *Cloudflare Pages : Edit*) et `CLOUDFLARE_ACCOUNT_ID` dans Settings → Secrets → Actions : le workflow `.github/workflows/deploy.yml` s'en charge ensuite.

## Domaine

`cvflow.xyz` et `www.cvflow.xyz` pointent vers le projet Pages. Une règle de redirection Cloudflare envoie `www` vers le domaine sans www en 301, pour que Google n'indexe qu'une seule adresse. Le sitemap est déclaré dans `robots.txt` et soumis dans la Search Console.

Ne mettez jamais de clé d'API dans ce dépôt. La clé Gemini, facultative, est saisie par chaque visiteur et n'est pas conservée.
