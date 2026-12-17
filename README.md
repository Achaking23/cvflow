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

## Publier sur Cloudflare Pages

Depuis ce dossier :

```
npx wrangler pages deploy . --project-name=cvflow
```

Ne mettez jamais de clé d'API dans ce dépôt. La clé Gemini, facultative, est saisie par chaque visiteur et n'est pas conservée.
