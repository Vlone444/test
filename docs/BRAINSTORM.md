# Kilo : brainstorm

Un tableau de bord en ligne pour les coachs sportifs indépendants : leurs clients, leurs séances et leurs anciens suivis au même endroit.

« Kilo » est un nom de travail. Les autres pistes sont listées à la fin.

---

## 1. Le problème

Un coach indépendant suit en général 10 à 40 clients. Leurs informations sont dispersées :

- un tableur par client, ou un seul tableur devenu illisible ;
- un carnet papier ou des notes sur le téléphone pendant la séance ;
- des PDF de bilans, des photos, des questionnaires de santé dans les mails ;
- WhatsApp pour les messages, Google Agenda pour les créneaux.

Résultat : le coach passe du temps à chercher au lieu de coacher. Il oublie qu'une carte de 10 séances arrive à sa fin. Il ne voit pas qu'un client n'est pas venu depuis trois semaines. Et il n'a rien de propre à montrer au client pour prouver ses progrès.

**La promesse de Kilo :** tout le suivi d'un client sur une seule fiche, la séance notée en direct sur le téléphone, et les anciens fichiers récupérés pour ne rien perdre.

## 2. Pour qui

| Profil | Ce qu'il veut | Ce qui le ferait payer |
|---|---|---|
| **Coach indépendant débutant**, 5 à 15 clients, salle ou domicile | Arrêter le carnet papier, avoir l'air pro | Le graphique de progression à montrer au client |
| **Coach installé**, 20 à 40 clients, plusieurs formules | Ne plus rien oublier : forfaits, relances, bilans | Les relances, les statistiques, le temps gagné |
| **Préparateur physique** (sportifs, concours) | Suivre des charges et des tests précis | Les courbes par exercice, l'export PDF |
| **Enseignant en APA** (activité physique adaptée) | Tracer les précautions de santé | La fiche santé, l'historique propre |
| **Petit studio**, 2 à 5 coachs | Partager les clients et le planning | Le plan Studio |

Le cœur de cible pour démarrer : **le coach indépendant de 10 à 30 clients**. Il est assez nombreux, il paie lui-même et il décide seul.

## 3. Ce que fait le produit (MVP)

Ce sont les fonctions de ta demande. Elles sont toutes visibles dans le prototype.

1. **Connexion coach** : email et mot de passe, ou lien magique par email. Chaque coach ne voit que ses données.
2. **Clients** : liste triable et filtrable (statut, formule, dernière séance, avancement, forfait presque fini), vue liste ou vue par formule.
3. **Fiche de suivi** par client :
   - infos, objectif, formule, forfait (8 séances sur 10) ;
   - bloc **santé et précautions** toujours visible ;
   - mesures et bilans ;
   - historique des séances ;
   - documents et notes.
4. **Séance en direct** :
   - chrono ;
   - exercices ajoutés, retirés ou réordonnés pendant la séance ;
   - séries, charges et répétitions, avec la performance de la séance précédente affichée à côté ;
   - minuteur de repos ;
   - ressenti (RPE) et note.
5. **Récapitulatif de séance** : enregistré dans la fiche, et un message prêt à envoyer au client (WhatsApp, SMS ou mail).
6. **Import des anciens documents** :
   - Excel et CSV : colonnes reconnues automatiquement, le coach vérifie la correspondance ;
   - PDF, Word et photos de carnets : lecture automatique en Pro, sinon le fichier est simplement rangé dans la fiche ;
   - rien n'entre dans une fiche sans validation du coach.
7. **Tableau de bord du jour** :
   - la semaine en un coup d'œil ;
   - le programme du jour ;
   - les clients à relancer : forfait fini, absence, bilan en retard ;
   - les derniers récaps.

## 4. Idées pour plus tard

Classées par ordre d'intérêt, selon moi.

1. **Mode hors ligne (PWA)** : beaucoup de salles captent mal. La séance doit pouvoir se faire sans réseau et se synchroniser après. C'est le point technique le plus important après le MVP.
2. **Modèles de séance et programmes** sur plusieurs semaines, réutilisables d'un client à l'autre.
3. **Espace client en lecture seule** : un lien privé où le client voit ses courbes et ses récaps. C'est un argument de vente fort pour le coach.
4. **Relances automatiques** : forfait terminé, client absent depuis X jours, anniversaire, bilan mensuel.
5. **Paiements des clients** : vente de cartes de séances via Stripe. Plus tard, car cela ajoute du support et de la comptabilité.
6. **Agenda** : synchronisation avec Google Agenda, et prise de rendez-vous par le client.
7. **Bibliothèque d'exercices** avec vidéos courtes filmées par le coach.
8. **Questionnaire de santé en ligne** à faire signer au client avant la première séance.

## 5. Le modèle freemium

L'idée de départ est le modèle de Spotify : on peut tout utiliser un peu, et payer pour le confort. Pour un outil de travail, voici ce que je propose.

### Les trois offres

| | **Échauffement** (gratuit) | **Pro** | **Studio** |
|---|---|---|---|
| Prix | 0 € pour toujours | **19 € par mois**, ou 190 € par an | 49 € par mois |
| Clients actifs | 5 | Illimité | Illimité |
| Coachs | 1 | 1 | Jusqu'à 5 |
| Fiches, séances en direct, récaps, import Excel/CSV | Oui | Oui | Oui |
| Graphiques d'évolution modulables | 3 aperçus par mois | Oui | Oui |
| Page Statistiques | 3 aperçus par mois | Oui | Oui |
| Lecture automatique des PDF et photos | 3 aperçus par mois | Oui | Oui |
| Récap prêt à envoyer, export PDF | Non | Oui | Oui |
| Clients et planning partagés | Non | Non | Oui |

### Les règles

- **30 jours d'essai Pro à l'inscription, sans carte bancaire.** Le coach découvre tout de suite les graphiques et l'import intelligent, c'est-à-dire ce qui fait gagner du temps.
- **À la fin de l'essai, le compte passe en Gratuit et ne perd aucune donnée.** Les fonctions Pro sont floutées, avec un cadenas. On ne prend jamais les données en otage, sinon la confiance est perdue.
- **3 aperçus Pro par mois en Gratuit.** C'est l'équivalent des « quelques morceaux » de Spotify : le coach peut ouvrir un graphique pour le montrer à un client lors d'un bilan, puis le compteur se remet à zéro le mois suivant. Il se rappelle ainsi ce qu'il rate, sans être bloqué.
- **La limite de 5 clients actifs** est le vrai levier de conversion. Un coach qui vit de son métier dépasse 5 clients, alors qu'un coach qui débute peut rester gratuit longtemps et devenir un ambassadeur.
- **Les clients en pause ou prospects ne comptent pas** dans la limite. C'est plus juste, et cela évite qu'un coach supprime des fiches pour rester sous la barre.

### Pourquoi ces prix

- 19 € par mois, c'est le prix d'une demi-séance de coaching : facile à justifier si l'outil fait gagner une heure par semaine.
- Les outils concurrents du marché tournent souvent entre 20 et 100 € par mois. Kilo arrive avec un prix bas et un outil centré sur le suivi.
- Le prix annuel donne deux mois offerts et améliore la trésorerie.

### À mesurer dès le début

- **Activation** : la part des coachs qui créent 3 clients et font 1 séance en direct dans la première semaine.
- **Conversion de l'essai** vers Pro à J+30. On peut viser 5 à 10 % au départ.
- **Fonctions Pro les plus ouvertes en aperçu** : elles montrent ce qui vend.
- **Rétention à 3 mois.**

## 6. Technique : gratuit (ou presque) pour les 5 à 10 premiers coachs

### Stack proposée

| Besoin | Choix | Pourquoi |
|---|---|---|
| Application web | **Next.js** (React), installable sur téléphone en PWA | Une seule base de code pour l'ordinateur et le téléphone, et un mode hors ligne possible |
| Authentification | **Supabase Auth** : email avec mot de passe ou lien magique | Inclus, rien à coder soi-même |
| Base de données | **Supabase Postgres**, région UE | Vraie base relationnelle. Chaque coach est isolé par la sécurité au niveau des lignes (RLS) : `coach_id = auth.uid()` |
| Fichiers | **Supabase Storage**, compartiment privé par coach | Pour les PDF, les photos et les exports |
| Abonnements | **Stripe Billing** : essai de 30 jours, mensuel et annuel | Gère la TVA, les factures, les cartes et le portail client |
| Hébergement | **Cloudflare Pages** ou **Netlify**, offre gratuite | Attention : l'offre gratuite de Vercel est réservée aux projets non commerciaux |
| Lecture des Excel et CSV | **SheetJS**, directement dans le navigateur | Gratuit, et aucun fichier ne transite par un serveur |
| Lecture des PDF et photos | **pdf.js** pour le texte, puis un **modèle d'IA avec vision** pour l'écriture manuscrite et les tableaux | Réservé à Pro, ce qui couvre le coût de chaque lecture |
| Emails | **Resend** ou **Brevo**, offre gratuite | Liens de connexion, relances |

### Coûts pour 5 à 10 coachs

| Poste | Coût |
|---|---|
| Supabase, offre gratuite : 500 Mo de base, 1 Go de fichiers, 50 000 utilisateurs actifs par mois | 0 € |
| Hébergement, offre gratuite | 0 € |
| Nom de domaine | environ 10 à 15 € par an |
| Stripe : aucun abonnement, uniquement une commission sur les paiements (environ 1,5 % + 0,25 € par paiement par carte européenne, plus un petit pourcentage pour Billing) | 0 € tant que personne ne paie |
| Lecture des documents par IA | quelques centimes par document, Pro uniquement |
| **Total** | **environ 1 € par mois** |

Deux points de vigilance :

- **L'offre gratuite de Supabase met le projet en pause après une semaine sans activité.** Avec de vrais coachs qui se connectent chaque jour, cela n'arrive pas. Pendant les tests, il faut le savoir.
- **Le passage à Supabase Pro (environ 25 $ par mois)** devient utile vers 20 à 50 coachs, ou dès qu'on veut des sauvegardes quotidiennes. Deux abonnements Pro suffisent à le payer.

### Les tarifs sont à vérifier

Ces chiffres sont ceux que je connais. Il faut les revérifier sur les sites de Supabase, Stripe, Cloudflare et Netlify au moment de lancer, car ils changent.

### Modèle de données (première version)

```
coaches            id, nom, email, plan, essai_fin, apercus_restants, créé_le
clients            id, coach_id, prénom, nom, naissance, taille, objectif, formule,
                   statut (actif | pause | prospect), santé, téléphone, email, suivi_depuis
forfaits           id, client_id, séances_total, séances_faites, début, fin, prix
mesures            id, client_id, date, type (poids, tour_de_taille, squat_1rm…), valeur, unité, source
objectifs          id, client_id, type_mesure, départ, cible, échéance
seances            id, coach_id, début, fin, type (force | hyper | endu | mobi | recup),
                   titre, lieu, statut (prévue | en_cours | faite | annulée), rpe, note
seance_clients     seance_id, client_id          (une séance peut regrouper un duo ou un groupe)
exercices          id, coach_id (null = bibliothèque commune), nom, famille, mode (reps | temps)
seance_exercices   id, seance_id, exercice_id, ordre, repos_s
series             id, seance_exercice_id, ordre, charge, reps_ou_secondes, faite
documents          id, client_id, nom, type, taille, chemin_storage, lu_automatiquement, résumé
notes              id, client_id, date, texte
imports            id, coach_id, document_id, statut, correspondance_colonnes (json)
abonnements        coach_id, stripe_customer, stripe_subscription, statut, période_fin
```

Chaque table porte, directement ou par jointure, le `coach_id`. Une règle de sécurité Postgres (RLS) empêche tout accès hors de ses propres lignes, même en cas de bug dans l'application.

### Données de santé et RGPD

Les blessures, les opérations et les traitements notés dans une fiche sont des **données de santé** au sens de l'article 9 du RGPD. Ce n'est pas bloquant, mais il faut :

- héberger en Union européenne ;
- recueillir le consentement écrit du client (case dans le questionnaire de santé) ;
- prévoir l'export et la suppression des données d'un client à sa demande ;
- chiffrer les sauvegardes et limiter l'accès des développeurs à la production.

**Hébergeur certifié HDS ?** En France, l'hébergement de données de santé recueillies lors d'activités de prévention, de diagnostic ou de soins doit passer par un hébergeur certifié HDS. Un coach sportif classique n'entre a priori pas dans ce cadre, mais **l'activité physique adaptée sur prescription médicale pourrait y entrer**. Avant d'ouvrir aux enseignants en APA, il faut **poser la question à un avocat ou à la CNIL**. En attendant, le produit peut se limiter à un champ texte libre « précautions », sans dossier médical.

## 7. Feuille de route

| Étape | Durée indicative | Contenu |
|---|---|---|
| **0. Prototype** | fait | Ce dépôt : maquette cliquable, direction artistique, parcours principaux |
| **1. Validation** | 2 semaines | Montrer le prototype à 5 à 10 coachs. Noter ce qui les fait réagir et ce qu'ils paieraient |
| **2. MVP privé** | 6 à 8 semaines | Connexion, clients, fiches, séance en direct, récaps, import Excel/CSV. Gratuit pour les premiers coachs, avec leurs vrais clients |
| **3. Freemium** | 3 semaines | Stripe, essai de 30 jours, limites et aperçus, graphiques Pro, statistiques |
| **4. Import intelligent** | 3 semaines | Lecture des PDF et des photos par IA, file de vérification |
| **5. Hors ligne et espace client** | 4 semaines | PWA hors ligne, lien privé client |

## 8. La direction artistique

Le prototype suit une direction qui vient de la salle de musculation, et non d'un modèle de tableau de bord générique.

- **Le code couleur des disques olympiques** range les types de séance : force en rouge (disque de 25 kg), hypertrophie en bleu (20 kg), endurance en jaune (15 kg), mobilité en vert (10 kg), récupération en blanc (5 kg). C'est un code que tout coach connaît déjà, il n'y a rien à apprendre.
- **La semaine est dessinée comme une barre chargée.** Chaque séance est un disque vu de profil : sa hauteur donne la durée, il est plein une fois la séance faite et vide si elle est prévue. On voit d'un coup d'œil si la semaine est lourde, et de quelle couleur.
- **Bleu roi pour le rail de navigation**, fond blanc, encre presque noire. Le jaune est réservé à ce qui est vivant : la séance en cours, le chrono, le minuteur de repos et l'essai.
- **La séance en direct ressemble à un tableau d'affichage de salle** : bandeau noir et gros chrono jaune, lisible à un mètre du téléphone posé sur un banc.
- **Typographie Archivo**, une police qui sait se faire étroite. Les titres et les chiffres sont serrés, comme sur les affiches de compétition, et le texte courant reste en largeur normale pour être lisible.
- Le logo est un disque blanc vu de face.

## 9. Questions ouvertes

1. **Le nom.** « Kilo » est court et parle aux coachs, mais il est sûrement déjà pris par des marques. D'autres pistes : **Série**, **Carnet**, **Repère**, **Charge**, **Rep**. Il faut vérifier l'INPI et les noms de domaine.
2. **Salle ou domicile ?** Les coachs à domicile ont besoin du mode hors ligne et de l'agenda plus tôt.
3. **Le client doit-il avoir un accès ?** Si oui, l'espace client devient un argument de vente majeur, mais il ajoute de la sécurité et du support.
4. **Les paiements des clients du coach** (cartes de séances) : dans Kilo, ou laissés à un autre outil ?
5. **Le prix : 19 € ou 15 € ?** À tester auprès des 10 premiers coachs, avec une offre « fondateur » à vie pour eux.
6. **APA et données de santé** : faut-il viser ce public dès le départ ? Voir la question de l'hébergement certifié HDS ci-dessus.
