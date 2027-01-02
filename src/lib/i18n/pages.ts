import type { Locale } from "./types";

export interface MethodologyCopy {
  kicker: string;
  title: string;
  introBefore: string;
  introAfter: string;
  s1Title: string;
  s1Body: string;
  colTier: string;
  colXpGranted: string;
  colCumulativeXp: string;
  s2Title: string;
  s2BodyBefore: string;
  s2BodyAfter: string;
  s2FootnoteBefore: string;
  s2FootnoteAfter: string;
  s3Title: string;
  s3BodyBefore: string;
  s3BodyAfter: string;
  s3WarmupBefore: string;
  s3WarmupAfter: string;
  s4Title: string;
  s4Body: string;
}

export interface PrivacyCopy {
  kicker: string;
  title: string;
  intro: string;
  s1Title: string;
  s1Body: string;
  s2Title: string;
  s2Body: string;
  s2Bullets: [string, string, string, string];
  s2Closing: string;
  s3Title: string;
  s3Bullets: [string, string, string, string];
  s4Title: string;
  s4Before: string;
  s4Strong: string;
  s4After: string;
  s5Title: string;
  s5SignedOut: string;
  s5SignedIn: string;
  s5Checking: string;
}

export const METHODOLOGY_TRANSLATIONS: Record<Locale, MethodologyCopy> = {
  en: {
    kicker: "METHODOLOGY",
    title: "How achievements, XP, and rarity work",
    introBefore:
      "Every number in LiftDex comes from a 100% deterministic TypeScript rule engine with zero AI/LLM scoring or black-box estimates. All evaluation logic is open source under ",
    introAfter: ".",
    s1Title: "1. 39 achievements across 5 branches",
    s1Body:
      "Each trophy tracks a single measurable training metric across four progressive tiers: Bronze, Silver, Gold, and Platinum (156 total milestones). Re-running the engine on the same workout history always yields the exact same tiers and XP.",
    colTier: "Tier",
    colXpGranted: "XP granted",
    colCumulativeXp: "Cumulative XP",
    s2Title: "2. Leveling curve & RPG classes",
    s2BodyBefore: "Athletes start at Level 1 with 0 XP. Each subsequent level requires ",
    s2BodyAfter:
      " XP (for example, Level 2 at 250 XP, Level 3 at 650 XP total). When total XP is above 0, the branch with the highest earned XP assigns your RPG class:",
    s2FootnoteBefore: "Athletes with 0 XP default to ",
    s2FootnoteAfter: ".",
    s3Title: "3. Multi-language workout parsing",
    s3BodyBefore: "Strength milestones for the Big 3 match official language-independent Hevy ",
    s3BodyAfter: " values first, with multilingual title fallbacks (EN/FR/ES):",
    s3WarmupBefore:
      "Warmup sets are excluded from strength checks, and logged weight sets must record ",
    s3WarmupAfter: ".",
    s4Title: "4. Community rarity formula",
    s4Body:
      "Each trophy displays the percentage of connected LiftDex accounts that have unlocked at least Bronze tier, computed from aggregate counts only:",
  },
  fr: {
    kicker: "MÉTHODOLOGIE",
    title: "Fonctionnement des trophées, de l'XP et de la rareté",
    introBefore:
      "Chaque chiffre de LiftDex provient d'un moteur de règles TypeScript 100 % déterministe, sans notation IA/LLM ni estimation opaque. Toute la logique d'évaluation est open source dans ",
    introAfter: ".",
    s1Title: "1. 39 trophées répartis en 5 branches",
    s1Body:
      "Chaque trophée suit une métrique mesurable sur quatre paliers progressifs : Bronze, Argent, Or et Platine (156 jalons au total). Relancer le moteur sur le même historique produit toujours exactement les mêmes paliers et la même XP.",
    colTier: "Palier",
    colXpGranted: "XP accordée",
    colCumulativeXp: "XP cumulée",
    s2Title: "2. Courbe de niveau et classes RPG",
    s2BodyBefore:
      "Chaque athlète commence au niveau 1 avec 0 XP. Chaque niveau suivant demande ",
    s2BodyAfter:
      " XP (par exemple, niveau 2 à 250 XP, niveau 3 à 650 XP cumulés). Dès que l'XP totale dépasse 0, la branche ayant généré le plus d'XP attribue ta classe RPG :",
    s2FootnoteBefore: "Les profils à 0 XP reçoivent par défaut la classe ",
    s2FootnoteAfter: ".",
    s3Title: "3. Analyse multilingue des séances",
    s3BodyBefore:
      "Les paliers de force du Big 3 utilisent d'abord les identifiants officiels Hevy indépendants de la langue ",
    s3BodyAfter: ", avec repli sur les titres multilingues (EN/FR/ES) :",
    s3WarmupBefore:
      "Les séries d'échauffement sont exclues des calculs de force, et les séries chargées doivent enregistrer ",
    s3WarmupAfter: ".",
    s4Title: "4. Formule de rareté communautaire",
    s4Body:
      "Chaque trophée affiche le pourcentage de comptes LiftDex connectés ayant débloqué au moins le palier Bronze, calculé uniquement à partir de compteurs agrégés :",
  },
  es: {
    kicker: "METODOLOGÍA",
    title: "Cómo funcionan los trofeos, la XP y la rareza",
    introBefore:
      "Cada cifra en LiftDex proviene de un motor de reglas TypeScript 100 % determinista, sin puntuación de IA/LLM ni estimaciones opacas. Toda la lógica es open source en ",
    introAfter: ".",
    s1Title: "1. 39 trofeos en 5 ramas",
    s1Body:
      "Cada trofeo mide una métrica concreta en cuatro niveles progresivos: Bronce, Plata, Oro y Platino (156 hitos en total). Volver a ejecutar el motor sobre el mismo historial produce siempre los mismos niveles y XP.",
    colTier: "Nivel",
    colXpGranted: "XP otorgada",
    colCumulativeXp: "XP acumulada",
    s2Title: "2. Curva de nivel y clases RPG",
    s2BodyBefore: "Los atletas comienzan en el nivel 1 con 0 XP. Cada nivel siguiente requiere ",
    s2BodyAfter:
      " XP (por ejemplo, nivel 2 con 250 XP, nivel 3 con 650 XP en total). Cuando la XP total supera 0, la rama con más XP ganada asigna tu clase RPG:",
    s2FootnoteBefore: "Los atletas con 0 XP reciben por defecto ",
    s2FootnoteAfter: ".",
    s3Title: "3. Análisis multilingüe de entrenamientos",
    s3BodyBefore:
      "Los hitos de fuerza del Big 3 usan primero los identificadores oficiales de Hevy independientes del idioma ",
    s3BodyAfter: ", con respaldo por títulos multilingües (EN/FR/ES):",
    s3WarmupBefore:
      "Las series de calentamiento se excluyen de los cálculos de fuerza y las series con carga deben registrar ",
    s3WarmupAfter: ".",
    s4Title: "4. Fórmula de rareza comunitaria",
    s4Body:
      "Cada trofeo muestra el porcentaje de cuentas conectadas en LiftDex que han desbloqueado al menos el nivel Bronce, calculado solo a partir de conteos agregados:",
  },
  de: {
    kicker: "METHODIK",
    title: "Wie Trophäen, XP und Seltenheit funktionieren",
    introBefore:
      "Jede Zahl in LiftDex stammt aus einer 100 % deterministischen TypeScript-Regel-Engine ohne KI-/LLM-Bewertung oder Blackbox-Schätzungen. Die gesamte Logik ist Open Source unter ",
    introAfter: ".",
    s1Title: "1. 39 Trophäen in 5 Zweigen",
    s1Body:
      "Jede Trophäe misst eine konkrete Trainingskennzahl über vier Stufen: Bronze, Silber, Gold und Platin (156 Meilensteine insgesamt). Eine erneute Auswertung derselben Historie liefert immer exakt dieselben Stufen und XP.",
    colTier: "Stufe",
    colXpGranted: "XP erhalten",
    colCumulativeXp: "Gesamt-XP",
    s2Title: "2. Level-Kurve & RPG-Klassen",
    s2BodyBefore: "Athleten starten auf Level 1 mit 0 XP. Jedes weitere Level erfordert ",
    s2BodyAfter:
      " XP (z. B. Level 2 bei 250 XP, Level 3 bei 650 Gesamt-XP). Sobald die Gesamt-XP über 0 liegt, bestimmt der Zweig mit den meisten XP deine RPG-Klasse:",
    s2FootnoteBefore: "Athleten mit 0 XP starten standardmäßig als ",
    s2FootnoteAfter: ".",
    s3Title: "3. Mehrsprachige Workout-Auswertung",
    s3BodyBefore:
      "Kraft-Meilensteine für die Big 3 prüfen zuerst offizielle sprachunabhängige Hevy-",
    s3BodyAfter: "-Werte, mit mehrsprachigem Titel-Fallback (EN/FR/ES):",
    s3WarmupBefore:
      "Aufwärmsätze werden bei Kraftprüfungen ausgeschlossen und geloggte Gewichtssätze müssen ",
    s3WarmupAfter: " erfassen.",
    s4Title: "4. Community-Seltenheitsformel",
    s4Body:
      "Jede Trophäe zeigt den Prozentsatz verbundener LiftDex-Konten mit mindestens Bronze-Stufe, berechnet ausschließlich aus aggregierten Zählern:",
  },
};

export const PRIVACY_TRANSLATIONS: Record<Locale, PrivacyCopy> = {
  en: {
    kicker: "PRIVACY & DATA",
    title: "Privacy, security, and your data",
    intro:
      "LiftDex is designed around strict read-only access, private-by-default profiles, and full user control over stored data.",
    s1Title: "1. Strictly read-only Hevy OAuth scopes",
    s1Body:
      "LiftDex never writes, edits, or deletes anything in your Hevy account. During sign-in, it requests only four read-only permissions:",
    s2Title: "2. Why data is stored in PostgreSQL",
    s2Body:
      "To avoid repeatedly scanning your full workout history and hitting API rate limits, LiftDex stores normalized workout summaries, body weight entries, and computed achievement tiers in PostgreSQL. This enables four features:",
    s2Bullets: [
      "Aggregate, anonymized community rarity percentages per trophy.",
      "Incremental synchronization via Hevy's workout events endpoint.",
      "Real-time updates via HMAC-SHA256 verified workout.created webhooks.",
      "Optional shareable public Trophy Dex pages and PNG cards.",
    ],
    s2Closing:
      "Your workout data is never sold, never shared with third parties, and never used to train AI or machine learning models.",
    s3Title: "3. Security controls",
    s3Bullets: [
      "Hevy OAuth access and refresh tokens are encrypted at rest with AES-256-GCM.",
      "Single-use refresh tokens are rotated atomically when expired.",
      "Sessions use signed, HttpOnly, SameSite=Lax cookies (Secure in production).",
      "Incoming Hevy webhooks are verified with HMAC-SHA256 signatures.",
    ],
    s4Title: "4. Private by default (explicit opt-in)",
    s4Before: "Every newly connected LiftDex profile starts ",
    s4Strong: "private by default",
    s4After:
      ". Other users cannot view your Trophy Dex, profile link, or generated Trophy Card images unless you explicitly switch your profile to Public. You can toggle back to Private at any time from Settings.",
    s5Title: "5. Delete your data & revoke access",
    s5SignedOut:
      "You are not currently signed in. When connected with Hevy, return to this page or open Settings at any time to permanently delete all stored LiftDex data in one click. You can also revoke LiftDex access directly from your Hevy account settings.",
    s5SignedIn:
      "You are currently signed in. Deleting your account removes your profile, encrypted OAuth tokens, synced workout records, body weight entries, and trophy progress immediately and recalculates aggregate community rarity stats.",
    s5Checking: "Checking session...",
  },
  fr: {
    kicker: "CONFIDENTIALITÉ & DONNÉES",
    title: "Confidentialité, sécurité et tes données",
    intro:
      "LiftDex est conçu autour d'un accès strictement en lecture seule, de profils privés par défaut et d'un contrôle total sur tes données.",
    s1Title: "1. Permissions Hevy OAuth strictement en lecture seule",
    s1Body:
      "LiftDex n'écrit, ne modifie et ne supprime jamais rien sur ton compte Hevy. Lors de la connexion, seules quatre permissions en lecture seule sont demandées :",
    s2Title: "2. Pourquoi les données sont stockées dans PostgreSQL",
    s2Body:
      "Pour éviter de rescanner tout ton historique à chaque visite et de saturer les limites de l'API, LiftDex enregistre des résumés normalisés de séances, des pesées et les paliers calculés dans PostgreSQL. Cela permet quatre fonctionnalités :",
    s2Bullets: [
      "Pourcentages de rareté communautaire agrégés et anonymisés par trophée.",
      "Synchronisation incrémentale via l'endpoint d'événements Hevy.",
      "Mises à jour en temps réel via les webhooks workout.created vérifiés en HMAC-SHA256.",
      "Pages Trophy Dex publiques et cartes PNG partageables sur opt-in.",
    ],
    s2Closing:
      "Tes données d'entraînement ne sont jamais vendues, jamais partagées avec des tiers et jamais utilisées pour entraîner des modèles d'IA.",
    s3Title: "3. Mesures de sécurité",
    s3Bullets: [
      "Les jetons OAuth Hevy (accès et rafraîchissement) sont chiffrés au repos en AES-256-GCM.",
      "Les jetons de rafraîchissement à usage unique sont renouvelés de manière atomique à expiration.",
      "Les sessions utilisent des cookies signés HttpOnly, SameSite=Lax (Secure en production).",
      "Les webhooks Hevy entrants sont vérifiés par signature HMAC-SHA256.",
    ],
    s4Title: "4. Privé par défaut (activation explicite)",
    s4Before: "Tout nouveau profil LiftDex connecté démarre ",
    s4Strong: "privé par défaut",
    s4After:
      ". Personne ne peut consulter ton Trophy Dex, ton lien de profil ni tes cartes générées tant que tu n'actives pas explicitement le mode Public. Tu peux repasser en Privé à tout moment depuis les Paramètres.",
    s5Title: "5. Supprimer tes données et révoquer l'accès",
    s5SignedOut:
      "Tu n'es pas connecté actuellement. Une fois connecté avec Hevy, reviens sur cette page ou ouvre les Paramètres à tout moment pour supprimer définitivement toutes les données LiftDex en un clic. Tu peux aussi révoquer l'accès directement depuis les réglages de ton compte Hevy.",
    s5SignedIn:
      "Tu es actuellement connecté. La suppression de ton compte efface immédiatement ton profil, tes jetons OAuth chiffrés, tes résumés de séances, tes pesées et ta progression de trophées, puis recalcule les statistiques agrégées de rareté.",
    s5Checking: "Vérification de la session...",
  },
  es: {
    kicker: "PRIVACIDAD Y DATOS",
    title: "Privacidad, seguridad y tus datos",
    intro:
      "LiftDex está diseñado con acceso estrictamente de solo lectura, perfiles privados por defecto y control total sobre tus datos almacenados.",
    s1Title: "1. Permisos OAuth de Hevy estrictamente de solo lectura",
    s1Body:
      "LiftDex nunca escribe, edita ni elimina nada en tu cuenta de Hevy. Al iniciar sesión, solo solicita cuatro permisos de solo lectura:",
    s2Title: "2. Por qué se almacenan datos en PostgreSQL",
    s2Body:
      "Para evitar escanear repetidamente todo tu historial y superar los límites de la API, LiftDex guarda resúmenes normalizados de entrenamientos, registros de peso corporal y niveles calculados en PostgreSQL. Esto habilita cuatro funciones:",
    s2Bullets: [
      "Porcentajes agregados y anonimizados de rareza comunitaria por trofeo.",
      "Sincronización incremental mediante el endpoint de eventos de Hevy.",
      "Actualizaciones en tiempo real mediante webhooks workout.created verificados con HMAC-SHA256.",
      "Páginas públicas opcionales de Trophy Dex y tarjetas PNG para compartir.",
    ],
    s2Closing:
      "Tus datos de entrenamiento nunca se venden, nunca se comparten con terceros y nunca se usan para entrenar modelos de IA.",
    s3Title: "3. Controles de seguridad",
    s3Bullets: [
      "Los tokens OAuth de Hevy se cifran en reposo con AES-256-GCM.",
      "Los refresh tokens de un solo uso se rotan de forma atómica al expirar.",
      "Las sesiones usan cookies firmadas HttpOnly, SameSite=Lax (Secure en producción).",
      "Los webhooks entrantes de Hevy se verifican con firmas HMAC-SHA256.",
    ],
    s4Title: "4. Privado por defecto (activación explícita)",
    s4Before: "Todo perfil recién conectado en LiftDex comienza ",
    s4Strong: "privado por defecto",
    s4After:
      ". Otros usuarios no pueden ver tu Trophy Dex, tu enlace ni tus tarjetas generadas salvo que cambies explícitamente tu perfil a Público. Puedes volver a Privado en cualquier momento desde Ajustes.",
    s5Title: "5. Elimina tus datos y revoca el acceso",
    s5SignedOut:
      "No has iniciado sesión actualmente. Cuando te conectes con Hevy, vuelve a esta página o abre Ajustes en cualquier momento para eliminar permanentemente todos tus datos de LiftDex en un clic. También puedes revocar el acceso desde los ajustes de tu cuenta de Hevy.",
    s5SignedIn:
      "Actualmente tienes sesión iniciada. Eliminar tu cuenta borra de inmediato tu perfil, tokens OAuth cifrados, resúmenes de entrenamientos, registros de peso corporal y progreso de trofeos, y recalcula las estadísticas agregadas de rareza.",
    s5Checking: "Comprobando sesión...",
  },
  de: {
    kicker: "DATENSCHUTZ",
    title: "Datenschutz, Sicherheit und deine Daten",
    intro:
      "LiftDex basiert auf striktem Lesezugriff, standardmäßig privaten Profilen und voller Kontrolle über gespeicherte Daten.",
    s1Title: "1. Strikt schreibgeschützte Hevy-OAuth-Scopes",
    s1Body:
      "LiftDex schreibt, ändert oder löscht niemals etwas in deinem Hevy-Konto. Bei der Anmeldung werden nur vier Lese-Berechtigungen angefordert:",
    s2Title: "2. Warum Daten in PostgreSQL gespeichert werden",
    s2Body:
      "Um nicht wiederholt deine gesamte Trainingshistorie abzufragen und API-Limits zu treffen, speichert LiftDex normalisierte Workout-Zusammenfassungen, Körpergewichtseinträge und berechnete Trophäenstufen in PostgreSQL. Das ermöglicht vier Funktionen:",
    s2Bullets: [
      "Aggregierte, anonymisierte Community-Seltenheitswerte pro Trophäe.",
      "Inkrementelle Synchronisierung über den Hevy-Workout-Events-Endpunkt.",
      "Echtzeit-Updates über HMAC-SHA256-verifizierte workout.created-Webhooks.",
      "Optional teilbare öffentliche Trophy-Dex-Seiten und PNG-Karten.",
    ],
    s2Closing:
      "Deine Trainingsdaten werden niemals verkauft, niemals an Dritte weitergegeben und niemals zum Trainieren von KI-Modellen verwendet.",
    s3Title: "3. Sicherheitsmaßnahmen",
    s3Bullets: [
      "Hevy-OAuth-Zugriffs- und Refresh-Tokens werden ruhend mit AES-256-GCM verschlüsselt.",
      "Einmalige Refresh-Tokens werden bei Ablauf atomar rotiert.",
      "Sitzungen nutzen signierte HttpOnly-, SameSite=Lax-Cookies (Secure in Produktion).",
      "Eingehende Hevy-Webhooks werden mit HMAC-SHA256-Signaturen geprüft.",
    ],
    s4Title: "4. Standardmäßig privat (explizites Opt-in)",
    s4Before: "Jedes neu verbundene LiftDex-Profil startet ",
    s4Strong: "standardmäßig privat",
    s4After:
      ". Andere Nutzer können deinen Trophy Dex, deinen Profillink oder generierte Karten erst sehen, wenn du dein Profil ausdrücklich auf Öffentlich stellst. Du kannst jederzeit in den Einstellungen zurück auf Privat wechseln.",
    s5Title: "5. Daten löschen & Zugriff widerrufen",
    s5SignedOut:
      "Du bist derzeit nicht angemeldet. Sobald du mit Hevy verbunden bist, kannst du jederzeit hierher zurückkehren oder die Einstellungen öffnen, um alle gespeicherten LiftDex-Daten mit einem Klick dauerhaft zu löschen. Du kannst den Zugriff auch direkt in deinen Hevy-Kontoeinstellungen widerrufen.",
    s5SignedIn:
      "Du bist derzeit angemeldet. Das Löschen deines Kontos entfernt sofort dein Profil, verschlüsselte OAuth-Tokens, synchronisierte Workouts, Körpergewichtseinträge sowie Trophäenfortschritte und berechnet die Community-Seltenheit neu.",
    s5Checking: "Sitzung wird geprüft...",
  },
};
