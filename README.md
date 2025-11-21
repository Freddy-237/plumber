# Le Plombier — API Plomberie

Petit backend Node/Express pour une application de plomberie.

## Structure
- `src/` : code source (routes, controllers, config)
- `uploads/` : fichiers uploadés (photos, CNI)
- `package.json` : dépendances

## Setup local
1. Installer dépendances :

```powershell
npm install
```

2. Configurer la base MySQL (XAMPP) et créer la base :

```sql
CREATE DATABASE leplombierdb;
```

3. Ajouter un fichier `.env` si nécessaire pour variables (ex: `JWT_SECRET`)

4. Lancer le serveur :

```powershell
node src/server.js
```

API sera accessible localement :
- `http://localhost:3000`
- Émulateur Android : `http://10.0.2.2:3000`

## Git & GitHub — Commandes PowerShell
Suivez ces étapes **si votre dossier n'est pas encore un dépôt Git** :

```powershell
# 1) Initialiser le repo (si pas déjà fait)
git init

# 2) Vérifier les fichiers ignorés et l'état
git status

# 3) Ajouter tous les fichiers
git add .

# 4) Commit initial
git commit -m "Initial commit"
```

Créer un dépôt distant sur GitHub :
- Option A (site web) : créez un nouveau repo sur https://github.com/new, puis copiez l'URL HTTPS.
- Option B (CLI) : si vous avez installé `gh` :

```powershell
# crée le repo sur votre compte GitHub et définit 'origin'
gh repo create <votre-username>/le-plombier --public --source=. --remote=origin --push
```

Si vous utilisez l'interface web, ajoutez le remote et poussez :

```powershell
# Remplacez <URL> par l'URL HTTPS fournie par GitHub
git remote add origin <URL>
git branch -M main
git push -u origin main
```

Si GitHub demande des identifiants en HTTPS, utilisez un Personal Access Token (PAT) au lieu du mot de passe.

## Bonnes pratiques
- Ne commitez jamais `.env` ni `uploads/` contenant des données privées.
- Ajouter `JWT_SECRET` et autres secrets dans `.env` et configurez CI/CD secrets sur GitHub.

---
Si vous voulez, je peux :
- exécuter les commandes git pour vous (j'aurai besoin d'autorisation), ou
- créer automatiquement le repo sur GitHub si vous me fournissez un PAT ou si vous autorisez l'utilisation de `gh` installé localement.

Que souhaitez-vous que je fasse ensuite ?
