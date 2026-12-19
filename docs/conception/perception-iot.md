# Perception : capteurs simulés, puis réels

Communalis perçoit le terrain par des capteurs. Pendant la construction de la v1, les relevés viennent d'un **simulateur** ; ensuite, des **kits connectés de SCoPE**. Les deux empruntent exactement le même chemin, si bien que passer de la simulation au terrain ne change pas le moteur.

```mermaid
flowchart TB
  sim["<b>Simulateur Python</b><br/>kits simulés, scénarios"] --> mqtt["<b>Mosquitto</b><br/>MQTT, QoS 1, ACL"]
  kits["<b>Kits SCoPE</b><br/>LoRa"]:::ext -.-> gw["<b>Passerelle</b><br/>WoeLab"]:::ext
  gw -.-> mqtt
  mqtt --> ing["<b>Ingestion</b><br/>validation, déduplication"]
  ing --> rel[("<b>iot.releve</b>")]
  rel --> agg["<b>Agrégats horaires</b><br/>anomalies"]
  agg --> outils["<b>etat_capteurs</b><br/><b>alertes_capteurs</b>"]
  outils --> moteur["<b>Orchestrateur</b><br/>résumé horodaté"]
  classDef ext stroke-dasharray:5 4
```

## Ce que fait chaque brique

| Brique | Rôle | Choix | Pourquoi |
|---|---|---|---|
| Simulateur | Produit des relevés réalistes : remplissage progressif, vidages, bruit, pannes, batterie | Script Python (`paho-mqtt`), un processus par lot de capteurs | Contrôlable, rejouable, scénarios de test ; aucune dépendance au matériel |
| Courtier | Transporte les messages entre capteurs et Communalis | **Eclipse Mosquitto** | Léger, standard MQTT, tourne sur la machine du WoeLab |
| Ingestion | S'abonne, valide, déduplique, écrit en base | Service Python dans le conteneur `iot` | Même langage que le moteur |
| Stockage | Relevés et agrégats | Tables `iot.*` de PostgreSQL | Pas de base de séries temporelles à part tant que le volume reste modeste |
| Outils | Résument une fenêtre de temps pour le moteur | `etat_capteurs`, `alertes_capteurs` | Le modèle ne lit jamais un flux brut |

**Sur la proposition initiale** : Mosquitto ne simule pas de capteurs, il transporte leurs messages. La simulation est un programme qui publie sur Mosquitto. L'outil « zurrik » n'a pas été identifié : l'équipe précisera s'il s'agit d'un simulateur de cartes électroniques. Pour simuler le micrologiciel d'une carte ESP32 avant d'avoir le matériel, Wokwi est une option, mais il fonctionne en ligne.

## Les messages

**Sujet** : `hubcity/<solution>/<type>/<capteur>/<grandeur>`, par exemple `hubcity/scope/kit/scope-kit-0042/remplissage`.

**Contenu** (JSON) :

```json
{
  "valeur": 0.82,
  "unite": "ratio",
  "mesure_le": "2026-12-19T10:15:00Z",
  "batterie_v": 3.71,
  "simule": true,
  "firmware": "sim-1.0"
}
```

| Règle | Valeur |
|---|---|
| Qualité de service MQTT | QoS 1 (au moins une fois) ; l'ingestion déduplique sur (capteur, horodatage, grandeur) |
| Horodatage | Celui du capteur, en UTC ; refusé s'il est à plus de 10 min dans le futur |
| Champ `simule` | Obligatoire ; une réponse fondée sur des relevés simulés le dit |
| Accès au courtier | Un identifiant et un mot de passe par capteur ou par simulateur ; ACL : un capteur publie seulement sous son propre sujet ; l'ingestion lit tout |
| Réseau | Courtier écouté sur le réseau local du WoeLab seulement ; TLS (port 8883) dès qu'un capteur est hors du Lab |

## Le simulateur

Le modèle reprend ce que décrit l'inventaire de SCoPE : un kit de 10 à 12 kg se remplit en 2 à 3 semaines, la personne bipe quand il est plein, un livreur le vide.

```python
"""Simulateur de kits SCoPE : publie un relevé de remplissage par kit et par intervalle."""
import json, random, time
from datetime import datetime, timezone
import paho.mqtt.client as mqtt

INTERVALLE_S = 60                     # une minute réelle = une heure simulée (accéléré)
JOURS_POUR_REMPLIR = (14, 21)

class Kit:
    def __init__(self, ident: str):
        self.ident = ident
        self.niveau = random.uniform(0, 0.5)
        self.vitesse = 1 / (random.uniform(*JOURS_POUR_REMPLIR) * 24)   # par heure simulée
        self.batterie = random.uniform(3.6, 4.1)
        self.muet_jusqua = 0

    def pas(self, heure: int) -> dict | None:
        if heure < self.muet_jusqua:
            return None                                  # panne : le kit se tait
        if random.random() < 0.002:
            self.muet_jusqua = heure + random.randint(12, 48)
        self.niveau = min(1.0, self.niveau + self.vitesse * random.uniform(0.5, 1.5))
        if self.niveau >= 1.0 and random.random() < 0.05:
            self.niveau = 0.02                           # vidé par un livreur
        self.batterie -= 0.0005
        return {
            "valeur": round(self.niveau + random.gauss(0, 0.01), 3),
            "unite": "ratio",
            "mesure_le": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "batterie_v": round(self.batterie, 2),
            "simule": True,
            "firmware": "sim-1.0",
        }

def main(nb_kits: int = 20, hote: str = "mosquitto", port: int = 1883) -> None:
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="simulateur-scope")
    client.username_pw_set("simulateur-scope", open("/run/secrets/mqtt_simulateur").read().strip())
    client.connect(hote, port)
    client.loop_start()
    kits = [Kit(f"scope-kit-{i:04d}") for i in range(1, nb_kits + 1)]
    heure = 0
    while True:
        for kit in kits:
            releve = kit.pas(heure)
            if releve:
                client.publish(f"hubcity/scope/kit/{kit.ident}/remplissage", json.dumps(releve), qos=1)
        heure += 1
        time.sleep(INTERVALLE_S)

if __name__ == "__main__":
    main()
```

Le simulateur accepte des **scénarios** (`--scenario quartier-plein`, `--scenario panne-passerelle`) pour les démonstrations et les tests.

## Des relevés aux réponses

| Étape | Traitement |
|---|---|
| Validation | Schéma du message, capteur connu et actif, plage de valeurs (0 à 1,05 pour un remplissage) |
| Écriture | `iot.releve`, une ligne par mesure ; le message brut dans `brut` pendant 30 jours |
| Agrégation | Vue matérialisée horaire (minimum, maximum, dernière valeur, nombre de relevés), rafraîchie toutes les 15 min |
| Anomalies | Capteur muet depuis plus de 24 h ; saut de plus de 50 % en une heure ; batterie sous 3,4 V ; valeur hors plage |
| Outil `etat_capteurs(zone, seuil)` | Liste des kits au-dessus du seuil, dernier relevé, anomalies, part de relevés simulés |
| Outil `alertes_capteurs(zone, depuis)` | Anomalies non traitées, pour la personne qui décide (geste Prévenir) |

Ce que l'outil renvoie, et seulement cela, entre dans le contexte du modèle, avec une étiquette : « relevés SCoPE du 19/12, 10 h 15, dont 100 % simulés ». Une anomalie est **signalée**, jamais lissée.

## Du simulé au réel

1. **Simulation** (v1) : 20 kits simulés, scénarios de démonstration, outils et réponses testés.
2. **Mixte** : quelques kits réels de 2ᵉ génération publient par la passerelle radio du WoeLab sur le même courtier ; le champ `simule` les distingue.
3. **Réel** : les kits simulés sont désactivés (`iot.capteur.actif = false`), l'historique reste marqué.

À préciser avec SCoPE et le partenaire matériel : format exact des trames radio, fréquence des relevés, et la façon dont la passerelle les republie (MQTT direct ou API à lire par l'ingestion).
