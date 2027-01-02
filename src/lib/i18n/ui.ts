import type { Locale } from "./types";

export interface UiDictionary {
  nav: {
    workspace: string;
    masteryBranches: string;
    overview: string;
    trees: string;
    dex: string;
    settings: string;
    openMenu: string;
    closeMenu: string;
    forHevy: string;
    demo: string;
    workoutsCount: (count: string) => string;
    lvShort: (level: number) => string;
  };
  footer: {
    disclaimer: string;
    disclaimerLong: string;
    methodology: string;
    privacy: string;
    github: string;
  };
  auth: {
    connectShort: string;
    connectFull: string;
    logOut: string;
    syncHevy: string;
    syncing: string;
    syncFailed: string;
  };
  tiers: {
    NONE: string;
    BRONZE: string;
    SILVER: string;
    GOLD: string;
    PLATINUM: string;
  };
  overview: {
    demoNoticeBefore: string;
    demoNoticeAfter: string;
    previewTrophyReveal: string;
    dismissDemoNotice: string;
    athleteSummaryAria: string;
    athleteLevel: string;
    trophiesEarned: string;
    ofDex: (pct: number) => string;
    workoutsSynced: string;
    dominantClass: string;
    totalXp: (xp: string) => string;
    nextUp: string;
    nextUpSubtitle: string;
    fullDex: string;
    recentMilestones: string;
    noMilestonesYet: string;
    branchMastery: string;
    openTrees: string;
    medalCabinet: string;
    earnedCount: (count: number) => string;
  };
  trees: {
    earnedRatio: (unlocked: number, total: number) => string;
    classLabel: string;
    secretTrophy: string;
    hidden: string;
    unlockedPath: string;
    lockedPath: string;
    selectNodeHint: string;
    inspectorAria: string;
    secretBadge: string;
    secretDefaultHint: string;
    maxTierReached: string;
    nextTarget: (formatted: string) => string;
    hiddenThresholdsNotice: string;
    workoutProof: string;
    xpEarned: string;
    communityRarity: string;
    ofLifters: (pct: string) => string;
    unranked: string;
    latestMilestone: string;
  };
  dex: {
    searchPlaceholder: string;
    searchAria: string;
    filterAria: string;
    filterAll: string;
    filterUnlocked: string;
    filterInProgress: string;
    filterLocked: string;
    filterFun: string;
    shownCount: (count: number) => string;
    sortBy: string;
    sortProgress: string;
    sortRarity: string;
    sortTier: string;
    colTrophy: string;
    colTier: string;
    colProgress: string;
    colXp: string;
    colRarity: string;
    noMatches: string;
    hiddenMilestone: string;
    hiddenUntilEarned: string;
  };
  share: {
    copied: string;
    share: string;
    openPublicProfile: string;
    exportCard: string;
    exportCardTitle: string;
    exportModalTitle: string;
    exportModalSubtitle: string;
    closeExportModal: string;
    formatStory: string;
    formatSquare: string;
    formatOg: string;
    renderingPng: string;
    previewFailed: string;
    privateExportNotice: string;
    copiedUrl: string;
    copyImageUrl: string;
    downloadPng: string;
  };
  reveal: {
    demoPreview: string;
    syncComplete: string;
    trophiesUnlocked: (count: number) => string;
    workoutsAnalyzed: (name: string, count: string) => string;
    closeReveal: string;
    assignedClass: string;
    levelLabel: (level: number) => string;
    totalXpLabel: string;
    topUnlocked: string;
    ofLiftersShort: (pct: number) => string;
    profilePrivateTitle: string;
    profilePrivateDesc: (username: string) => string;
    enabling: string;
    makePublic: string;
    publicEnabledAt: (username: string) => string;
    downloadStoryCard: string;
    exploreTrees: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageTitle: string;
    languageDescription: string;
    appearanceTitle: string;
    appearanceDescription: string;
    themeDark: string;
    themeDarkDesc: string;
    themeLight: string;
    themeLightDesc: string;
    visibilityTitle: string;
    visibilityDescription: string;
    visibilityPublic: string;
    visibilityPublicDesc: string;
    visibilityPrivate: string;
    visibilityPrivateDesc: string;
    publicLinkLabel: string;
    copyLink: string;
    openProfile: string;
    saving: string;
    visibilityError: string;
    demoAccountTitle: string;
    demoAccountDesc: string;
    dangerZoneTitle: string;
    dangerZoneDesc: string;
  };
  deleteAccount: {
    button: string;
    warning: string;
    confirm: string;
    deleting: string;
    cancel: string;
    failed: string;
  };
  theme: {
    groupAria: string;
    switchDark: string;
    switchLight: string;
  };
  publicProfile: {
    unavailableTitle: string;
    unavailableDesc: string;
    exploreLiftDex: string;
    loading: string;
  };
  dashboard: {
    loading: string;
  };
  common: {
    backToLiftDex: string;
    languageAria: string;
  };
}

export const UI_TRANSLATIONS: Record<Locale, UiDictionary> = {
  en: {
    nav: {
      workspace: "Workspace",
      masteryBranches: "Mastery branches",
      overview: "Overview",
      trees: "Mastery trees",
      dex: "Trophy dex",
      settings: "Settings",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      forHevy: "for Hevy",
      demo: "Demo",
      workoutsCount: (count) => `${count} workouts`,
      lvShort: (level) => `Lv. ${level}`,
    },
    footer: {
      disclaimer:
        "LiftDex is an independent companion for Hevy - not affiliated with, run, or endorsed by Hevy.",
      disclaimerLong:
        "LiftDex is an independent companion project built for Hevy Labs. It is not affiliated with, run, or endorsed by Hevy.",
      methodology: "Methodology",
      privacy: "Privacy & Data",
      github: "GitHub",
    },
    auth: {
      connectShort: "Connect",
      connectFull: "Connect with Hevy",
      logOut: "Log out",
      syncHevy: "Sync Hevy",
      syncing: "Syncing",
      syncFailed: "Sync failed",
    },
    tiers: {
      NONE: "Locked",
      BRONZE: "Bronze",
      SILVER: "Silver",
      GOLD: "Gold",
      PLATINUM: "Platinum",
    },
    overview: {
      demoNoticeBefore: "Viewing demo profile ",
      demoNoticeAfter:
        ". Connect your Hevy account with read-only OAuth to evaluate your own logbook.",
      previewTrophyReveal: "Preview Trophy Reveal",
      dismissDemoNotice: "Dismiss demo notice",
      athleteSummaryAria: "Athlete summary",
      athleteLevel: "Athlete level",
      trophiesEarned: "Trophies earned",
      ofDex: (pct) => `${pct}% of dex`,
      workoutsSynced: "Workouts synced",
      dominantClass: "Dominant class",
      totalXp: (xp) => `${xp} total XP`,
      nextUp: "Next up",
      nextUpSubtitle: "Milestones closest to their next tier threshold",
      fullDex: "Full dex",
      recentMilestones: "Recent milestones",
      noMilestonesYet: "No milestones recorded yet",
      branchMastery: "Branch mastery",
      openTrees: "Open trees",
      medalCabinet: "Medal cabinet",
      earnedCount: (count) => `${count} earned`,
    },
    trees: {
      earnedRatio: (unlocked, total) => `${unlocked}/${total} earned`,
      classLabel: "Class:",
      secretTrophy: "Secret trophy",
      hidden: "Hidden",
      unlockedPath: "Unlocked path",
      lockedPath: "Locked path",
      selectNodeHint: "Select a node to inspect thresholds",
      inspectorAria: "Milestone inspector",
      secretBadge: "Secret",
      secretDefaultHint: "Keep logging varied workouts to reveal this milestone.",
      maxTierReached: "Max tier reached",
      nextTarget: (formatted) => `Next: ${formatted}`,
      hiddenThresholdsNotice: "Thresholds stay hidden until the Bronze tier is earned",
      workoutProof: "Workout proof",
      xpEarned: "XP earned",
      communityRarity: "Community rarity",
      ofLifters: (pct) => `${pct}% of lifters`,
      unranked: "Unranked",
      latestMilestone: "Latest milestone",
    },
    dex: {
      searchPlaceholder: "Search trophies",
      searchAria: "Search trophies",
      filterAria: "Filter trophies",
      filterAll: "All",
      filterUnlocked: "Unlocked",
      filterInProgress: "In progress",
      filterLocked: "Locked",
      filterFun: "Fun & Secrets",
      shownCount: (count) => `${count} shown`,
      sortBy: "Sort by",
      sortProgress: "Progress",
      sortRarity: "Rarity",
      sortTier: "Tier",
      colTrophy: "Trophy",
      colTier: "Tier",
      colProgress: "Progress",
      colXp: "XP",
      colRarity: "Rarity",
      noMatches: "No trophies match this filter",
      hiddenMilestone: "Hidden milestone",
      hiddenUntilEarned: "Hidden until earned",
    },
    share: {
      copied: "Copied",
      share: "Share",
      openPublicProfile: "Open public profile",
      exportCard: "Export card",
      exportCardTitle: "Export Trophy Card PNG",
      exportModalTitle: "Export Trophy Card",
      exportModalSubtitle: "Download a shareable PNG for Stories, posts, or Discord",
      closeExportModal: "Close export modal",
      formatStory: "Story (9:16)",
      formatSquare: "Square (1:1)",
      formatOg: "Landscape (OG)",
      renderingPng: "Rendering PNG...",
      previewFailed: "Preview failed to load. You can still try downloading directly below.",
      privateExportNotice:
        "Your profile is private. Downloading works for your signed-in session; switch your profile to Public in Settings to share a direct image link.",
      copiedUrl: "Copied URL",
      copyImageUrl: "Copy image URL",
      downloadPng: "Download PNG",
    },
    reveal: {
      demoPreview: "Demo reveal preview",
      syncComplete: "Sync complete",
      trophiesUnlocked: (count) => `${count} trophies unlocked`,
      workoutsAnalyzed: (name, count) => `${name} · ${count} workouts analyzed`,
      closeReveal: "Close trophy reveal",
      assignedClass: "Assigned class",
      levelLabel: (level) => `Level ${level}`,
      totalXpLabel: "Total XP",
      topUnlocked: "Top unlocked trophies",
      ofLiftersShort: (pct) => `${pct}% of lifters`,
      profilePrivateTitle: "Your profile is private",
      profilePrivateDesc: (username) => `Opt in to unlock your shareable /u/${username} link.`,
      enabling: "Enabling...",
      makePublic: "Make public",
      publicEnabledAt: (username) => `Public profile enabled at /u/${username}`,
      downloadStoryCard: "Download Story Card (9:16)",
      exploreTrees: "Explore Mastery Trees",
    },
    settings: {
      title: "Preferences & account",
      subtitle: "Manage display language, theme, and profile privacy.",
      languageTitle: "Language",
      languageDescription: "Choose the interface and trophy catalog language.",
      appearanceTitle: "Appearance",
      appearanceDescription: "Switch between dark and light mode.",
      themeDark: "Dark",
      themeDarkDesc: "Low-glare dark workspace",
      themeLight: "Light",
      themeLightDesc: "High-contrast light workspace",
      visibilityTitle: "Profile visibility",
      visibilityDescription:
        "Control whether other lifters can view your Trophy Dex and generated Trophy Cards.",
      visibilityPublic: "Public",
      visibilityPublicDesc: "Anyone with your link can view your Trophy Dex and PNG cards.",
      visibilityPrivate: "Private",
      visibilityPrivateDesc: "Only your signed-in session can view your profile.",
      publicLinkLabel: "Public profile URL",
      copyLink: "Copy link",
      openProfile: "Open profile",
      saving: "Saving...",
      visibilityError: "Could not update profile visibility. Please try again.",
      demoAccountTitle: "Account visibility",
      demoAccountDesc:
        "Connect your Hevy account to configure public/private profile visibility and manage stored data.",
      dangerZoneTitle: "Account & data",
      dangerZoneDesc:
        "Permanently delete your LiftDex profile, encrypted tokens, and synced summaries.",
    },
    deleteAccount: {
      button: "Delete my account & data",
      warning:
        "This permanently deletes your LiftDex profile, encrypted Hevy tokens, synced workout summaries, body weight entries, and unlocked trophies. Your Hevy account itself is not affected.",
      confirm: "Confirm permanent deletion",
      deleting: "Deleting...",
      cancel: "Cancel",
      failed: "Failed to delete account",
    },
    theme: {
      groupAria: "Theme",
      switchDark: "Switch to dark theme",
      switchLight: "Switch to light theme",
    },
    publicProfile: {
      unavailableTitle: "Profile unavailable",
      unavailableDesc: "This LiftDex athlete profile is either private or does not exist.",
      exploreLiftDex: "Explore LiftDex",
      loading: "Loading public profile",
    },
    dashboard: {
      loading: "Loading LiftDex profile",
    },
    common: {
      backToLiftDex: "Back to LiftDex",
      languageAria: "Language",
    },
  },

  fr: {
    nav: {
      workspace: "Espace",
      masteryBranches: "Branches de maîtrise",
      overview: "Vue d'ensemble",
      trees: "Arbres de maîtrise",
      dex: "Trophy Dex",
      settings: "Paramètres",
      openMenu: "Ouvrir le menu de navigation",
      closeMenu: "Fermer le menu de navigation",
      forHevy: "pour Hevy",
      demo: "Démo",
      workoutsCount: (count) => `${count} séances`,
      lvShort: (level) => `Niv. ${level}`,
    },
    footer: {
      disclaimer:
        "LiftDex est un compagnon indépendant pour Hevy - non affilié, géré ou approuvé par Hevy.",
      disclaimerLong:
        "LiftDex est un projet compagnon indépendant conçu pour Hevy Labs. Il n'est ni affilié, ni géré, ni approuvé par Hevy.",
      methodology: "Méthodologie",
      privacy: "Confidentialité & Données",
      github: "GitHub",
    },
    auth: {
      connectShort: "Connexion",
      connectFull: "Connecter avec Hevy",
      logOut: "Déconnexion",
      syncHevy: "Synchroniser Hevy",
      syncing: "Synchronisation",
      syncFailed: "Échec de la synchronisation",
    },
    tiers: {
      NONE: "Verrouillé",
      BRONZE: "Bronze",
      SILVER: "Argent",
      GOLD: "Or",
      PLATINUM: "Platine",
    },
    overview: {
      demoNoticeBefore: "Aperçu du profil démo ",
      demoNoticeAfter:
        ". Connecte ton compte Hevy en lecture seule via OAuth pour évaluer ton propre historique.",
      previewTrophyReveal: "Aperçu du bilan trophées",
      dismissDemoNotice: "Masquer la bannière démo",
      athleteSummaryAria: "Résumé athlète",
      athleteLevel: "Niveau athlète",
      trophiesEarned: "Trophées obtenus",
      ofDex: (pct) => `${pct}% du dex`,
      workoutsSynced: "Séances synchronisées",
      dominantClass: "Classe dominante",
      totalXp: (xp) => `${xp} XP au total`,
      nextUp: "Prochains paliers",
      nextUpSubtitle: "Trophées les plus proches du palier suivant",
      fullDex: "Voir tout le dex",
      recentMilestones: "Paliers récents",
      noMilestonesYet: "Aucun palier enregistré pour le moment",
      branchMastery: "Maîtrise par branche",
      openTrees: "Ouvrir les arbres",
      medalCabinet: "Vitrine des médailles",
      earnedCount: (count) => `${count} obtenus`,
    },
    trees: {
      earnedRatio: (unlocked, total) => `${unlocked}/${total} obtenus`,
      classLabel: "Classe :",
      secretTrophy: "Trophée secret",
      hidden: "Masqué",
      unlockedPath: "Chemin débloqué",
      lockedPath: "Chemin verrouillé",
      selectNodeHint: "Sélectionne un nœud pour voir les paliers",
      inspectorAria: "Inspecteur de palier",
      secretBadge: "Secret",
      secretDefaultHint: "Continue d'enregistrer des séances variées pour révéler ce palier.",
      maxTierReached: "Palier max atteint",
      nextTarget: (formatted) => `Suivant : ${formatted}`,
      hiddenThresholdsNotice: "Les paliers restent masqués jusqu'au déblocage du Bronze",
      workoutProof: "Preuve d'entraînement",
      xpEarned: "XP gagnée",
      communityRarity: "Rareté communautaire",
      ofLifters: (pct) => `${pct}% des athlètes`,
      unranked: "Non classé",
      latestMilestone: "Dernier palier",
    },
    dex: {
      searchPlaceholder: "Rechercher un trophée",
      searchAria: "Rechercher un trophée",
      filterAria: "Filtrer les trophées",
      filterAll: "Tous",
      filterUnlocked: "Débloqués",
      filterInProgress: "En cours",
      filterLocked: "Verrouillés",
      filterFun: "Fun & Secrets",
      shownCount: (count) => `${count} ${count <= 1 ? "affiché" : "affichés"}`,
      sortBy: "Trier par",
      sortProgress: "Progression",
      sortRarity: "Rareté",
      sortTier: "Palier",
      colTrophy: "Trophée",
      colTier: "Palier",
      colProgress: "Progression",
      colXp: "XP",
      colRarity: "Rareté",
      noMatches: "Aucun trophée ne correspond à ce filtre",
      hiddenMilestone: "Palier secret",
      hiddenUntilEarned: "Masqué jusqu'au déblocage",
    },
    share: {
      copied: "Copié",
      share: "Partager",
      openPublicProfile: "Ouvrir le profil public",
      exportCard: "Exporter carte",
      exportCardTitle: "Exporter la carte trophées en PNG",
      exportModalTitle: "Exporter la carte trophées",
      exportModalSubtitle: "Télécharge un PNG partageable pour Stories, posts ou Discord",
      closeExportModal: "Fermer la fenêtre d'export",
      formatStory: "Story (9:16)",
      formatSquare: "Carré (1:1)",
      formatOg: "Paysage (OG)",
      renderingPng: "Génération du PNG...",
      previewFailed: "Impossible de charger l'aperçu. Tu peux quand même télécharger directement.",
      privateExportNotice:
        "Ton profil est privé. Le téléchargement fonctionne pour ta session ; passe ton profil en Public dans les Paramètres pour partager un lien direct.",
      copiedUrl: "Lien copié",
      copyImageUrl: "Copier l'URL image",
      downloadPng: "Télécharger PNG",
    },
    reveal: {
      demoPreview: "Aperçu du bilan démo",
      syncComplete: "Synchronisation terminée",
      trophiesUnlocked: (count) => `${count} trophées débloqués`,
      workoutsAnalyzed: (name, count) => `${name} · ${count} séances analysées`,
      closeReveal: "Fermer le bilan trophées",
      assignedClass: "Classe attribuée",
      levelLabel: (level) => `Niveau ${level}`,
      totalXpLabel: "XP totale",
      topUnlocked: "Meilleurs trophées débloqués",
      ofLiftersShort: (pct) => `${pct}% des athlètes`,
      profilePrivateTitle: "Ton profil est privé",
      profilePrivateDesc: (username) => `Active le mode public pour débloquer ton lien /u/${username}.`,
      enabling: "Activation...",
      makePublic: "Passer en public",
      publicEnabledAt: (username) => `Profil public activé sur /u/${username}`,
      downloadStoryCard: "Télécharger la Story (9:16)",
      exploreTrees: "Explorer les arbres de maîtrise",
    },
    settings: {
      title: "Préférences & compte",
      subtitle: "Gère la langue d'affichage, le thème et la confidentialité du profil.",
      languageTitle: "Langue",
      languageDescription: "Choisis la langue de l'interface et du catalogue de trophées.",
      appearanceTitle: "Apparence",
      appearanceDescription: "Bascule entre le mode sombre et le mode clair.",
      themeDark: "Sombre",
      themeDarkDesc: "Interface sombre reposante",
      themeLight: "Clair",
      themeLightDesc: "Interface claire à fort contraste",
      visibilityTitle: "Visibilité du compte",
      visibilityDescription:
        "Contrôle si les autres utilisateurs peuvent consulter ton Trophy Dex et tes cartes générées.",
      visibilityPublic: "Public",
      visibilityPublicDesc: "Toute personne disposant de ton lien peut voir ton Trophy Dex et tes cartes PNG.",
      visibilityPrivate: "Privé",
      visibilityPrivateDesc: "Seule ta session connectée peut consulter ton profil.",
      publicLinkLabel: "Lien du profil public",
      copyLink: "Copier le lien",
      openProfile: "Ouvrir le profil",
      saving: "Enregistrement...",
      visibilityError: "Impossible de mettre à jour la visibilité. Réessaie.",
      demoAccountTitle: "Visibilité du compte",
      demoAccountDesc:
        "Connecte ton compte Hevy pour régler la visibilité public/privé de ton profil et gérer tes données.",
      dangerZoneTitle: "Compte & données",
      dangerZoneDesc:
        "Supprime définitivement ton profil LiftDex, tes jetons chiffrés et tes résumés synchronisés.",
    },
    deleteAccount: {
      button: "Supprimer mon compte et mes données",
      warning:
        "Cette action supprime définitivement ton profil LiftDex, tes jetons Hevy chiffrés, tes résumés de séances, tes pesées et tes trophées débloqués. Ton compte Hevy n'est pas affecté.",
      confirm: "Confirmer la suppression définitive",
      deleting: "Suppression...",
      cancel: "Annuler",
      failed: "Échec de la suppression du compte",
    },
    theme: {
      groupAria: "Thème",
      switchDark: "Passer en thème sombre",
      switchLight: "Passer en thème clair",
    },
    publicProfile: {
      unavailableTitle: "Profil indisponible",
      unavailableDesc: "Ce profil athlète LiftDex est privé ou n'existe pas.",
      exploreLiftDex: "Explorer LiftDex",
      loading: "Chargement du profil public",
    },
    dashboard: {
      loading: "Chargement du profil LiftDex",
    },
    common: {
      backToLiftDex: "Retour à LiftDex",
      languageAria: "Langue",
    },
  },

  es: {
    nav: {
      workspace: "Espacio",
      masteryBranches: "Ramas de maestría",
      overview: "Resumen",
      trees: "Árboles de maestría",
      dex: "Trophy Dex",
      settings: "Ajustes",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú de navegación",
      forHevy: "para Hevy",
      demo: "Demo",
      workoutsCount: (count) => `${count} entrenos`,
      lvShort: (level) => `Nv. ${level}`,
    },
    footer: {
      disclaimer:
        "LiftDex es un compañero independiente para Hevy - no está afiliado, operado ni respaldado por Hevy.",
      disclaimerLong:
        "LiftDex es un proyecto compañero independiente creado para Hevy Labs. No está afiliado, operado ni respaldado por Hevy.",
      methodology: "Metodología",
      privacy: "Privacidad y Datos",
      github: "GitHub",
    },
    auth: {
      connectShort: "Conectar",
      connectFull: "Conectar con Hevy",
      logOut: "Cerrar sesión",
      syncHevy: "Sincronizar Hevy",
      syncing: "Sincronizando",
      syncFailed: "Error de sincronización",
    },
    tiers: {
      NONE: "Bloqueado",
      BRONZE: "Bronce",
      SILVER: "Plata",
      GOLD: "Oro",
      PLATINUM: "Platino",
    },
    overview: {
      demoNoticeBefore: "Viendo el perfil demo ",
      demoNoticeAfter:
        ". Conecta tu cuenta de Hevy con OAuth de solo lectura para evaluar tu propio historial.",
      previewTrophyReveal: "Ver resumen de trofeos",
      dismissDemoNotice: "Ocultar aviso demo",
      athleteSummaryAria: "Resumen del atleta",
      athleteLevel: "Nivel de atleta",
      trophiesEarned: "Trofeos ganados",
      ofDex: (pct) => `${pct}% del dex`,
      workoutsSynced: "Entrenos sincronizados",
      dominantClass: "Clase dominante",
      totalXp: (xp) => `${xp} XP totales`,
      nextUp: "Próximos hitos",
      nextUpSubtitle: "Trofeos más cercanos al siguiente nivel",
      fullDex: "Ver dex completo",
      recentMilestones: "Hitos recientes",
      noMilestonesYet: "Aún no hay hitos registrados",
      branchMastery: "Maestría por rama",
      openTrees: "Abrir árboles",
      medalCabinet: "Vitrina de medallas",
      earnedCount: (count) => `${count} ganados`,
    },
    trees: {
      earnedRatio: (unlocked, total) => `${unlocked}/${total} ganados`,
      classLabel: "Clase:",
      secretTrophy: "Trofeo secreto",
      hidden: "Oculto",
      unlockedPath: "Ruta desbloqueada",
      lockedPath: "Ruta bloqueada",
      selectNodeHint: "Selecciona un nodo para ver los umbrales",
      inspectorAria: "Inspector de hito",
      secretBadge: "Secreto",
      secretDefaultHint: "Sigue registrando entrenamientos variados para revelar este hito.",
      maxTierReached: "Nivel máximo alcanzado",
      nextTarget: (formatted) => `Siguiente: ${formatted}`,
      hiddenThresholdsNotice: "Los umbrales permanecen ocultos hasta ganar el nivel Bronce",
      workoutProof: "Prueba de entrenamiento",
      xpEarned: "XP ganada",
      communityRarity: "Rareza comunitaria",
      ofLifters: (pct) => `${pct}% de atletas`,
      unranked: "Sin clasificar",
      latestMilestone: "Último hito",
    },
    dex: {
      searchPlaceholder: "Buscar trofeos",
      searchAria: "Buscar trofeos",
      filterAria: "Filtrar trofeos",
      filterAll: "Todos",
      filterUnlocked: "Desbloqueados",
      filterInProgress: "En progreso",
      filterLocked: "Bloqueados",
      filterFun: "Diversión y Secretos",
      shownCount: (count) => `${count} ${count === 1 ? "mostrado" : "mostrados"}`,
      sortBy: "Ordenar por",
      sortProgress: "Progreso",
      sortRarity: "Rareza",
      sortTier: "Nivel",
      colTrophy: "Trofeo",
      colTier: "Nivel",
      colProgress: "Progreso",
      colXp: "XP",
      colRarity: "Rareza",
      noMatches: "Ningún trofeo coincide con este filtro",
      hiddenMilestone: "Hito secreto",
      hiddenUntilEarned: "Oculto hasta desbloquear",
    },
    share: {
      copied: "Copiado",
      share: "Compartir",
      openPublicProfile: "Abrir perfil público",
      exportCard: "Exportar tarjeta",
      exportCardTitle: "Exportar tarjeta de trofeos PNG",
      exportModalTitle: "Exportar tarjeta de trofeos",
      exportModalSubtitle: "Descarga un PNG para compartir en Stories, publicaciones o Discord",
      closeExportModal: "Cerrar ventana de exportación",
      formatStory: "Story (9:16)",
      formatSquare: "Cuadrado (1:1)",
      formatOg: "Horizontal (OG)",
      renderingPng: "Generando PNG...",
      previewFailed: "No se pudo cargar la vista previa. Aún puedes descargar directamente abajo.",
      privateExportNotice:
        "Tu perfil es privado. La descarga funciona en tu sesión; cambia tu perfil a Público en Ajustes para compartir un enlace directo.",
      copiedUrl: "URL copiada",
      copyImageUrl: "Copiar URL de imagen",
      downloadPng: "Descargar PNG",
    },
    reveal: {
      demoPreview: "Vista previa demo",
      syncComplete: "Sincronización completa",
      trophiesUnlocked: (count) => `${count} trofeos desbloqueados`,
      workoutsAnalyzed: (name, count) => `${name} · ${count} entrenos analizados`,
      closeReveal: "Cerrar resumen de trofeos",
      assignedClass: "Clase asignada",
      levelLabel: (level) => `Nivel ${level}`,
      totalXpLabel: "XP total",
      topUnlocked: "Mejores trofeos desbloqueados",
      ofLiftersShort: (pct) => `${pct}% de atletas`,
      profilePrivateTitle: "Tu perfil es privado",
      profilePrivateDesc: (username) => `Activa el modo público para desbloquear tu enlace /u/${username}.`,
      enabling: "Activando...",
      makePublic: "Hacer público",
      publicEnabledAt: (username) => `Perfil público activo en /u/${username}`,
      downloadStoryCard: "Descargar tarjeta Story (9:16)",
      exploreTrees: "Explorar árboles de maestría",
    },
    settings: {
      title: "Preferencias y cuenta",
      subtitle: "Gestiona el idioma, el tema y la privacidad de tu perfil.",
      languageTitle: "Idioma",
      languageDescription: "Elige el idioma de la interfaz y del catálogo de trofeos.",
      appearanceTitle: "Apariencia",
      appearanceDescription: "Cambia entre modo oscuro y modo claro.",
      themeDark: "Oscuro",
      themeDarkDesc: "Espacio oscuro con menos brillo",
      themeLight: "Claro",
      themeLightDesc: "Espacio claro de alto contraste",
      visibilityTitle: "Visibilidad de la cuenta",
      visibilityDescription:
        "Controla si otros atletas pueden ver tu Trophy Dex y tus tarjetas generadas.",
      visibilityPublic: "Público",
      visibilityPublicDesc: "Cualquiera con tu enlace puede ver tu Trophy Dex y tarjetas PNG.",
      visibilityPrivate: "Privado",
      visibilityPrivateDesc: "Solo tu sesión iniciada puede ver tu perfil.",
      publicLinkLabel: "URL del perfil público",
      copyLink: "Copiar enlace",
      openProfile: "Abrir perfil",
      saving: "Guardando...",
      visibilityError: "No se pudo actualizar la visibilidad. Inténtalo de nuevo.",
      demoAccountTitle: "Visibilidad de la cuenta",
      demoAccountDesc:
        "Conecta tu cuenta de Hevy para configurar la visibilidad pública/privada y gestionar tus datos.",
      dangerZoneTitle: "Cuenta y datos",
      dangerZoneDesc:
        "Elimina permanentemente tu perfil de LiftDex, tokens cifrados y resúmenes sincronizados.",
    },
    deleteAccount: {
      button: "Eliminar mi cuenta y datos",
      warning:
        "Esto elimina permanentemente tu perfil de LiftDex, tokens cifrados de Hevy, resúmenes de entrenamientos, registros de peso corporal y trofeos desbloqueados. Tu cuenta de Hevy no se ve afectada.",
      confirm: "Confirmar eliminación permanente",
      deleting: "Eliminando...",
      cancel: "Cancelar",
      failed: "No se pudo eliminar la cuenta",
    },
    theme: {
      groupAria: "Tema",
      switchDark: "Cambiar a tema oscuro",
      switchLight: "Cambiar a tema claro",
    },
    publicProfile: {
      unavailableTitle: "Perfil no disponible",
      unavailableDesc: "Este perfil de atleta LiftDex es privado o no existe.",
      exploreLiftDex: "Explorar LiftDex",
      loading: "Cargando perfil público",
    },
    dashboard: {
      loading: "Cargando perfil LiftDex",
    },
    common: {
      backToLiftDex: "Volver a LiftDex",
      languageAria: "Idioma",
    },
  },

  de: {
    nav: {
      workspace: "Bereich",
      masteryBranches: "Meisterschaftszweige",
      overview: "Übersicht",
      trees: "Meisterschaftsbäume",
      dex: "Trophy Dex",
      settings: "Einstellungen",
      openMenu: "Navigationsmenü öffnen",
      closeMenu: "Navigationsmenü schließen",
      forHevy: "für Hevy",
      demo: "Demo",
      workoutsCount: (count) => `${count} Workouts`,
      lvShort: (level) => `Lv. ${level}`,
    },
    footer: {
      disclaimer:
        "LiftDex ist ein unabhängiger Begleiter für Hevy - nicht mit Hevy verbunden, betrieben oder unterstützt.",
      disclaimerLong:
        "LiftDex ist ein unabhängiges Begleitprojekt für Hevy Labs. Es ist nicht mit Hevy verbunden, wird nicht von Hevy betrieben oder unterstützt.",
      methodology: "Methodik",
      privacy: "Datenschutz",
      github: "GitHub",
    },
    auth: {
      connectShort: "Verbinden",
      connectFull: "Mit Hevy verbinden",
      logOut: "Abmelden",
      syncHevy: "Hevy synchronisieren",
      syncing: "Synchronisiere",
      syncFailed: "Synchronisierung fehlgeschlagen",
    },
    tiers: {
      NONE: "Gesperrt",
      BRONZE: "Bronze",
      SILVER: "Silber",
      GOLD: "Gold",
      PLATINUM: "Platin",
    },
    overview: {
      demoNoticeBefore: "Demo-Profil ansehen: ",
      demoNoticeAfter:
        ". Verbinde dein Hevy-Konto per schreibgeschütztem OAuth, um dein eigenes Logbuch auszuwerten.",
      previewTrophyReveal: "Trophäen-Vorschau",
      dismissDemoNotice: "Demo-Hinweis schließen",
      athleteSummaryAria: "Athleten-Übersicht",
      athleteLevel: "Athleten-Level",
      trophiesEarned: "Erhaltene Trophäen",
      ofDex: (pct) => `${pct}% des Dex`,
      workoutsSynced: "Synchronisierte Workouts",
      dominantClass: "Dominante Klasse",
      totalXp: (xp) => `${xp} Gesamt-XP`,
      nextUp: "Als Nächstes",
      nextUpSubtitle: "Meilensteine am nächsten an der nächsten Stufe",
      fullDex: "Gesamter Dex",
      recentMilestones: "Neueste Meilensteine",
      noMilestonesYet: "Noch keine Meilensteine erfasst",
      branchMastery: "Zweig-Meisterschaft",
      openTrees: "Bäume öffnen",
      medalCabinet: "Medaillenschrank",
      earnedCount: (count) => `${count} erhalten`,
    },
    trees: {
      earnedRatio: (unlocked, total) => `${unlocked}/${total} erhalten`,
      classLabel: "Klasse:",
      secretTrophy: "Geheime Trophäe",
      hidden: "Verborgen",
      unlockedPath: "Freigeschalteter Pfad",
      lockedPath: "Gesperrter Pfad",
      selectNodeHint: "Knoten auswählen, um Schwellenwerte zu prüfen",
      inspectorAria: "Meilenstein-Inspektor",
      secretBadge: "Geheim",
      secretDefaultHint: "Logge weiter abwechslungsreiche Workouts, um diesen Meilenstein zu enthüllen.",
      maxTierReached: "Höchste Stufe erreicht",
      nextTarget: (formatted) => `Nächste: ${formatted}`,
      hiddenThresholdsNotice: "Schwellenwerte bleiben bis zur Bronze-Stufe verborgen",
      workoutProof: "Workout-Nachweis",
      xpEarned: "Erhaltene XP",
      communityRarity: "Community-Seltenheit",
      ofLifters: (pct) => `${pct}% der Athleten`,
      unranked: "Nicht eingestuft",
      latestMilestone: "Letzter Meilenstein",
    },
    dex: {
      searchPlaceholder: "Trophäen suchen",
      searchAria: "Trophäen suchen",
      filterAria: "Trophäen filtern",
      filterAll: "Alle",
      filterUnlocked: "Freigeschaltet",
      filterInProgress: "In Arbeit",
      filterLocked: "Gesperrt",
      filterFun: "Spaß & Geheimnisse",
      shownCount: (count) => `${count} angezeigt`,
      sortBy: "Sortieren nach",
      sortProgress: "Fortschritt",
      sortRarity: "Seltenheit",
      sortTier: "Stufe",
      colTrophy: "Trophäe",
      colTier: "Stufe",
      colProgress: "Fortschritt",
      colXp: "XP",
      colRarity: "Seltenheit",
      noMatches: "Keine Trophäen für diesen Filter",
      hiddenMilestone: "Geheimer Meilenstein",
      hiddenUntilEarned: "Bis zum Freischalten verborgen",
    },
    share: {
      copied: "Kopiert",
      share: "Teilen",
      openPublicProfile: "Öffentliches Profil öffnen",
      exportCard: "Karte exportieren",
      exportCardTitle: "Trophäenkarte als PNG exportieren",
      exportModalTitle: "Trophäenkarte exportieren",
      exportModalSubtitle: "Lade ein PNG für Stories, Posts oder Discord herunter",
      closeExportModal: "Export-Dialog schließen",
      formatStory: "Story (9:16)",
      formatSquare: "Quadrat (1:1)",
      formatOg: "Querformat (OG)",
      renderingPng: "PNG wird gerendert...",
      previewFailed: "Vorschau konnte nicht geladen werden. Du kannst trotzdem unten direkt herunterladen.",
      privateExportNotice:
        "Dein Profil ist privat. Der Download funktioniert in deiner Sitzung; stelle dein Profil in den Einstellungen auf Öffentlich, um einen direkten Bildlink zu teilen.",
      copiedUrl: "URL kopiert",
      copyImageUrl: "Bild-URL kopieren",
      downloadPng: "PNG herunterladen",
    },
    reveal: {
      demoPreview: "Demo-Vorschau",
      syncComplete: "Synchronisierung abgeschlossen",
      trophiesUnlocked: (count) => `${count} Trophäen freigeschaltet`,
      workoutsAnalyzed: (name, count) => `${name} · ${count} Workouts analysiert`,
      closeReveal: "Trophäen-Übersicht schließen",
      assignedClass: "Zugewiesene Klasse",
      levelLabel: (level) => `Level ${level}`,
      totalXpLabel: "Gesamt-XP",
      topUnlocked: "Top freigeschaltete Trophäen",
      ofLiftersShort: (pct) => `${pct}% der Athleten`,
      profilePrivateTitle: "Dein Profil ist privat",
      profilePrivateDesc: (username) => `Aktiviere den öffentlichen Modus für deinen /u/${username}-Link.`,
      enabling: "Aktiviere...",
      makePublic: "Öffentlich machen",
      publicEnabledAt: (username) => `Öffentliches Profil aktiv unter /u/${username}`,
      downloadStoryCard: "Story-Karte laden (9:16)",
      exploreTrees: "Meisterschaftsbäume erkunden",
    },
    settings: {
      title: "Einstellungen & Konto",
      subtitle: "Verwalte Anzeigesprache, Design und Profil-Sichtbarkeit.",
      languageTitle: "Sprache",
      languageDescription: "Wähle die Sprache für Oberfläche und Trophäenkatalog.",
      appearanceTitle: "Erscheinungsbild",
      appearanceDescription: "Zwischen Dunkel- und Hellmodus wechseln.",
      themeDark: "Dunkel",
      themeDarkDesc: "Augenschonender dunkler Modus",
      themeLight: "Hell",
      themeLightDesc: "Kontrastreicher heller Modus",
      visibilityTitle: "Profil-Sichtbarkeit",
      visibilityDescription:
        "Lege fest, ob andere deinen Trophy Dex und generierte Trophäenkarten sehen dürfen.",
      visibilityPublic: "Öffentlich",
      visibilityPublicDesc: "Jeder mit deinem Link kann deinen Trophy Dex und PNG-Karten sehen.",
      visibilityPrivate: "Privat",
      visibilityPrivateDesc: "Nur deine angemeldete Sitzung kann dein Profil sehen.",
      publicLinkLabel: "Öffentliche Profil-URL",
      copyLink: "Link kopieren",
      openProfile: "Profil öffnen",
      saving: "Speichern...",
      visibilityError: "Sichtbarkeit konnte nicht aktualisiert werden. Bitte erneut versuchen.",
      demoAccountTitle: "Kontosichtbarkeit",
      demoAccountDesc:
        "Verbinde dein Hevy-Konto, um die Sichtbarkeit (öffentlich/privat) und gespeicherte Daten zu verwalten.",
      dangerZoneTitle: "Konto & Daten",
      dangerZoneDesc:
        "Lösche dein LiftDex-Profil, verschlüsselte Tokens und synchronisierte Zusammenfassungen dauerhaft.",
    },
    deleteAccount: {
      button: "Konto & Daten löschen",
      warning:
        "Dadurch werden dein LiftDex-Profil, verschlüsselte Hevy-Tokens, synchronisierte Workout-Zusammenfassungen, Körpergewichtseinträge und freigeschaltete Trophäen dauerhaft gelöscht. Dein Hevy-Konto bleibt unberührt.",
      confirm: "Dauerhaftes Löschen bestätigen",
      deleting: "Wird gelöscht...",
      cancel: "Abbrechen",
      failed: "Konto konnte nicht gelöscht werden",
    },
    theme: {
      groupAria: "Design",
      switchDark: "Zum dunklen Design wechseln",
      switchLight: "Zum hellen Design wechseln",
    },
    publicProfile: {
      unavailableTitle: "Profil nicht verfügbar",
      unavailableDesc: "Dieses LiftDex-Athletenprofil ist privat oder existiert nicht.",
      exploreLiftDex: "LiftDex erkunden",
      loading: "Öffentliches Profil wird geladen",
    },
    dashboard: {
      loading: "LiftDex-Profil wird geladen",
    },
    common: {
      backToLiftDex: "Zurück zu LiftDex",
      languageAria: "Sprache",
    },
  },
};
