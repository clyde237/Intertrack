# 📋 CAHIER DES CHARGES — InternTrack
### Application de Gestion des Stagiaires
**Stack :** SvelteKit + Supabase | **Version :** 1.0 | **Année :** 2025

---

## Table des matières

1. [Contexte et Problématique](#1-contexte-et-problématique)
2. [Objectifs du Projet](#2-objectifs-du-projet)
3. [Périmètre Fonctionnel](#3-périmètre-fonctionnel)
4. [Acteurs et Rôles](#4-acteurs-et-rôles)
5. [Spécifications Fonctionnelles](#5-spécifications-fonctionnelles)
6. [Modèle de Données](#6-modèle-de-données)
7. [Interfaces Utilisateur](#7-interfaces-utilisateur)
8. [Spécifications Techniques](#8-spécifications-techniques)
9. [Sécurité & Permissions](#9-sécurité--permissions)
10. [Génération des Attestations](#10-génération-des-attestations)
11. [Contraintes & Exigences Non-Fonctionnelles](#11-contraintes--exigences-non-fonctionnelles)
12. [Roadmap & Découpage en Phases](#12-roadmap--découpage-en-phases)
13. [Glossaire](#13-glossaire)

---

## 1. Contexte et Problématique

### 1.1 Contexte général

Chaque année, l'entreprise accueille des stagiaires encadrés par différents membres de l'équipe technique. Ces stagiaires proviennent d'établissements variés (universités, grandes écoles, instituts techniques), pour des durées et des thématiques différentes.

Aujourd'hui, le suivi de ces stagiaires est géré de façon dispersée : fichiers Excel, e-mails, notes personnelles de chaque encadreur. Cette organisation artisanale génère des problèmes croissants au fil des années.

### 1.2 Problèmes identifiés

| # | Problème | Impact |
|---|----------|--------|
| P1 | Absence de traçabilité centralisée des stagiaires passés et présents | Perte d'historique, impossible de retrouver un ancien stagiaire |
| P2 | Informations éparpillées entre encadreurs | Aucune vision globale, silos d'information |
| P3 | Aucun outil de suivi des tâches et de l'avancement | L'encadreur ne sait pas où en est le stagiaire sans le solliciter |
| P4 | Processus manuel de génération des attestations | Chronophage, risque d'erreurs (dates, noms), incohérences |
| P5 | Pas d'espace dédié au stagiaire | Le stagiaire n'a pas de référence claire de ce qu'il doit faire |
| P6 | Perte d'information lors du turnover des encadreurs | Un nouveau encadreur ne retrouve pas l'historique de ses prédécesseurs |

### 1.3 Solution proposée

**InternTrack** est une application web centralisée permettant aux encadreurs de gérer l'intégralité du cycle de vie d'un stagiaire :

```
Enregistrement → Attribution thème & tâches → Suivi avancement → Soumission rapport → Validation → Attestation PDF
```

---

## 2. Objectifs du Projet

### 2.1 Objectifs principaux

1. **Centraliser** et archiver toutes les informations relatives aux stagiaires (présents et passés)
2. **Organiser** le travail de chaque stagiaire via des thèmes et des tâches avec deadlines
3. **Responsabiliser** les stagiaires grâce à un espace personnel où ils suivent leur progression
4. **Automatiser** la génération des attestations de fin de stage en PDF personnalisé
5. **Donner de la visibilité** à l'administration via un tableau de bord global

### 2.2 Objectifs secondaires

- Conserver un historique pluriannuel consultable
- Faciliter la passation entre encadreurs
- Réduire les échanges d'e-mails redondants sur l'avancement

---

## 3. Périmètre Fonctionnel

### 3.1 IN SCOPE — Ce qui est inclus

- ✅ Gestion multi-encadreurs avec rôles distincts (Admin / Encadreur / Stagiaire)
- ✅ Profil complet du stagiaire (coordonnées, établissement, période, GitHub…)
- ✅ Attribution de thèmes de stage et de tâches avec deadlines
- ✅ Accès stagiaire par invitation email (lien magique — Supabase Magic Link)
- ✅ Espace stagiaire : consultation et marquage des tâches terminées
- ✅ Soumission de rapport de stage par le stagiaire
- ✅ Validation du rapport par l'encadreur
- ✅ Génération automatique d'attestation PDF (logo entreprise + PDF éditable)
- ✅ Tableau de bord global pour l'administrateur
- ✅ Historique des stagiaires par année

### 3.2 OUT OF SCOPE — Ce qui est exclu

- ❌ Intégration avec des systèmes RH tiers
- ❌ Gestion de la paie ou des indemnités de stage
- ❌ Messagerie interne temps-réel (chat)
- ❌ Application mobile native (iOS/Android)
- ❌ Module de notation ou d'évaluation formelle

---

## 4. Acteurs et Rôles

### 4.1 Tableau des rôles

| Acteur | Description | Droits |
|--------|-------------|--------|
| **Administrateur** | Encadreur désigné super-admin | Gestion des encadreurs, configuration entreprise (logo, nom), accès global à tous les stagiaires et tableaux de bord |
| **Encadreur** | Membre de l'équipe supervisant des stagiaires | Créer/modifier ses stagiaires, assigner thème & tâches, fixer les deadlines, valider les rapports |
| **Stagiaire** | Étudiant accueilli en stage | Consulter ses tâches et deadlines, cocher les tâches terminées, soumettre son rapport final |

### 4.2 Hiérarchie d'accès

```
Administrateur
    └── Encadreur A          └── Encadreur B
            ├── Stagiaire 1          ├── Stagiaire 3
            └── Stagiaire 2          └── Stagiaire 4
```

> Un encadreur ne voit que ses propres stagiaires. L'administrateur voit tout.

---

## 5. Spécifications Fonctionnelles

### 5.1 Authentification & Accès

#### 5.1.1 Encadreurs & Administrateur
- Connexion par **email + mot de passe** (Supabase Auth)
- Invitation d'un nouvel encadreur par l'administrateur (email d'invitation)
- Réinitialisation de mot de passe par email
- Session persistante avec token JWT géré par Supabase

#### 5.1.2 Stagiaires
- Accès via **lien magique** (Magic Link) envoyé par email
- L'encadreur renseigne l'email du stagiaire lors de son enregistrement
- L'application envoie automatiquement l'invitation
- À la première connexion, le stagiaire n'a rien à configurer — il accède directement à son espace
- Pas de mot de passe pour les stagiaires (authentification sans friction)

---

### 5.2 Module : Gestion des Stagiaires

#### 5.2.1 Fiche Stagiaire

Chaque stagiaire possède une fiche avec les informations suivantes :

| Champ | Type | Obligatoire |
|-------|------|-------------|
| Nom complet | Texte | ✅ |
| Numéro de téléphone | Texte | ✅ |
| Adresse email | Email | ✅ |
| Compte GitHub | URL/pseudo | ⬜ Optionnel |
| Établissement scolaire | Texte | ✅ |
| Niveau scolaire | Enum | ✅ |
| Date de début de stage | Date | ✅ |
| Date de fin de stage | Date | ✅ |
| Encadreur assigné | Relation | ✅ (auto) |
| Thème de stage | Texte long | ✅ |
| Statut | Enum | ✅ (auto) |
| Photo de profil | Image | ⬜ Optionnel |

#### 5.2.2 Statuts d'un stagiaire

```
EN_ATTENTE → EN_COURS → RAPPORT_SOUMIS → VALIDÉ → TERMINÉ
```

| Statut | Déclencheur |
|--------|-------------|
| `EN_ATTENTE` | Stagiaire créé, stage pas encore commencé |
| `EN_COURS` | Date de début atteinte |
| `RAPPORT_SOUMIS` | Le stagiaire soumet son rapport |
| `VALIDÉ` | L'encadreur valide le rapport → attestation générée |
| `TERMINÉ` | Date de fin atteinte (archivage automatique) |

#### 5.2.3 Actions disponibles

- **Encadreur :** Créer, modifier, archiver un stagiaire
- **Encadreur :** Envoyer/renvoyer l'invitation email
- **Administrateur :** Réassigner un stagiaire à un autre encadreur

---

### 5.3 Module : Thèmes & Tâches

#### 5.3.1 Thème de stage

Chaque stagiaire se voit attribuer **un thème de stage** (titre + description détaillée). Le thème est défini par l'encadreur au moment de la création du stagiaire ou ultérieurement.

#### 5.3.2 Gestion des Tâches

L'encadreur décompose le thème en **tâches concrètes** assignées au stagiaire.

**Attributs d'une tâche :**

| Champ | Type | Description |
|-------|------|-------------|
| Titre | Texte | Nom court de la tâche |
| Description | Texte long | Détail de ce qui est attendu |
| Deadline | Date | Date limite de réalisation |
| Priorité | Enum | Haute / Normale / Basse |
| Statut | Enum | À faire / En cours / Terminée |
| Pièce jointe | Fichier | Ressource ou document de référence (optionnel) |

**Règles métier :**
- Une tâche peut être créée à tout moment pendant le stage
- Seul l'encadreur peut créer, modifier ou supprimer une tâche
- Le stagiaire peut changer le statut de ses tâches (`À faire → En cours → Terminée`)
- L'encadreur voit en temps réel l'avancement des tâches de chaque stagiaire
- Si la deadline d'une tâche est dépassée et que la tâche n'est pas terminée, elle est marquée **en retard** (badge rouge)

#### 5.3.3 Progression globale

- Une barre de progression est calculée automatiquement : `tâches terminées / total tâches × 100`
- Visible à la fois sur l'espace stagiaire et sur la fiche encadreur

---

### 5.4 Module : Espace Stagiaire

L'espace stagiaire est une interface simplifiée et focalisée, accessible après connexion par lien magique.

**Ce que le stagiaire voit :**

- Sa fiche de présentation (nom, période, encadreur, établissement)
- Son thème de stage (titre + description)
- La liste de ses tâches avec statut et deadline
- Sa barre de progression globale
- Les tâches en retard mises en évidence
- Un bouton pour soumettre son rapport final (avec upload de fichier PDF/Word)

**Ce que le stagiaire peut faire :**

- ✅ Marquer une tâche `En cours` ou `Terminée`
- ✅ Uploader son rapport de stage
- ❌ Il ne peut pas modifier ses informations personnelles
- ❌ Il ne peut pas créer de tâches

---

### 5.5 Module : Rapport & Validation

#### 5.5.1 Soumission du rapport

- Le stagiaire uploade son rapport (format PDF ou DOCX, max 10 Mo) depuis son espace
- Le rapport est stocké sur **Supabase Storage**
- L'encadreur reçoit une **notification email** dès soumission
- Le statut du stagiaire passe à `RAPPORT_SOUMIS`

#### 5.5.2 Validation par l'encadreur

- L'encadreur consulte le rapport depuis la fiche stagiaire
- Il peut laisser un commentaire avant de valider
- En cliquant **"Valider le rapport"** :
  - Le statut passe à `VALIDÉ`
  - L'attestation de fin de stage est générée automatiquement
  - Le stagiaire reçoit un email avec l'attestation en pièce jointe

---

### 5.6 Module : Tableau de Bord

#### 5.6.1 Tableau de bord Encadreur

Vue synthétique de l'encadreur sur ses stagiaires actifs :

- Nombre de stagiaires actifs / terminés
- Liste des stagiaires avec leur progression (barre)
- Tâches en retard (toutes stagiaires confondus)
- Rapports en attente de validation
- Prochaines fins de stage (calendrier)

#### 5.6.2 Tableau de bord Administrateur

Vue globale de toute l'entreprise :

- **KPIs globaux :** Nombre total de stagiaires (actifs / passés), par encadreur, par établissement
- **Liste complète** de tous les stagiaires filtrables par : année, encadreur, statut, établissement
- **Statistiques annuelles :** comparaison d'une année sur l'autre
- **Encadreurs :** liste avec nombre de stagiaires en cours et historique
- Accès à toutes les attestations générées

#### 5.6.3 Filtres disponibles

| Filtre | Valeurs |
|--------|---------|
| Année de stage | Sélecteur d'année |
| Encadreur | Liste des encadreurs |
| Statut | EN_ATTENTE / EN_COURS / VALIDÉ / TERMINÉ |
| Établissement | Recherche libre |

---

### 5.7 Module : Historique & Archivage

- Tout stagiaire dont la date de fin est passée est **archivé automatiquement**
- Les archives restent consultables à tout moment (jamais supprimées)
- Un moteur de recherche permet de retrouver un stagiaire par nom, établissement, année, encadreur

---

## 6. Modèle de Données

### 6.1 Schéma des tables (Supabase/PostgreSQL)

```sql
-- Table : entreprise (configuration globale)
CREATE TABLE entreprise (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom         TEXT NOT NULL,
  logo_url    TEXT,
  adresse     TEXT,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Table : encadreurs (utilisateurs avec rôle)
CREATE TABLE encadreurs (
  id          UUID PRIMARY KEY REFERENCES auth.users(id),
  nom_complet TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  role        TEXT NOT NULL CHECK (role IN ('admin', 'encadreur')),
  actif       BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Table : stagiaires
CREATE TABLE stagiaires (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_complet        TEXT NOT NULL,
  telephone          TEXT NOT NULL,
  email              TEXT NOT NULL UNIQUE,
  github             TEXT,
  etablissement      TEXT NOT NULL,
  niveau_scolaire    TEXT NOT NULL CHECK (niveau_scolaire IN ('BTS','DUT','Licence','Licence Pro','Master 1','Master 2','Ingénieur','Doctorat','Autre')),
  date_debut         DATE NOT NULL,
  date_fin           DATE NOT NULL,
  theme_titre        TEXT NOT NULL,
  theme_description  TEXT,
  encadreur_id       UUID NOT NULL REFERENCES encadreurs(id),
  statut             TEXT NOT NULL DEFAULT 'EN_ATTENTE'
                       CHECK (statut IN ('EN_ATTENTE','EN_COURS','RAPPORT_SOUMIS','VALIDE','TERMINE')),
  rapport_url        TEXT,
  rapport_soumis_at  TIMESTAMP,
  valide_at          TIMESTAMP,
  commentaire_valid  TEXT,
  attestation_url    TEXT,
  annee              INT GENERATED ALWAYS AS (EXTRACT(YEAR FROM date_debut)::INT) STORED,
  created_at         TIMESTAMP DEFAULT NOW()
);

-- Table : taches
CREATE TABLE taches (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stagiaire_id  UUID NOT NULL REFERENCES stagiaires(id) ON DELETE CASCADE,
  titre         TEXT NOT NULL,
  description   TEXT,
  deadline      DATE NOT NULL,
  priorite      TEXT NOT NULL DEFAULT 'normale'
                  CHECK (priorite IN ('haute', 'normale', 'basse')),
  statut        TEXT NOT NULL DEFAULT 'a_faire'
                  CHECK (statut IN ('a_faire', 'en_cours', 'terminee')),
  fichier_url   TEXT,
  created_by    UUID REFERENCES encadreurs(id),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Table : notifications (log des emails envoyés)
CREATE TABLE notifications (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type          TEXT NOT NULL,
  destinataire  TEXT NOT NULL,
  stagiaire_id  UUID REFERENCES stagiaires(id),
  envoyee_at    TIMESTAMP DEFAULT NOW()
);
```

### 6.2 Relations

```
entreprise (1) ──────────────── (n) encadreurs
encadreurs (1) ──────────────── (n) stagiaires
stagiaires (1) ──────────────── (n) taches
stagiaires (1) ──────────────── (1) attestation (générée à la validation)
```

---

## 7. Interfaces Utilisateur

### 7.1 Navigation — Encadreur

```
Sidebar
├── 🏠 Tableau de bord
├── 👥 Mes Stagiaires
│     ├── Liste
│     └── Ajouter un stagiaire
├── 📋 Tâches
└── ⚙️  Paramètres
```

### 7.2 Navigation — Administrateur

```
Sidebar
├── 🏠 Dashboard global
├── 👥 Tous les stagiaires
├── 👨‍💼 Encadreurs
├── 📊 Statistiques
├── 🏢 Configuration entreprise
└── ⚙️  Paramètres
```

### 7.3 Navigation — Stagiaire

```
(Interface minimaliste, pas de sidebar)
├── Mon profil & thème de stage
├── Mes tâches (avec deadlines & progression)
└── Soumettre mon rapport
```

### 7.4 Pages clés

| Page | Rôle | Description |
|------|------|-------------|
| `/` | Public | Landing / Redirection vers login |
| `/login` | Tous | Page de connexion |
| `/dashboard` | Encadreur / Admin | Tableau de bord principal |
| `/stagiaires` | Encadreur / Admin | Liste des stagiaires |
| `/stagiaires/new` | Encadreur | Formulaire d'ajout |
| `/stagiaires/[id]` | Encadreur | Fiche détaillée + tâches |
| `/stagiaires/[id]/taches` | Encadreur | Gestion des tâches |
| `/encadreurs` | Admin | Gestion des encadreurs |
| `/admin/stats` | Admin | Statistiques globales |
| `/mon-espace` | Stagiaire | Espace personnel |
| `/mon-espace/rapport` | Stagiaire | Upload du rapport |

---

## 8. Spécifications Techniques

### 8.1 Stack technique détaillée

| Couche | Technologie | Rôle |
|--------|-------------|------|
| **Frontend** | SvelteKit 2.x | Framework fullstack (SSR + SPA) |
| **Styling** | Tailwind CSS | Styles utilitaires |
| **Composants** | Daisyui | Bibliothèque de composants UI |
| **Backend / BDD** | Supabase (PostgreSQL) | Base de données relationnelle |
| **Auth** | Supabase Auth | Gestion des sessions, Magic Link |
| **Stockage fichiers** | Supabase Storage | Rapports et logo entreprise |
| **Génération PDF** | pdf-lib | Génération des attestations |
| **Emails** | Supabase Edge Functions + Resend | Envoi des invitations et notifications |
| **Déploiement** | Vercel ou Cloudflare Pages | Hébergement du frontend |

### 8.2 Architecture de l'application

```
┌─────────────────────────────────────────────┐
│               SvelteKit App                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Routes  │  │  Stores  │  │   Layouts │  │
│  │ /+page   │  │ (Svelte) │  │ (rôles)  │  │
│  └────┬─────┘  └──────────┘  └──────────┘  │
│       │  Supabase JS Client                  │
└───────┼─────────────────────────────────────┘
        │
┌───────▼─────────────────────────────────────┐
│                  Supabase                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Auth     │  │ Database │  │ Storage  │  │
│  │ (JWT /   │  │ (Postgre │  │ Rapports │  │
│  │  Magic   │  │  SQL +   │  │ Logos    │  │
│  │  Link)   │  │  RLS)    │  │          │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│  ┌──────────────────────────────────────┐   │
│  │       Edge Functions                  │   │
│  │  (Envoi emails / Génération PDF)      │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 8.3 Règles de sécurité (Row Level Security)

Toutes les tables Supabase seront protégées par des politiques RLS :

- Un **encadreur** ne peut lire/écrire que les stagiaires dont `encadreur_id = auth.uid()`
- Un **stagiaire** ne peut lire que sa propre fiche et écrire uniquement son statut de tâches et son rapport
- Un **admin** a un accès total via une politique `role = 'admin'`

---

## 9. Sécurité & Permissions

### 9.1 Matrice des permissions

| Action | Admin | Encadreur | Stagiaire |
|--------|:-----:|:---------:|:---------:|
| Créer un encadreur | ✅ | ❌ | ❌ |
| Voir tous les stagiaires | ✅ | ❌ | ❌ |
| Créer un stagiaire | ✅ | ✅ | ❌ |
| Modifier un stagiaire | ✅ | ✅ (siens) | ❌ |
| Créer/modifier des tâches | ✅ | ✅ (siens) | ❌ |
| Marquer une tâche terminée | ✅ | ✅ | ✅ (siennes) |
| Soumettre un rapport | ❌ | ❌ | ✅ |
| Valider un rapport | ✅ | ✅ (siens) | ❌ |
| Télécharger une attestation | ✅ | ✅ (siens) | ✅ (sienne) |
| Configurer l'entreprise | ✅ | ❌ | ❌ |
| Voir les statistiques globales | ✅ | ❌ | ❌ |

### 9.2 Bonnes pratiques

- Toutes les routes protégées vérifient la session côté serveur (SvelteKit hooks)
- Le token JWT Supabase est validé à chaque requête
- Les fichiers uploadés (rapports) sont stockés dans un bucket privé, accessibles uniquement via URL signée temporaire
- Les inputs sont validés côté client (Zod) et côté serveur

---

## 10. Génération des Attestations

### 10.1 Déclencheur

L'attestation est générée **automatiquement** dès que l'encadreur clique sur "Valider le rapport".

### 10.2 Contenu de l'attestation

L'attestation générée en PDF contiendra :

- Logo et nom de l'entreprise (configurés par l'admin)
- Titre : **ATTESTATION DE FIN DE STAGE**
- Nom complet du stagiaire
- Établissement scolaire
- Période de stage (date début → date fin)
- Thème du stage
- Nom et qualité de l'encadreur signataire
- Date de délivrance
- Numéro unique d'attestation (référence traçable)

### 10.3 Format & Livraison

- Format : **PDF** (généré avec `pdf-lib` via une Edge Function Supabase)
- Le fichier est stocké dans Supabase Storage (`/attestations/[stagiaire_id].pdf`)
- Le stagiaire reçoit l'attestation **par email** avec le PDF en pièce jointe
- L'attestation est également **téléchargeable** depuis l'espace stagiaire et depuis la fiche encadreur
- Le modèle est **éditable** : l'admin peut ajuster le template depuis les paramètres

### 10.4 Exemple de référence unique

```
ATT-2025-0042
└── ATT = Attestation
    2025 = Année
    0042 = Numéro d'ordre annuel (auto-incrémenté)
```

---

## 11. Contraintes & Exigences Non-Fonctionnelles

### 11.1 Performance

- Chargement initial de l'app < 2 secondes
- Génération du PDF attestation < 5 secondes
- Envoi de l'email d'invitation < 30 secondes après création du stagiaire

### 11.2 Disponibilité

- Application disponible 24h/24, 7j/7 (dépend de la disponibilité de Supabase et Vercel)
- Sauvegarde automatique de la base de données assurée par Supabase (daily backups)

### 11.3 Compatibilité

- Navigateurs supportés : Chrome, Firefox, Safari, Edge (versions récentes)
- Responsive : interface utilisable sur tablette (espace stagiaire notamment)
- Pas d'application mobile native requise

### 11.4 Accessibilité

- Respect des contrastes (WCAG AA minimum)
- Navigation clavier possible sur les formulaires critiques

### 11.5 Capacité

- Volume attendu : 5 à 30 stagiaires par an
- Historique conservé indéfiniment
- Stockage fichiers : estimé à < 2 Go/an (Supabase Free Tier suffisant pour démarrer)

---

## 12. Roadmap & Découpage en Phases

### Phase 1 — MVP (4 à 6 semaines)

**Objectif :** Application fonctionnelle couvrant le flux principal de bout en bout.

- [x] Mise en place du projet SvelteKit + Supabase
- [x] Authentification encadreur (email/mdp) + stagiaire (Magic Link)
- [x] CRUD Stagiaires (fiche complète)
- [x] CRUD Tâches avec deadlines
- [x] Espace stagiaire (lecture + marquage tâches)
- [x] Soumission et validation de rapport
- [x] Génération attestation PDF basique

### Phase 2 — Consolidation (2 à 3 semaines)

**Objectif :** Rendre l'application robuste et complète.

- [ ] Tableau de bord encadreur complet
- [ ] Tableau de bord administrateur + statistiques
- [ ] Gestion des encadreurs par l'admin
- [ ] Configuration entreprise (logo, nom)
- [ ] Notifications email automatiques (rappels deadlines, rapport soumis)
- [ ] Historique et archives

### Phase 3 — Amélioration (selon besoins)

**Objectif :** Améliorations UX et fonctionnalités additionnelles.

- [ ] Filtres et recherche avancés
- [ ] Export Excel de la liste des stagiaires
- [ ] Customisation du template d'attestation
- [ ] Indicateurs de retard et alertes proactives
- [ ] Réassignation de stagiaires entre encadreurs

---

## 13. Glossaire

| Terme | Définition |
|-------|------------|
| **Stagiaire** | Étudiant accueilli en stage dans l'entreprise |
| **Encadreur** | Membre de l'équipe responsable du suivi d'un ou plusieurs stagiaires |
| **Administrateur** | Encadreur avec des droits étendus sur toute l'application |
| **Thème de stage** | Sujet principal du projet du stagiaire |
| **Tâche** | Unité de travail concrète assignée par l'encadreur, avec deadline |
| **Magic Link** | Lien d'authentification envoyé par email, sans mot de passe |
| **Attestation** | Document PDF officiel certifiant la fin du stage |
| **RLS** | Row Level Security — mécanisme de Supabase contrôlant l'accès aux données |
| **MVP** | Minimum Viable Product — version minimale fonctionnelle |
| **Edge Function** | Fonction serverless Supabase pour les traitements backend (PDF, emails) |

---

*Document rédigé dans le cadre du projet InternTrack — Tous droits réservés*
