# Tester l’URL KIDORA Sync Backend

Quand le backend est en ligne, l’URL doit ressembler à :

```text
https://kidora-sync-backend.onrender.com
```

## Test 1

Ouvre dans Chrome :

```text
https://TON-URL
```

Résultat attendu :

```json
{"ok":true,"name":"KIDORA Sync Backend"}
```

## Test 2

Ouvre :

```text
https://TON-URL/health
```

Résultat attendu :

```json
{"ok":true,"status":"healthy"}
```

## Test dans les applications

Dans KIDORA Parent et KIDORA Enfant, mets exactement :

```text
https://TON-URL
```

Sans slash à la fin.

Correct :

```text
https://kidora-sync-backend.onrender.com
```

À éviter :

```text
https://kidora-sync-backend.onrender.com/
```
