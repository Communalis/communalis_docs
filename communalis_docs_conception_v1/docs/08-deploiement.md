# 08 — Déploiement

Objectif : une installation **reproductible, hors ligne, redémarrable en cinq minutes** sur la machine cible du WoeLab, par quelqu'un qui n'a pas écrit le code.

## 1. Questions à poser avant tout (machine cible)

| Question | Pourquoi |
|---|---|
| OS, architecture (x86-64 ? ARM ?) | Choix des binaires et d'images |
| CPU (cœurs), **RAM**, stockage libre | Taille de modèle admissible |
| **GPU ?** | Latence du SLM |
| Internet : jamais / intermittent / permanent ? | Stratégie hors ligne |
| Alimentation : onduleur ? coupures ? | Démarrage automatique, sauvegardes |
| Qui administre la machine après le bootcamp ? | Documentation, droits |
| Accessible depuis le réseau local du Lab (téléphones, autres machines) ? | Exposition de l'API |

**Dimensionnement indicatif [Hypothèse]** (à confirmer par mesure) :

| Configuration | Ce qu'on peut faire |
|---|---|
| 4 Go RAM, CPU seul | API + retriever lexical + génération extractive |
| 8 Go RAM, CPU seul | + retriever dense (petit modèle d'embeddings) ; SLM ≤ 3 B quantifié, réponses en quelques secondes à dizaines de secondes |
| 16 Go RAM ou GPU modeste | + SLM plus confortable, reranking |

## 2. Modes de déploiement

| Mode | Usage | Commande |
|---|---|---|
| **Développement** | Chaque développeur | `make setup && make ingest && make serve` |
| **Machine cible (Docker)** | WoeLab | `docker compose up -d` (voir ci-dessous) |
| **Machine cible (sans Docker)** | Si Docker indisponible | environnement virtuel + service `systemd` |
| **Démonstration hors ligne** | Restitution du 22/12 | Kit hors ligne (section 5) |

### Docker (modèle de configuration)

```yaml
# docker-compose.yml (à adapter à la machine cible)
services:
  communalis:
    build: .
    ports: ["8000:8000"]
    env_file: .env
    volumes:
      - ./data:/app/data
    restart: unless-stopped
  ollama:            # optionnel : génération par SLM local
    image: ollama/ollama
    volumes: [ollama:/root/.ollama]
    restart: unless-stopped
volumes:
  ollama:
```

Un `Dockerfile` et ce compose sont à écrire **le 8–10 décembre**, une fois la machine cible connue, et testés **sur la cible le 15 décembre**.

## 3. Configuration

Tout passe par des variables d'environnement (`.env.example`) :

| Variable | Rôle | Défaut |
|---|---|---|
| `COMMUNALIS_RETRIEVER` | `lexical` ou `dense` | `lexical` |
| `COMMUNALIS_CASE_MODEL` | Modèle de sens pour les questions larges (ADR 0011), par exemple `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` | vide (mots seuls) |
| `COMMUNALIS_GENERATOR` | `extractive` ou `ollama` | `extractive` |
| `COMMUNALIS_LLM_MODEL` | Modèle installé sur la machine et servi par Ollama (les modèles `:cloud` sont refusés) | `gemma4:e4b` |
| `COMMUNALIS_MIN_SCORE` | Seuil de refus | `0.45` |
| `COMMUNALIS_LLM_MIN_SCORE` | Avec un modèle local : couverture minimale des extraits qui lui sont soumis (questions libres) ; le modèle juge s'ils répondent | `0.15` |
| `COMMUNALIS_SOLUTIONS` | Dossier des fiches de branchement | `data/solutions` |
| `COMMUNALIS_API_KEYS` | `solution:clé` séparés par des virgules | vide (accès libre en dev) |

**Installer le modèle de sens** (une seule fois, avec Internet ; 470 Mo, plus l'extra `[rag]`) :

```bash
pip install -e ".[rag]"
python -c "from sentence_transformers import SentenceTransformer as S; S('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2')"
```

Au démarrage, Communalis ne télécharge rien. Si le modèle n'est pas sur la machine, il compare les questions par mots et le signale dans la console.

**Production sur le réseau du Lab** : définir des clés d'API **fortes et uniques par solution**, ne jamais laisser les valeurs `change-me`.

## 4. Sécurité du déploiement

- Écouter sur le réseau local seulement ; **ne pas exposer l'API sur Internet** sans reverse proxy, TLS et limitation de débit.
- Clés d'API par solution, stockées hors du dépôt, rotation possible.
- Disque de la machine **chiffré** si des données internes y résident.
- Accès à `data/solutions/*/sources/` limité aux personnes désignées.
- Sauvegarde chiffrée si elle quitte la machine.
- Journaux **sans contenu des questions** (empreinte uniquement).

## 5. Kit hors ligne

À préparer avant le 15 décembre sur un disque externe :

- Dépôt cloné et version étiquetée (`git tag v0.1.0`).
- Dépendances Python (`pip download -r requirements.txt -d wheels/`) ou image Docker exportée (`docker save`).
- Modèles : poids du SLM et du modèle d'embeddings, déjà téléchargés.
- `data/` : manifeste, `processed/`, `index/`, `eval/`.
- Script de restauration : `make restore` (à écrire) → installe, valide, ingère, démarre, exécute le test de fumée.
- Documentation d'exploitation d'une page.

## 6. Procédure d'installation sur la machine cible (15 décembre)

1. Copier le kit sur la machine.
2. Installer les dépendances **sans Internet** depuis `wheels/`.
3. Copier `.env.example` en `.env` ; générer des clés d'API.
4. `make validate` → doit afficher `OK`.
5. `make ingest` → génère `processed/chunks.jsonl`.
6. `make serve` (ou `docker compose up -d`).
7. **Test de fumée** : `curl http://localhost:8000/health` puis une question connue ; vérifier source et refus.
8. Mesurer la latence à froid et à chaud ; consigner.
9. Redémarrer la machine : le service revient seul ?
10. Débrancher le réseau et rejouer les étapes 7 à 8.

## 7. Exploitation

| Sujet | Pratique |
|---|---|
| Sauvegarde | Quotidienne de `data/` (sauf `index/`, reconstructible) |
| Mise à jour du corpus | `make validate && make ingest`, puis redémarrage |
| Surveillance | `/health`, taux de refus, latence ; un tableau simple suffit |
| Retrait d'un document | Supprimer de `manifest.jsonl`, relancer `make ingest` |
| Incident | Procédure d'une page : redémarrer, restaurer le kit, contacter la personne de garde |
| Versions | `CHANGELOG.md` ; étiquette Git à chaque démonstration |

## 8. Plan B de démonstration

1. Version complète sur la machine cible.
2. Version identique sur un second portable.
3. Réponses pré-calculées des questions de démonstration (fichier JSON).
4. Courte vidéo enregistrée du parcours complet.

## 9. Après le bootcamp : de la démo au service

| Étape | Condition |
|---|---|
| Pilote au WoeLab, quelques utilisateurs | Politique de données validée |
| Instance par quartier (modèle « réplicable » de PLUS) | Procédure d'installation éprouvée |
| Hébergement mutualisé sous contrôle local | Étude Giron / Amini : **piste**, non acquise |
| Supervision et astreinte | Personne et budget identifiés |
