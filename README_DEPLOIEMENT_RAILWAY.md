# Déployer KIDORA Sync Backend avec Railway

## Étapes rapides

1. Va sur :

```text
https://railway.app
```

2. Connecte-toi avec GitHub.
3. Crée un nouveau projet.
4. Choisis **Deploy from GitHub repo**.
5. Sélectionne le dépôt :

```text
kidora-sync-backend
```

6. Railway détecte Node.js.
7. Ajoute une variable :

```text
DB_PATH=kidora-sync-db.json
```

8. Déploie.
9. Dans **Settings**, génère un domaine public.

Tu obtiendras une URL du type :

```text
https://kidora-sync-production.up.railway.app
```

Utilise cette URL dans KIDORA Parent et KIDORA Enfant.

## Note

Pour une vraie bêta fiable, vérifie que les données ne disparaissent pas après redéploiement. Pour une version professionnelle, il faudra une vraie base de données.
