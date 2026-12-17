const DB = {
  user: { first: "Alfred", last: "Gibeau-Ahoussinou", initials: "AG", city: "Melun", role: "Dirigeant PRODAY" },
  accounts: [
    { id: "perso", service: "Gmail", label: "Personnel", mail: "alfred.ahoussinou@gmail.com", state: "on", stateLabel: "Synchronisé", scope: "Lecture, envoi, libellés", tone: "G" },
    { id: "pro", service: "Gmail", label: "PRODAY", mail: "contact@proday.fr", state: "off", stateLabel: "À connecter", scope: "Lecture, envoi", tone: "P" },
    { id: "cal", service: "Calendar", label: "Agenda", mail: "alfred.ahoussinou@gmail.com", state: "on", stateLabel: "Synchronisé", scope: "Lecture et écriture", tone: "C" },
    { id: "bank", service: "Revolut", label: "Compte courant", mail: "Compte ...0158", state: "on", stateLabel: "Synchronisé hier", scope: "Soldes et opérations", tone: "R" },
    { id: "ig", service: "Instagram", label: "Messages", mail: "@alfred.ahg", state: "off", stateLabel: "À connecter", scope: "Messages directs", tone: "I" },
    { id: "tt", service: "TikTok", label: "Messages", mail: "@atghas", state: "off", stateLabel: "À connecter", scope: "Messages directs", tone: "T" }
  ],
  mails: [
    { id: "m1", account: "perso", from: "Manpower Servon", mail: "servon@manpower.fr", subject: "Cariste CACES 3 expert — entretien à confirmer", preview: "Nous souhaitons échanger sur votre parcours et vos disponibilités pour le poste de Réau.", body: "Bonjour Alfred,\n\nAprès étude de votre candidature pour le poste de cariste CACES 3 expert à Réau, votre expérience correspond aux attentes de notre client.\n\nNous souhaitons vous recevoir pour un entretien d'inscription. Merci de nous rappeler au 01 60 62 57 80 et de demander Lina ou Carole.\n\nBien à vous,\nAgence Manpower de Servon", time: "09:12", day: 0, unread: true, starred: true, labels: ["Emploi"], folder: "inbox" },
    { id: "m2", account: "pro", from: "Hedy Khemaissia", mail: "hedy@pylot.io", subject: "ProDay — retour sur la démo de mardi", preview: "J'ai regardé la démo de bout en bout. Trois points à travailler avant le comité.", body: "Alfred,\n\nJ'ai regardé la démo de bout en bout. Le parcours de création de match est solide, la partie statistiques beaucoup moins.\n\nTrois points avant le comité de janvier :\n1. La saisie des événements doit tenir en deux gestes maximum sur mobile.\n2. Il manque une vue club, aujourd'hui tout est orienté équipe.\n3. Le discours commercial doit tenir en une phrase.\n\nOn en parle vendredi si tu veux.\n\nHedy", time: "08:47", day: 0, unread: true, starred: false, labels: ["PRODAY"], folder: "inbox" },
    { id: "m3", account: "perso", from: "France Travail", mail: "noreply@francetravail.fr", subject: "Votre allocation de décembre est versée", preview: "Le versement de 528,00 € a été effectué sur votre compte.", body: "Bonjour,\n\nNous vous informons que votre allocation pour le mois de décembre, d'un montant de 528,00 €, a été versée sur le compte que vous nous avez indiqué.\n\nVous pouvez consulter le détail de votre dossier depuis votre espace personnel.\n\nFrance Travail", time: "07:58", day: 0, unread: false, starred: false, labels: ["Administratif"], folder: "inbox" },
    { id: "m4", account: "pro", from: "Ross Bofeko Esaio", mail: "ross.bofeko@allianz.fr", subject: "Convention ProDay — éléments manquants", preview: "Il me manque le Kbis et l'attestation de vigilance pour finaliser le dossier.", body: "Bonjour Alfred,\n\nPour finaliser le dossier de convention, il me manque deux pièces :\n- l'extrait Kbis de moins de trois mois,\n- l'attestation de vigilance URSSAF.\n\nDès réception, je transmets au service juridique et nous pourrons fixer la date de démarrage.\n\nCordialement,\nRoss Bofeko Esaio", time: "Hier", day: 1, unread: false, starred: true, labels: ["PRODAY", "Juridique"], folder: "inbox" },
    { id: "m5", account: "perso", from: "Ania", mail: "ania.jopiere@outlook.fr", subject: "Mes questions pour demain", preview: "J'ai lu ta liste, il y a deux choses que je ne comprends pas sur le logement.", body: "Coucou,\n\nJ'ai lu ta liste, merci. Il y a deux choses que je ne comprends pas sur le logement : est-ce que je dois payer même si je dors ailleurs, et est-ce que la chambre est fermée pendant les vacances ?\n\nJe t'appelle ce soir.\n\nAnia", time: "Hier", day: 1, unread: false, starred: false, labels: ["Perso"], folder: "inbox" },
    { id: "m6", account: "perso", from: "Gojob", mail: "news@notification.gojob.com", subject: "Trois candidatures à compléter", preview: "Assistant de direction, gestionnaire RH et chargé de clientèle attendent votre profil complet.", body: "Bonjour Alfred,\n\nTrois de vos candidatures sont en attente de finalisation : assistant de direction à Évry-Courcouronnes, gestionnaire RH et chargé de clientèle à Moissy-Cramayel.\n\nComplétez votre profil pour figurer parmi les candidats prioritaires.\n\nGojob", time: "Hier", day: 1, unread: false, starred: false, labels: ["Emploi"], folder: "inbox" },
    { id: "m7", account: "pro", from: "Yohan Semedo", mail: "yohan.semedo@proday.fr", subject: "Trésorerie : facture LegalPlace passée", preview: "Le prélèvement de 36 € est bien passé, il reste 915 € sur le compte pro.", body: "Salut Alfred,\n\nLe prélèvement LegalPlace de 36 € est passé ce matin. Il reste 915,73 € sur le compte pro.\n\nOn tient jusqu'à la fin du mois si on ne lance rien d'autre. Je te propose de repousser le prestataire vidéo à février.\n\nYohan", time: "Hier", day: 1, unread: false, starred: false, labels: ["PRODAY", "Trésorerie"], folder: "inbox" },
    { id: "m8", account: "perso", from: "Spartan Boxing Club", mail: "contact@spartanboxing.fr", subject: "Cours technique déplacé à 18 h", preview: "Le cours de jeudi est décalé, la salle est occupée par la compétition.", body: "Bonjour Alfred,\n\nLe cours technique de jeudi est décalé à 18 h, la salle principale étant occupée par la préparation de la compétition.\n\nÀ demain,\nLe Spartan Boxing Club", time: "Hier", day: 1, unread: false, starred: false, labels: ["Sport"], folder: "inbox" },
    { id: "m9", account: "perso", from: "Domaine de la Dune", mail: "ladune@mairie-bordeaux.fr", subject: "Réponse automatique — établissement fermé", preview: "Le Domaine de la Dune est fermé du 12 décembre 2026 au 10 janvier 2027.", body: "Bonjour,\n\nLe Domaine de la Dune est fermé du samedi 12 décembre 2026 au dimanche 10 janvier 2027. Les demandes reçues pendant cette période seront traitées au retour.\n\nBien cordialement,\nLa permanence", time: "08:59", day: 0, unread: false, starred: false, labels: ["Voyage"], folder: "inbox" },
    { id: "m10", account: "perso", from: "Randstad", mail: "candidature@randstad.fr", subject: "Confirmation de candidature — deux offres", preview: "Votre candidature a bien été enregistrée pour hôte d'accueil standardiste et assistant.", body: "Bonjour Alfred,\n\nNous confirmons la réception de vos deux candidatures : hôte d'accueil standardiste à Bussy-Saint-Georges et assistant à Paris.\n\nUne conseillère reviendra vers vous si votre profil correspond.\n\nRandstad", time: "Lun.", day: 3, unread: false, starred: false, labels: ["Emploi"], folder: "inbox" },
    { id: "m11", account: "pro", from: "Pylot", mail: "noreply@pylot.io", subject: "Votre essai passe en formule équipe le 4 janvier", preview: "Le compte PRODAY sera facturé 49 € par mois à partir du 4 janvier.", body: "Bonjour,\n\nVotre essai se termine le 4 janvier 2027. À cette date, le compte PRODAY passera en formule équipe à 49 € par mois.\n\nVous pouvez modifier ou annuler depuis les réglages de facturation.\n\nPylot", time: "Lun.", day: 3, unread: false, starred: false, labels: ["PRODAY"], folder: "inbox" },
    { id: "m12", account: "perso", from: "Revolut", mail: "no-reply@revolut.com", subject: "Votre relevé de décembre est disponible", preview: "Le relevé couvrant le 1er au 15 décembre est prêt.", body: "Bonjour Alfred,\n\nVotre relevé pour la période du 1er au 15 décembre est disponible dans l'application.\n\nRevolut", time: "Lun.", day: 3, unread: false, starred: false, labels: ["Banque"], folder: "inbox" },
    { id: "m13", account: "perso", from: "Marie-Louise Jopiere", mail: "ml.jopiere@gmail.com", subject: "Merci pour les photos", preview: "Les photos du week-end sont superbes, surtout celle du marché.", body: "Bonjour Alfred,\n\nLes photos du week-end sont superbes, surtout celle du marché. Je les ai transmises à ta mère.\n\nÀ bientôt,\nMarie-Louise", time: "Dim.", day: 4, unread: false, starred: false, labels: ["Famille"], folder: "inbox" },
    { id: "m14", account: "pro", from: "Cabinet L'Ordinal", mail: "cabinet@l-ordinal.fr", subject: "CA3 de novembre corrigée à signer", preview: "La déclaration corrigée est prête, il reste la signature.", body: "Bonjour Alfred,\n\nLa CA3 de novembre corrigée est prête : chiffre d'affaires 80 € HT, TVA collectée 16 €, crédit de 14 € à reporter.\n\nIl reste votre signature électronique.\n\nLe cabinet", time: "Dim.", day: 4, unread: false, starred: false, labels: ["PRODAY", "Comptabilité"], folder: "inbox" }
  ],
  events: [
    { id: "e1", title: "Salle de sport", day: 0, start: "14:00", end: "15:00", kind: "perso", place: "Melun" },
    { id: "e2", title: "Appel Manpower Servon", day: 0, start: "16:00", end: "16:20", kind: "pro", place: "01 60 62 57 80" },
    { id: "e3", title: "Point ProDay avec Yohan", day: 1, start: "10:00", end: "11:00", kind: "pro", place: "Visioconférence" },
    { id: "e4", title: "Envoi des candidatures", day: 1, start: "09:00", end: "09:30", kind: "perso", place: "Automatique" },
    { id: "e5", title: "Entretien Ania — formateur", day: 1, start: "13:30", end: "14:30", kind: "perso", place: "Téléphone" },
    { id: "e6", title: "Salle de sport", day: 2, start: "10:00", end: "11:00", kind: "perso", place: "Melun" },
    { id: "e7", title: "Comité Pylot", day: 3, start: "11:00", end: "12:30", kind: "pro", place: "Station F" },
    { id: "e8", title: "Courses — sandwiches et Sanytol", day: 2, start: "17:00", end: "18:00", kind: "perso", place: "Action, Melun" },
    { id: "e9", title: "ProDay — match Villejuif", day: 4, start: "16:00", end: "17:00", kind: "perso", place: "Villejuif" },
    { id: "e10", title: "Signature CA3 novembre", day: 3, start: "09:00", end: "09:15", kind: "pro", place: "En ligne" }
  ],
  tasks: [
    { id: "t1", title: "Appeler Manpower Servon, demander Lina ou Carole", col: "today", due: "Aujourd'hui", tag: "Emploi" },
    { id: "t2", title: "Remplacer le CV de secours sur Randstad", col: "today", due: "Aujourd'hui", tag: "Emploi" },
    { id: "t3", title: "Compléter les trois candidatures Gojob", col: "today", due: "Aujourd'hui", tag: "Emploi" },
    { id: "t4", title: "Acheter pain, jambon, salade, sauces, Sanytol", col: "today", due: "Ce matin", tag: "Maison" },
    { id: "t5", title: "Envoyer Kbis et attestation URSSAF à Allianz", col: "week", due: "Vendredi", tag: "PRODAY" },
    { id: "t6", title: "Signer la CA3 de novembre", col: "week", due: "Vendredi", tag: "Comptabilité" },
    { id: "t7", title: "Préparer les trois points de la démo pour Hedy", col: "week", due: "Jeudi", tag: "PRODAY" },
    { id: "t8", title: "Répondre à Ania sur le logement", col: "week", due: "Ce soir", tag: "Perso" },
    { id: "t9", title: "Vérifier le contrat Pylot avant le 4 janvier", col: "later", due: "Avant le 4 janv.", tag: "PRODAY" },
    { id: "t10", title: "Repousser le prestataire vidéo à février", col: "later", due: "Janvier", tag: "Trésorerie" },
    { id: "t11", title: "Changer le mot de passe PayPal", col: "later", due: "Cette semaine", tag: "Sécurité" }
  ],
  transactions: [
    { id: "x1", label: "France Travail", cat: "Revenu", amount: 528.00, day: "17 déc." },
    { id: "x2", label: "LegalPlace", cat: "Abonnement", amount: -36.00, day: "15 déc." },
    { id: "x3", label: "Apple", cat: "Abonnement", amount: -3.99, day: "12 déc." },
    { id: "x4", label: "Uber Eats", cat: "Alimentation", amount: -25.50, day: "12 déc." },
    { id: "x5", label: "Spartan Boxing Club", cat: "Sport", amount: -35.00, day: "10 déc." },
    { id: "x6", label: "Virement épargne", cat: "Transfert", amount: -150.00, day: "08 déc." },
    { id: "x7", label: "GRAIDIIE.HAIR", cat: "Revenu", amount: 70.00, day: "06 déc." },
    { id: "x8", label: "Carrefour Market", cat: "Alimentation", amount: -62.40, day: "05 déc." },
    { id: "x9", label: "SNCF", cat: "Transport", amount: -48.00, day: "03 déc." },
    { id: "x10", label: "Pylot", cat: "Abonnement", amount: -49.00, day: "01 déc." }
  ],
  balance: 0.00,
  balancePro: 915.73,
  jobs: [
    { id: "j1", role: "Cariste CACES 3 expert", org: "Manpower — Réau", date: "14 déc.", status: "reply", statusLabel: "Intérêt confirmé" },
    { id: "j2", role: "Assistant administratif transport", org: "Manpower — Lieusaint", date: "14 déc.", status: "sent", statusLabel: "Envoyée" },
    { id: "j3", role: "Hôte d'accueil standardiste", org: "Randstad — Bussy", date: "14 déc.", status: "wait", statusLabel: "CV à remplacer" },
    { id: "j4", role: "Assistant de direction", org: "Gojob — Évry", date: "14 déc.", status: "wait", statusLabel: "À compléter" },
    { id: "j5", role: "Gestionnaire RH", org: "Gojob — Moissy", date: "14 déc.", status: "wait", statusLabel: "À compléter" },
    { id: "j6", role: "Hôte de caisse", org: "Gojob — Paris", date: "14 déc.", status: "no", statusLabel: "Écartée" },
    { id: "j7", role: "Préparateur de commandes", org: "Auchan — Serris", date: "11 déc.", status: "sent", statusLabel: "Envoyée" },
    { id: "j8", role: "Chargé d'accueil banque", org: "Manpower — Paris", date: "14 déc.", status: "sent", statusLabel: "Envoyée" }
  ]
};
