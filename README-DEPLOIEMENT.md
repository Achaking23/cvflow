# CVFlow — Déploiement + nom de domaine

Application **100 % statique** (un seul `index.html` + fichiers SEO). Aucun serveur, aucune base de données.

---

## 1. Mettre votre domaine dans le site (SEO)

Aujourd’hui les URLs canoniques pointent vers `https://cvflow.xyz`.

Quand vous connaissez l’adresse définitive (ex. `https://cvflow.fr` ou `https://www.votredomaine.com`) :

```powershell
cd "C:\Users\pc\Downloads\CV FLOW"
.\set-domain.ps1 -Url "https://www.votredomaine.com"
```

Cela met à jour `index.html`, `robots.txt`, `sitemap.xml` et `llms.txt`. **Redéployez ensuite.**

---

## 2. Déployer (Cloudflare Pages — recommandé, gratuit)

### Première fois
1. Créez un compte sur [Cloudflare](https://dash.cloudflare.com/sign-up).
2. Installez Wrangler et connectez-vous :

```powershell
cd "C:\Users\pc\Downloads\CV FLOW"
npx wrangler login
npx wrangler pages deploy . --project-name=cvflow
```

3. Notez l’URL du type `https://cvflow.xyz`.

### Alternative sans terminal
- Dashboard Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Upload assets**
- Envoyez tout le dossier (sauf `.wrangler`).

### Alternative Netlify
- [app.netlify.com/drop](https://app.netlify.com/drop) : glissez le dossier.
- Ou `npx netlify deploy --prod --dir .`

---

## 3. Connecter votre nom de domaine

### Si le domaine est **déjà** chez Cloudflare
1. Pages → projet `cvflow` → **Custom domains** → **Set up a custom domain**
2. Entrez `votredomaine.com` et/ou `www.votredomaine.com`
3. Cloudflare crée automatiquement l’enregistrement DNS (CNAME vers `cvflow.pages.dev`)
4. HTTPS (Let’s Encrypt) est activé tout seul
5. Lancez `.\set-domain.ps1 -Url "https://votredomaine.com"` puis redéployez

### Si le domaine est ailleurs (Namecheap, OVH, GoDaddy, LWS, Hostinger…)

**Option A — garder le registrar, pointer vers Pages**

Chez votre registrar, créez :

| Type  | Nom | Valeur |
|-------|-----|--------|
| CNAME | `www` | `cvflow.pages.dev` |
| ALIAS / ANAME / CNAME flattening | `@` (racine) | `cvflow.pages.dev` |

Si le registrar **n’autorise pas** de CNAME sur `@`, utilisez uniquement `www`, puis redirigez la racine vers `www`.

Ensuite dans Cloudflare Pages : **Custom domains** → ajoutez `www.votredomaine.com`.

**Option B — transférer le DNS vers Cloudflare (le plus simple)**
1. Cloudflare → **Add a site** → votre domaine (plan Free)
2. Remplacez les nameservers chez le registrar par ceux indiqués par Cloudflare
3. Attendez la propagation (souvent 1 h, parfois 24 h)
4. Pages → Custom domains → `votredomaine.com`

### Vérifications
- `https://votredomaine.com` ouvre CVFlow
- Le cadenas HTTPS est vert
- [Google Search Console](https://search.google.com/search-console) → propriété URL → envoyer `sitemap.xml`

---

## 4. Publicités personnelles (sans Google Ads)

Dans `index.html`, bloc `SITE_CONFIG.personalAds` :
- `enabled: false` par défaut
- Passez à `true` et choisissez `activeCampaignIndex` (0, 1 ou 2)

---

## Fichiers du pack

| Fichier | Rôle |
|---------|------|
| `index.html` | Application complète |
| `favicon.svg` | Icône |
| `og-image.png` | Aperçu LinkedIn / WhatsApp / X |
| `robots.txt` / `sitemap.xml` / `llms.txt` | Indexation Google + IA |
| `_headers` / `_redirects` | Sécurité + routes Cloudflare |
| `wrangler.toml` | Config Pages |
| `set-domain.ps1` | Remplace l’URL canonique |
