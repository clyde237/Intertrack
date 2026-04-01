# 🗺️ Plan d'implémentation — InternTrack
**Stack :** SvelteKit (minimal, JS) + Supabase | **Styling :** DOC.js (à préciser)

> Chaque étape est indépendante et testable avant de passer à la suivante.
> Format : `[ ]` = à faire · `[x]` = terminé

---

## ⚙️ PHASE 0 — Setup & Configuration
> Durée estimée : ~1h | Prérequis : Node.js installé, compte Supabase créé

### 0.1 Initialisation SvelteKit
- [ ] Projet créé avec `npm create svelte@latest interntrack` (minimal, JS)
- [ ] Dépendances de base installées (`npm install`)
- [ ] Projet qui tourne en local (`npm run dev`)

### 0.2 Connexion Supabase
- [ ] Projet Supabase créé sur [supabase.com](https://supabase.com)
- [ ] Installation des packages Supabase
  ```bash
  npm install @supabase/supabase-js @supabase/ssr
  ```
- [ ] Fichier `.env` configuré
  ```env
  PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
  PUBLIC_SUPABASE_ANON_KEY=eyJ...
  ```
- [ ] Client Supabase créé (`src/lib/supabase.js`)
- [ ] Hook serveur configuré (`src/hooks.server.js`) pour gérer la session côté SSR
- [ ] Layout racine (`+layout.server.js`) qui expose la session à toutes les pages

### 0.3 Structure des dossiers
```
src/
├── lib/
│   ├── supabase.js          ← client Supabase
│   ├── components/          ← composants réutilisables
│   └── utils/               ← helpers (dates, formatage...)
├── routes/
│   ├── (auth)/              ← groupe : pages publiques
│   │   └── login/
│   ├── (app)/               ← groupe : pages protégées encadreurs
│   │   ├── dashboard/
│   │   ├── stagiaires/
│   │   └── encadreurs/
│   └── mon-espace/          ← espace stagiaire
├── hooks.server.js
└── app.html
```

---

## 🔐 PHASE 1 — Authentification
> Durée estimée : ~2h | Dépend de : Phase 0

### 1.1 Table `encadreurs` dans Supabase
- [ ] Créer la table `encadreurs` dans Supabase (SQL Editor)
  ```sql
  CREATE TABLE encadreurs (
    id          UUID PRIMARY KEY REFERENCES auth.users(id),
    nom_complet TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    role        TEXT NOT NULL DEFAULT 'encadreur'
                  CHECK (role IN ('admin', 'encadreur')),
    actif       BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT NOW()
  );
  ```
- [ ] Activer RLS sur `encadreurs`
- [ ] Créer manuellement le premier compte Admin dans Supabase Auth (dashboard)
- [ ] Insérer la ligne correspondante dans `encadreurs` avec `role = 'admin'`

### 1.2 Page Login (`/login`)
- [ ] Formulaire email + mot de passe
- [ ] Appel `supabase.auth.signInWithPassword()`
- [ ] Gestion des erreurs (mauvais identifiants)
- [ ] Redirection vers `/dashboard` si succès

### 1.3 Protection des routes
- [ ] Hook serveur qui vérifie la session sur toutes les routes `(app)`
- [ ] Redirection vers `/login` si pas de session
- [ ] Récupération du rôle (`admin` ou `encadreur`) depuis la table `encadreurs`
- [ ] Stockage du rôle dans la session pour les contrôles d'accès

### 1.4 Déconnexion
- [ ] Bouton logout → `supabase.auth.signOut()` + redirection `/login`

### 1.5 Magic Link pour les stagiaires
- [ ] Activer "Magic Link" dans les settings Supabase Auth
- [ ] Page `/mon-espace` protégée (vérifie qu'il y a une session active)
- [ ] Redirection automatique vers `/mon-espace` si le lien magique est cliqué

**✅ Checkpoint :** Un encadreur peut se connecter, accéder au dashboard, et se déconnecter. Un stagiaire peut accéder à `/mon-espace` via son lien.

---

## 🗄️ PHASE 2 — Base de données (tables + RLS)
> Durée estimée : ~1h30 | Dépend de : Phase 1

### 2.1 Table `entreprise`
- [ ] Créer la table
  ```sql
  CREATE TABLE entreprise (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom       TEXT NOT NULL,
    logo_url  TEXT,
    adresse   TEXT
  );
  ```
- [ ] Insérer une ligne par défaut (nom de ton entreprise)
- [ ] RLS : lecture publique (auth), écriture admin seulement

### 2.2 Table `stagiaires`
- [ ] Créer la table avec tous les champs du CDC
- [ ] RLS policies :
  - `SELECT` : encadreur voit seulement ses stagiaires (`encadreur_id = auth.uid()`) + admin voit tout
  - `INSERT` : encadreurs et admins uniquement
  - `UPDATE` : encadreur (ses stagiaires) + stagiaire (uniquement `statut`, `rapport_url`)
- [ ] Activer RLS

### 2.3 Table `taches`
- [ ] Créer la table
- [ ] RLS policies :
  - `SELECT` : encadreur (via stagiaire) + stagiaire (ses propres tâches)
  - `INSERT/UPDATE/DELETE` : encadreur propriétaire + admin
  - `UPDATE statut` : stagiaire (uniquement le champ `statut`)
- [ ] Activer RLS

### 2.4 Table `notifications`
- [ ] Créer la table (log des emails)
- [ ] RLS : lecture/écriture admin seulement

### 2.5 Buckets Supabase Storage
- [ ] Bucket `rapports` (privé) — pour les rapports de stage uploadés
- [ ] Bucket `attestations` (privé) — pour les PDFs générés
- [ ] Bucket `logos` (public) — pour le logo entreprise

**✅ Checkpoint :** Toutes les tables existent, RLS activé, on peut insérer/lire des données via le dashboard Supabase.

---

## 👥 PHASE 3 — Gestion des Stagiaires (CRUD)
> Durée estimée : ~3h | Dépend de : Phase 2

### 3.1 Liste des stagiaires (`/stagiaires`)
- [ ] Composant liste avec carte par stagiaire
- [ ] Affichage : nom, établissement, période, statut (badge coloré), progression
- [ ] Barre de progression calculée dynamiquement (tâches terminées / total)
- [ ] Filtres : statut, année
- [ ] Lien vers la fiche détaillée

### 3.2 Ajout d'un stagiaire (`/stagiaires/new`)
- [ ] Formulaire avec tous les champs :
  - Nom complet, téléphone, email, GitHub (optionnel)
  - Établissement, niveau scolaire (select : BTS, Licence, Master…)
  - Date début / Date fin
  - Thème de stage (titre + description)
- [ ] Validation des champs obligatoires
- [ ] À la soumission :
  - `INSERT` dans `stagiaires`
  - Envoi automatique du Magic Link à l'email du stagiaire
  - Redirection vers la fiche créée

### 3.3 Fiche détaillée (`/stagiaires/[id]`)
- [ ] Affichage de toutes les infos du stagiaire
- [ ] Affichage du thème de stage
- [ ] Section tâches (liste + progression)
- [ ] Bouton "Modifier"
- [ ] Affichage du rapport soumis (si disponible)
- [ ] Bouton "Valider le rapport" (si statut = `RAPPORT_SOUMIS`)

### 3.4 Modification d'un stagiaire
- [ ] Formulaire pré-rempli
- [ ] `UPDATE` dans Supabase

### 3.5 Envoi/renvoi de l'invitation
- [ ] Bouton "Renvoyer l'invitation" → nouvel appel Magic Link
- [ ] Confirmation visuelle (toast)

**✅ Checkpoint :** On peut créer un stagiaire, l'invitation est envoyée, la fiche est consultable et modifiable.

---

## 📋 PHASE 4 — Tâches
> Durée estimée : ~2h30 | Dépend de : Phase 3

### 4.1 Gestion des tâches (vue encadreur)
- [ ] Section tâches dans la fiche stagiaire
- [ ] Formulaire d'ajout de tâche :
  - Titre, description, deadline (date picker), priorité (Haute/Normale/Basse)
  - Pièce jointe (optionnel)
- [ ] Liste des tâches avec :
  - Badge statut (À faire / En cours / Terminée)
  - Badge priorité coloré
  - Deadline affichée + badge rouge si dépassée
- [ ] Modifier / Supprimer une tâche
- [ ] Barre de progression globale mise à jour en temps réel

### 4.2 Tâches côté stagiaire (espace stagiaire)
- [ ] Liste des tâches avec deadline et description
- [ ] Boutons de changement de statut : `À faire → En cours → Terminée`
- [ ] Tâches en retard mises en évidence (couleur rouge)
- [ ] Barre de progression personnelle

**✅ Checkpoint :** L'encadreur crée des tâches, le stagiaire les voit dans son espace et peut les cocher.

---

## 📄 PHASE 5 — Rapport & Génération d'Attestation
> Durée estimée : ~3h | Dépend de : Phase 4

### 5.1 Soumission du rapport (stagiaire)
- [ ] Page `/mon-espace/rapport`
- [ ] Upload de fichier (PDF/DOCX, max 10 Mo) vers Supabase Storage bucket `rapports`
- [ ] Mise à jour du champ `rapport_url` + `rapport_soumis_at` dans `stagiaires`
- [ ] Statut passe à `RAPPORT_SOUMIS`
- [ ] Email envoyé à l'encadreur (via Supabase Edge Function ou Resend)

### 5.2 Validation du rapport (encadreur)
- [ ] Lien de téléchargement du rapport (URL signée temporaire)
- [ ] Champ commentaire facultatif
- [ ] Bouton "Valider le rapport"
- [ ] Statut passe à `VALIDE`
- [ ] Déclenchement de la génération d'attestation

### 5.3 Génération de l'attestation PDF
- [ ] Installation de `pdf-lib`
  ```bash
  npm install pdf-lib
  ```
- [ ] Fonction de génération PDF avec :
  - Logo de l'entreprise (récupéré depuis Supabase Storage)
  - Nom du stagiaire, établissement, niveau scolaire
  - Période de stage (date début → date fin)
  - Thème de stage
  - Nom de l'encadreur
  - Date de délivrance
  - Référence unique `ATT-YYYY-XXXX`
- [ ] PDF sauvegardé dans le bucket `attestations`
- [ ] Email envoyé au stagiaire avec le PDF en pièce jointe
- [ ] Attestation téléchargeable depuis la fiche encadreur ET l'espace stagiaire

**✅ Checkpoint :** Le stagiaire soumet son rapport, l'encadreur valide, l'attestation PDF est générée et envoyée par email.

---

## 🏠 PHASE 6 — Tableaux de bord
> Durée estimée : ~2h | Dépend de : Phase 4

### 6.1 Dashboard Encadreur (`/dashboard`)
- [ ] Compteurs : stagiaires actifs / terminés / en attente
- [ ] Liste des stagiaires avec barre de progression
- [ ] Section "Tâches en retard" (toutes stagiaires confondus)
- [ ] Section "Rapports en attente de validation"
- [ ] Prochaines fins de stage (3 prochains)

### 6.2 Dashboard Administrateur (`/admin`)
- [ ] KPIs : total stagiaires, par encadreur, par établissement, par année
- [ ] Tableau filtrable : tous les stagiaires (filtre année / encadreur / statut)
- [ ] Liste des encadreurs avec nombre de stagiaires actifs
- [ ] Accès à toutes les attestations générées

**✅ Checkpoint :** L'encadreur et l'admin ont chacun une vue synthétique de l'activité.

---

## 👨‍💼 PHASE 7 — Gestion des Encadreurs & Config (Admin)
> Durée estimée : ~1h30 | Dépend de : Phase 6

### 7.1 Gestion des encadreurs (`/admin/encadreurs`)
- [ ] Liste des encadreurs
- [ ] Inviter un nouvel encadreur (email → `supabase.auth.admin.inviteUserByEmail()`)
- [ ] Désactiver / réactiver un encadreur
- [ ] Réassigner les stagiaires d'un encadreur à un autre

### 7.2 Configuration entreprise (`/admin/config`)
- [ ] Formulaire : nom de l'entreprise, adresse
- [ ] Upload du logo (vers bucket `logos`)
- [ ] Aperçu du logo actuel

---

## 🔍 PHASE 8 — Historique & Recherche
> Durée estimée : ~1h | Dépend de : Phase 7

- [ ] Page archives : tous les stagiaires terminés, filtrables par année
- [ ] Barre de recherche globale (nom, établissement, encadreur)
- [ ] Archivage automatique quand `date_fin` est dépassée (Supabase cron ou check au chargement)

---

## 🧹 PHASE 9 — Finitions & Déploiement
> Durée estimée : ~2h

### 9.1 UX & Polish
- [ ] Toasts de confirmation sur toutes les actions (succès / erreur)
- [ ] États de chargement (skeletons)
- [ ] Pages d'erreur (404, 403)
- [ ] Confirmation avant suppression (modales)

### 9.2 Déploiement
- [ ] Push du code sur GitHub
- [ ] Connexion du repo à Vercel (ou Cloudflare Pages)
- [ ] Variables d'environnement configurées sur la plateforme
- [ ] Test complet du flux en production (invitation → tâches → rapport → attestation)

---

## 📊 Récapitulatif des durées estimées

| Phase | Description | Durée |
|-------|-------------|-------|
| 0 | Setup & Configuration | ~1h |
| 1 | Authentification | ~2h |
| 2 | Base de données | ~1h30 |
| 3 | CRUD Stagiaires | ~3h |
| 4 | Tâches | ~2h30 |
| 5 | Rapport & Attestation | ~3h |
| 6 | Tableaux de bord | ~2h |
| 7 | Admin (encadreurs + config) | ~1h30 |
| 8 | Historique & Recherche | ~1h |
| 9 | Finitions & Déploiement | ~2h |
| **Total** | | **~19h30** |

> En travaillant à raison de ~2h/soir, tu as une application complète en **~3 semaines**.

---

## 🚦 Ordre de priorité si tu manques de temps

```
Phase 0 → 1 → 2 → 3 → 4 → 5   ← MVP fonctionnel (flux principal complet)
                              → 6 → 7 → 8 → 9  ← Version complète
```

---

*Dernière mise à jour : 2025*
