# Document de suivi — OmniBackup (Mobile & Tablette)

**Dernière mise à jour :** 30 novembre 2026  
**Cible :** Smartphones et tablettes (iOS, iPadOS, Android) avec stockage externe USB-C partagé, Cloud, NAS et FTP/SFTP.

---

## 1. Socle déjà implémenté

- **Interface mobile épurée** : en-tête simplifié, barre de navigation inférieure à 4 onglets (*Accueil*, *Photos*, *Clé USB*, *Réglages*) et menu tiroir centralisant profils utilisateurs, appareils et paramètres des 4 destinations.
- **Isolation multi-utilisateurs & multi-appareils** : séparation stricte sur le même support USB-C (`/Utilisateurs/{utilisateur}/{appareil}/{AAAA-MM}/`).
- **Identification du support externe** : architecture hybride s'appuyant sur un manifeste discret (`/.omnibackup/vault.json` avec UUID unique) et une indexation locale différentielle.
- **Planification automatique** : exécution à intervalles réguliers avec prise en compte des contraintes mobiles (Wi-Fi uniquement, en charge secteur).
- **Détection USB-C** : simulation de connexion/déconnexion et synchronisation automatique des nouveaux clichés.

---

## 2. Points retenus à intégrer (Prochaine itération)

| Priorité | Fonctionnalité | Objectif & comportement attendu | Statut |
| :--- | :--- | :--- | :--- |
| **P1** | **Assistant d'association d'une nouvelle clé** | Lors du premier branchement d'un support inconnu (absence de `/.omnibackup/vault.json`), bloquer toute écriture automatique et demander à l'utilisateur s'il souhaite initialiser la clé (clé vierge) ou y rattacher ce smartphone/utilisateur (clé familiale existante). | Implémenté |
| **P1** | **Tri par source mobile** | Permettre d'inclure ou d'exclure des albums/sources système (*Pellicule*, *Captures d'écran*, *WhatsApp / Messageries*, *Téléchargements*) afin d'éviter de saturer la clé USB-C et le Cloud avec des images temporaires. | Implémenté |
| **P1** | **Mode Voyage / File d'attente Wi-Fi** | En déplacement sans Wi-Fi, sauvegarder immédiatement sur la clé USB-C et placer automatiquement les transferts Cloud / NAS / SFTP dans une file d'attente qui se déclenche dès le retour sur le réseau Wi-Fi domestique. | Implémenté |
| **P2** | **Reprise sur coupure** | Enregistrer la progression fichier par fichier (et par blocs pour les vidéos lourdes) afin de reprendre exactement au point d'arrêt en cas de débranchement accidentel de la clé USB-C ou de batterie faible. | Implémenté |

---

## 3. Points qui posent question (Analyse & pistes de décision)

### A. Protection par Face ID / Empreinte / Code PIN — *Quid de la consultation directe sur PC, TV, etc. ?*

Il existe une **incompatibilité naturelle** entre le chiffrement strict des fichiers sur la clé et la lecture directe « plug & play » sur une télévision ou un autre appareil sans logiciel dédié :

1. **Option 1 — Verrouillage au niveau de l'application mobile (Recommandé pour un usage TV / Famille)**
   - **Principe** : Le code PIN / Face ID protège uniquement l'accès aux onglets de l'application sur le smartphone (empêche un tiers qui emprunte le téléphone de consulter vos dossiers ou modifier vos réglages).
   - **Stockage USB** : Les photos restent enregistrées au format standard lisible (`.jpg`, `.heic`, `.mp4`).
   - **Avantage** : Lecture directe sur **TV, box internet, PC ou Mac** sans aucun outil.
   - **Limite** : Quiconque branche physiquement la clé USB-C sur un ordinateur peut parcourir les dossiers de tous les utilisateurs.

2. **Option 2 — Chiffrement réel des fichiers sur la clé USB-C**
   - **Principe** : Les photos sont chiffrées (ex. AES-256) avant d'être écrites sur la clé, avec une clé liée à l'utilisateur.
   - **Avantage** : Confidentialité totale même si la clé est perdue, volée ou branchée sur l'ordinateur d'un autre membre de la famille.
   - **Limite majeure** : **Impossible de lire les photos directement sur une TV.** Sur PC/Mac, il faut impérativement passer par un utilitaire de déchiffrement ou une interface dédiée.

3. **Compromis hybride envisageable (à trancher)**
   - Laisser les dossiers **en clair par défaut** pour la compatibilité TV/PC, avec un verrouillage applicatif par Face ID/PIN.
   - Proposer en option un **« Dossier Coffre privé »** chiffré uniquement pour certains albums sensibles (qui, eux, ne seront consultables que via l'application authentifiée).

---

### B. Bouton « Libérer de l'espace » — *Comment éviter que les miniatures ne deviennent des fichiers à synchroniser ?*

Si une miniature était enregistrée dans la pellicule publique du téléphone (`DCIM` / *Photos*), le moteur de sauvegarde (ainsi que Google Photos ou iCloud) la détecterait comme une **nouvelle photo basse définition** et tenterait de la sauvegarder ou d'écraser l'original.

**Architecture pour éviter ce piège :**

1. **Stockage hors de la pellicule système (Sandbox privé)**
   - Les miniatures générées (ex. format léger WebP/JPEG 300px) sont stockées exclusivement dans le **répertoire privé interne de l'application** (inaccessible à la galerie système du téléphone, donc invisible pour les scanners photo).
   - Sur la clé USB-C / NAS / Cloud, l'original reste intact.

2. **Marquage d'état dans l'index local**
   - Avant de supprimer le fichier original du smartphone, l'application vérifie que sa présence et son empreinte SHA-256 sont bien validées sur au moins **2 destinations** (ex. Clé USB-C + NAS/Cloud).
   - L'entrée correspondante dans la base locale passe à l'état `offloaded` (*déchargé localement*) tout en conservant le `checksum` d'origine et le chemin vers la miniature interne.

3. **Règle absolue du moteur de synchronisation**
   - Le moteur ne scanne **que les albums sources autorisés** de la pellicule système, ignore totalement son propre répertoire de cache interne, et sait qu'un élément en statut `offloaded` est déjà sauvegardé.
   - Bonus UX : un badge discret sur la miniature dans l'app indique que l'original est sur la clé/NAS (avec possibilité de le re-télécharger sur le téléphone en un clic si besoin).

---

## 4. À conserver pour plus tard (Backlog V2+)

- **Quotas par personne** : suivi de l'espace occupé par utilisateur sur la clé USB-C partagée et alertes avant saturation.
- **Formats mobiles natifs** : gestion couplée des *Live Photos* / *Motion Photos* (image + micro-vidéo) et choix conservation HEIC/RAW vs conversion JPEG universelle.
- **Rappel doux de sauvegarde** : notification périodique si un smartphone ou une tablette n'a pas été connecté à la clé USB-C depuis *N* jours.
- **Corbeille de rétention (30 jours)** : conservation temporaire des photos supprimées sur le smartphone dans un dossier de rétention avant effacement définitif des destinations.
