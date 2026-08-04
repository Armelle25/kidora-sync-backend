# Déployer KIDORA Sync Backend en ligne avec Render

## Objectif

Obtenir une adresse publique du type :

```text
https://kidora-sync-backend.onrender.com
```

Cette adresse remplacera l’adresse locale :

```text
http://192.168.1.42:3000
```

Ainsi, les familles pourront tester KIDORA depuis chez elles.

---

# Étape 1 — Créer un compte GitHub

Va sur :

```text
https://github.com
```

Crée un compte si tu n’en as pas.

---

# Étape 2 — Créer un dépôt GitHub

1. Clique sur **New repository**.
2. Nom du dépôt :

```text
kidora-sync-backend
```

3. Choisis **Private** ou **Public**.
4. Clique sur **Create repository**.

---

# Étape 3 — Envoyer les fichiers du backend

Dans le dépôt GitHub, envoie tous les fichiers de ce dossier :

```text
package.json
server.js
render.yaml
Dockerfile
.gitignore
README_DEPLOIEMENT_RENDER.md
README_TEST_URL.md
```

Méthode simple :

1. Ouvre ton dépôt GitHub.
2. Clique sur **Add file**.
3. Clique sur **Upload files**.
4. Glisse tous les fichiers.
5. Clique sur **Commit changes**.

---

# Étape 4 — Créer un compte Render

Va sur :

```text
https://render.com
```

Connecte-toi avec GitHub.

---

# Étape 5 — Créer le service web

Dans Render :

1. Clique sur **New +**.
2. Clique sur **Web Service**.
3. Connecte le dépôt GitHub :

```text
kidora-sync-backend
```

4. Configure :

```text
Name: kidora-sync-backend
Runtime: Node
Build Command: npm install
Start Command: npm start
```

5. Variable d’environnement :

```text
DB_PATH=/var/data/kidora-sync-db.json
NODE_VERSION=20
```

6. Si Render propose un disque persistant, ajoute :

```text
Name: kidora-sync-data
Mount path: /var/data
Size: 1 GB
```

7. Clique sur **Deploy Web Service**.

---

# Étape 6 — Récupérer l’URL

Après déploiement, Render donne une URL comme :

```text
https://kidora-sync-backend.onrender.com
```

Ouvre cette URL dans un navigateur.

Tu dois voir :

```json
{"ok":true,"name":"KIDORA Sync Backend"}
```

Tu peux aussi tester :

```text
https://kidora-sync-backend.onrender.com/health
```

---

# Étape 7 — Mettre cette URL dans KIDORA

Dans KIDORA Parent Android :

```text
URL backend = https://kidora-sync-backend.onrender.com
```

Dans KIDORA Enfant Android :

```text
URL backend = https://kidora-sync-backend.onrender.com
```

Ensuite :

1. Crée un code famille dans KIDORA Parent.
2. Entre le code dans KIDORA Enfant.
3. Envoie les applications depuis KIDORA Enfant.
4. Recharge la famille dans KIDORA Parent.

---

# Important

Si tu utilises un service gratuit, le serveur peut parfois dormir après une période sans activité. La première connexion peut être lente.

Pour une vraie version commerciale, il faudra un hébergement plus stable avec base de données sécurisée.
