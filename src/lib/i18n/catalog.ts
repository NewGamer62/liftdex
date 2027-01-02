import type { BranchId } from "@/lib/achievements/types";
import type { Locale } from "./types";

export interface BranchTranslation {
  label: string;
  tagline: string;
  rpgClass: string;
}

export interface AchievementTranslation {
  title: string;
  description: string;
  secretHint?: string;
}

export const BRANCH_TRANSLATIONS: Record<Locale, Record<BranchId, BranchTranslation>> = {
  en: {
    strength: {
      label: "Strength & Calisthenics",
      tagline: "Heavy loads, bodyweight mastery, isometric holds, and pushing to failure.",
      rpgClass: "Iron Vanguard",
    },
    volume: {
      label: "Volume & Endurance",
      tagline: "Lifetime tonnage, marathon distance, cardio engine, and work capacity.",
      rpgClass: "Volume Titan",
    },
    consistency: {
      label: "Discipline & Streaks",
      tagline: "Showing up week after week, holidays and weekends included.",
      rpgClass: "Relentless Monk",
    },
    mastery: {
      label: "Mastery & Craft",
      tagline: "Full-body coverage, equipment arsenal, supersets, and custom programming.",
      rpgClass: "Muscle Architect",
    },
    chaos: {
      label: "Fun & Secrets",
      tagline: "Quirky habits, early-bird grinds, and hidden gym achievements.",
      rpgClass: "Chaos Lifter",
    },
  },
  fr: {
    strength: {
      label: "Force & Callisthénie",
      tagline: "Charges lourdes, maîtrise du poids de corps, isométrie et séries à l'échec.",
      rpgClass: "Avant-Garde de Fer",
    },
    volume: {
      label: "Volume & Endurance",
      tagline: "Tonnage cumulé, distance marathon, cardio et capacité de travail.",
      rpgClass: "Titan du Volume",
    },
    consistency: {
      label: "Discipline & Séries",
      tagline: "Répondre présent semaine après semaine, week-ends et jours fériés inclus.",
      rpgClass: "Moine Implacable",
    },
    mastery: {
      label: "Maîtrise & Savoir-Faire",
      tagline: "Couverture complète du corps, arsenal d'équipements, supersets et programmation.",
      rpgClass: "Architecte Musculaire",
    },
    chaos: {
      label: "Fun & Secrets",
      tagline: "Habitudes décalées, séances matinales et trophées cachés de la salle.",
      rpgClass: "Athlète du Chaos",
    },
  },
  es: {
    strength: {
      label: "Fuerza y Calistenia",
      tagline: "Cargas pesadas, dominio corporal, isométricos y series al fallo.",
      rpgClass: "Vanguardia de Hierro",
    },
    volume: {
      label: "Volumen y Resistencia",
      tagline: "Tonelaje total, distancia de maratón, motor aeróbico y capacidad de trabajo.",
      rpgClass: "Titán del Volumen",
    },
    consistency: {
      label: "Disciplina y Rachas",
      tagline: "Cumplir semana tras semana, festivos y fines de semana incluidos.",
      rpgClass: "Monje Implacable",
    },
    mastery: {
      label: "Maestría y Oficio",
      tagline: "Cobertura corporal completa, arsenal de equipo, superseries y programación.",
      rpgClass: "Arquitecto Muscular",
    },
    chaos: {
      label: "Diversión y Secretos",
      tagline: "Hábitos curiosos, madrugones y logros ocultos del gimnasio.",
      rpgClass: "Atleta del Caos",
    },
  },
  de: {
    strength: {
      label: "Kraft & Calisthenics",
      tagline: "Schwere Lasten, Körpergewichtskontrolle, Isometrie und Sätze bis zum Muskelversagen.",
      rpgClass: "Eiserne Vorhut",
    },
    volume: {
      label: "Volumen & Ausdauer",
      tagline: "Gesamttonnage, Marathondistanz, Cardio-Motor und Arbeitskapazität.",
      rpgClass: "Volumen-Titan",
    },
    consistency: {
      label: "Disziplin & Serien",
      tagline: "Woche für Woche am Start, inklusive Wochenenden und Feiertagen.",
      rpgClass: "Unaufhaltsamer Mönch",
    },
    mastery: {
      label: "Meisterschaft & Handwerk",
      tagline: "Ganzkörperabdeckung, Geräte-Arsenal, Supersätze und eigene Übungen.",
      rpgClass: "Muskel-Architekt",
    },
    chaos: {
      label: "Spaß & Geheimnisse",
      tagline: "Eigenwillige Routinen, frühe Einheiten und versteckte Gym-Erfolge.",
      rpgClass: "Chaos-Athlet",
    },
  },
};

export const RPG_CLASS_TRANSLATIONS: Record<Locale, Record<string, string>> = {
  en: {
    "Iron Initiate": "Iron Initiate",
    "Iron Vanguard": "Iron Vanguard",
    "Volume Titan": "Volume Titan",
    "Relentless Monk": "Relentless Monk",
    "Muscle Architect": "Muscle Architect",
    "Chaos Lifter": "Chaos Lifter",
  },
  fr: {
    "Iron Initiate": "Initié de Fer",
    "Iron Vanguard": "Avant-Garde de Fer",
    "Volume Titan": "Titan du Volume",
    "Relentless Monk": "Moine Implacable",
    "Muscle Architect": "Architecte Musculaire",
    "Chaos Lifter": "Athlète du Chaos",
  },
  es: {
    "Iron Initiate": "Iniciado de Hierro",
    "Iron Vanguard": "Vanguardia de Hierro",
    "Volume Titan": "Titán del Volumen",
    "Relentless Monk": "Monje Implacable",
    "Muscle Architect": "Arquitecto Muscular",
    "Chaos Lifter": "Atleta del Caos",
  },
  de: {
    "Iron Initiate": "Eisen-Neuling",
    "Iron Vanguard": "Eiserne Vorhut",
    "Volume Titan": "Volumen-Titan",
    "Relentless Monk": "Unaufhaltsamer Mönch",
    "Muscle Architect": "Muskel-Architekt",
    "Chaos Lifter": "Chaos-Athlet",
  },
};

export const COMPARISON_LABEL_TRANSLATIONS: Record<Locale, Record<string, string>> = {
  en: {
    "Former PR": "Former PR",
    "Now a Warmup": "Now a Warmup",
  },
  fr: {
    "Former PR": "Ancien PR",
    "Now a Warmup": "Désormais un échauffement",
  },
  es: {
    "Former PR": "Antiguo PR",
    "Now a Warmup": "Ahora calentamiento",
  },
  de: {
    "Former PR": "Früherer PR",
    "Now a Warmup": "Jetzt Aufwärmsatz",
  },
};

/** [singular, plural] unit translations keyed by canonical English catalog unit */
export const UNIT_TRANSLATIONS: Record<Locale, Record<string, [string, string]>> = {
  en: {
    kg: ["kg", "kg"],
    km: ["km", "km"],
    min: ["min", "min"],
    "x BW": ["x BW", "x BW"],
    runs: ["run", "runs"],
    sessions: ["session", "sessions"],
    workouts: ["workout", "workouts"],
    weeks: ["week", "weeks"],
    sets: ["set", "sets"],
    reps: ["rep", "reps"],
    tons: ["ton", "tons"],
    notes: ["note", "notes"],
    posts: ["post", "posts"],
    comebacks: ["comeback", "comebacks"],
    holidays: ["holiday", "holidays"],
    weekends: ["weekend", "weekends"],
    muscles: ["muscle", "muscles"],
    types: ["type", "types"],
    exercises: ["exercise", "exercises"],
    hours: ["hour", "hours"],
    PRs: ["PR", "PRs"],
  },
  fr: {
    kg: ["kg", "kg"],
    km: ["km", "km"],
    min: ["min", "min"],
    "x BW": ["x PDC", "x PDC"],
    runs: ["run", "runs"],
    sessions: ["séance", "séances"],
    workouts: ["séance", "séances"],
    weeks: ["semaine", "semaines"],
    sets: ["série", "séries"],
    reps: ["rép.", "rép."],
    tons: ["tonne", "tonnes"],
    notes: ["note", "notes"],
    posts: ["post", "posts"],
    comebacks: ["retour", "retours"],
    holidays: ["jour férié", "jours fériés"],
    weekends: ["week-end", "week-ends"],
    muscles: ["muscle", "muscles"],
    types: ["type", "types"],
    exercises: ["exercice", "exercices"],
    hours: ["heure", "heures"],
    PRs: ["PR", "PR"],
  },
  es: {
    kg: ["kg", "kg"],
    km: ["km", "km"],
    min: ["min", "min"],
    "x BW": ["x PC", "x PC"],
    runs: ["ronda", "rondas"],
    sessions: ["sesión", "sesiones"],
    workouts: ["entreno", "entrenos"],
    weeks: ["semana", "semanas"],
    sets: ["serie", "series"],
    reps: ["rep.", "reps."],
    tons: ["tonelada", "toneladas"],
    notes: ["nota", "notas"],
    posts: ["publicación", "publicaciones"],
    comebacks: ["regreso", "regresos"],
    holidays: ["festivo", "festivos"],
    weekends: ["fin de semana", "fines de semana"],
    muscles: ["músculo", "músculos"],
    types: ["tipo", "tipos"],
    exercises: ["ejercicio", "ejercicios"],
    hours: ["hora", "horas"],
    PRs: ["PR", "PRs"],
  },
  de: {
    kg: ["kg", "kg"],
    km: ["km", "km"],
    min: ["Min.", "Min."],
    "x BW": ["x KG", "x KG"],
    runs: ["Lauf", "Läufe"],
    sessions: ["Einheit", "Einheiten"],
    workouts: ["Workout", "Workouts"],
    weeks: ["Woche", "Wochen"],
    sets: ["Satz", "Sätze"],
    reps: ["Wdh.", "Wdh."],
    tons: ["Tonne", "Tonnen"],
    notes: ["Notiz", "Notizen"],
    posts: ["Beitrag", "Beiträge"],
    comebacks: ["Comeback", "Comebacks"],
    holidays: ["Feiertag", "Feiertage"],
    weekends: ["Wochenende", "Wochenenden"],
    muscles: ["Muskel", "Muskeln"],
    types: ["Typ", "Typen"],
    exercises: ["Übung", "Übungen"],
    hours: ["Stunde", "Stunden"],
    PRs: ["PR", "PRs"],
  },
};

export const ACHIEVEMENT_TRANSLATIONS: Record<Locale, Record<string, AchievementTranslation>> = {
  en: {
    bench_centurion: {
      title: "Bench Centurion",
      description: "Hit peak working weight on Barbell Bench Press.",
    },
    squat_monarch: {
      title: "Squat Monarch",
      description: "Hit peak working weight on Barbell Squat.",
    },
    deadlift_titan: {
      title: "Deadlift Titan",
      description: "Pull heavy working weight on Barbell Deadlift.",
    },
    relative_strength: {
      title: "Pound for Pound",
      description: "Lift a multiple of your logged bodyweight on any barbell lift.",
    },
    gravity_defier: {
      title: "Gravity Defier",
      description:
        "Complete working bodyweight & calisthenics reps (pull-ups, dips, push-ups, muscle-ups).",
    },
    isometric_fortress: {
      title: "Isometric Fortress",
      description:
        "Hold static calisthenics & core exercises (planks, dead hangs, L-sits, wall sits).",
    },
    weighted_calisthenics: {
      title: "Weighted Calisthenics",
      description:
        "Log weighted streetlifting sets (weighted pull-ups, dips, chin-ups, or muscle-ups with added load).",
    },
    failure_enjoyer: {
      title: "Failure Enjoyer",
      description: "Push working sets to mechanical failure.",
    },
    world_lifter: {
      title: "World Lifter",
      description: "Accumulate lifetime tonnage across all workouts (tons).",
    },
    session_titan: {
      title: "Single-Session Titan",
      description: "Move massive volume inside a single workout (tons).",
    },
    rep_machine: {
      title: "Rep Machine",
      description: "Complete lifetime working repetitions across all sessions.",
    },
    distance_crusher: {
      title: "Distance Crusher",
      description:
        "Accumulate logged distance across running, rowing, SkiErg, sleds, or cycling (Silver = 42.2 km marathon).",
    },
    engine_room: {
      title: "Engine Room",
      description: "Log cumulative cardio and conditioning duration across all sessions.",
    },
    dumbbell_specialist: {
      title: "Dumbbell Specialist",
      description: "Complete working sets with dumbbells across your training history.",
    },
    machine_architect: {
      title: "Machine Architect",
      description: "Accumulate hypertrophy working sets on machines and cable stations.",
    },
    marathon_lifter: {
      title: "Iron Marathon",
      description: "Complete long training sessions lasting 90 minutes or more.",
    },
    weekly_streak: {
      title: "Unbroken Chain",
      description: "Train at least once every week without missing a single week.",
    },
    iron_veteran: {
      title: "Iron Veteran",
      description: "Total workouts logged on Hevy.",
    },
    weekend_warrior: {
      title: "Weekend Warrior",
      description: "Log workouts on both Saturday and Sunday of the same weekend.",
    },
    pr_hunter: {
      title: "PR Hunter",
      description:
        "Beat your own previous best estimated 1RM on any weighted exercise (progressive overload).",
    },
    holiday_lifter: {
      title: "No Days Off",
      description: "Log a workout on Christmas Day (Dec 25) or New Year's Day (Jan 1).",
    },
    full_body_explorer: {
      title: "Anatomy Scholar",
      description: "Train distinct primary muscle groups across your history.",
    },
    arsenal_collector: {
      title: "Arsenal Collector",
      description:
        "Train with different equipment categories (barbell, dumbbell, machine, kettlebell...).",
    },
    superset_strategist: {
      title: "Superset Strategist",
      description: "Log working sets paired inside a superset.",
    },
    dropset_demon: {
      title: "Dropset Demon",
      description: "Survive dropsets logged across your sessions.",
    },
    custom_architect: {
      title: "Custom Architect",
      description: "Train with distinct custom exercises you created yourself.",
    },
    circuit_builder: {
      title: "Circuit Builder",
      description:
        "Complete workouts featuring a tri-set or circuit (3+ distinct exercises linked in the same superset).",
    },
    high_density_engine: {
      title: "High-Density Engine",
      description:
        "Maintain a blistering pace of 25+ working sets per hour in sessions lasting at least 20 minutes.",
    },
    hybrid_athlete: {
      title: "Hybrid Athlete",
      description:
        "Complete Hyrox-style sessions combining both resistance/bodyweight work and cardio or distance sets.",
    },
    rpe_ten_club: {
      title: "RPE Purist",
      description: "Enable RPE tracking in Hevy and log working sets rated RPE 10.",
      secretHint: "An optional Hevy setting separates casual loggers from true RPE nerds...",
    },
    gym_vampire: {
      title: "Dawn Vampire",
      description: "Start workouts before 06:15 AM. Who hurt you?",
      secretHint: "The gym is empty when the sun hasn't risen yet...",
    },
    night_owl: {
      title: "Midnight Bar",
      description: "Start workouts at or after 10:00 PM.",
      secretHint: "Some lifters only come out after dark.",
    },
    speedrunner: {
      title: "Gym Speedrunner",
      description: "Finish a workout in under 25 minutes with at least 12 working sets.",
    },
    no_leg_day_skipped: {
      title: "No Leg Day Skipped",
      description: "Consecutive weeks hitting quadriceps or hamstrings.",
    },
    back_from_the_dead: {
      title: "Back From the Dead",
      description: "Return to the gym after a break of 30+ days.",
      secretHint: "Sometimes even the strongest vanish for a month... then return.",
    },
    iron_novelist: {
      title: "Iron Novelist",
      description: "Write detailed workout descriptions over 120 characters.",
    },
    warmup_perfectionist: {
      title: "Warmup Perfectionist",
      description: "Actually log your warmup sets instead of pretending they don't exist.",
    },
    gym_paparazzi: {
      title: "Gym Paparazzi",
      description: "Attach progress photos or videos to your Hevy workouts.",
      secretHint: "If you didn't attach a photo, did the pump even happen?",
    },
    old_pr_warmup: {
      title: "That Used to Be My PR",
      description:
        "Log a warmup set at or above a weight that was once your all-time heaviest working set on that same exercise.",
      secretHint:
        "One day, the weight that used to be your heaviest working set becomes your warmup.",
    },
  },

  fr: {
    bench_centurion: {
      title: "Centurion du Développé",
      description: "Atteins une charge maximale en série de travail au développé couché barre.",
    },
    squat_monarch: {
      title: "Monarque du Squat",
      description: "Atteins une charge maximale en série de travail au squat barre.",
    },
    deadlift_titan: {
      title: "Titan du Soulevé de Terre",
      description: "Soulève une charge lourde en série de travail au soulevé de terre barre.",
    },
    relative_strength: {
      title: "Livre pour Livre",
      description: "Soulève un multiple de ton poids de corps enregistré sur un mouvement barre.",
    },
    gravity_defier: {
      title: "Défi à la Gravité",
      description:
        "Effectue des répétitions de travail au poids de corps et callisthénie (tractions, dips, pompes, muscle-ups).",
    },
    isometric_fortress: {
      title: "Forteresse Isométrique",
      description:
        "Maintiens des exercices statiques de gainage et callisthénie (planche, suspension, L-sit, chaise).",
    },
    weighted_calisthenics: {
      title: "Streetlifting Lesté",
      description:
        "Enregistre des séries lestées (tractions, dips, chin-ups ou muscle-ups avec charge ajoutée).",
    },
    failure_enjoyer: {
      title: "Adepte de l'Échec",
      description: "Pousse des séries de travail jusqu'à l'échec mécanique.",
    },
    world_lifter: {
      title: "Porteur du Monde",
      description: "Accumule un tonnage total sur l'ensemble de tes séances (en tonnes).",
    },
    session_titan: {
      title: "Titan d'une Séance",
      description: "Déplace un volume massif au cours d'une seule séance (en tonnes).",
    },
    rep_machine: {
      title: "Machine à Répétitions",
      description: "Accumule des répétitions de travail sur l'ensemble de ton historique.",
    },
    distance_crusher: {
      title: "Dévoreur de Kilomètres",
      description:
        "Accumule de la distance en course, rameur, SkiErg, traîneau ou vélo (Argent = marathon 42,2 km).",
    },
    engine_room: {
      title: "Salle des Machines",
      description: "Accumule de la durée en cardio et conditionnement sur l'ensemble de tes séances.",
    },
    dumbbell_specialist: {
      title: "Spécialiste Haltères",
      description: "Complète des séries de travail aux haltères dans ton historique.",
    },
    machine_architect: {
      title: "Architecte Machines",
      description: "Accumule des séries d'hypertrophie sur machines guidées et poulies.",
    },
    marathon_lifter: {
      title: "Marathon de Fer",
      description: "Termine des séances longues d'au moins 90 minutes.",
    },
    weekly_streak: {
      title: "Chaîne Ininterrompue",
      description: "Entraîne-toi au moins une fois par semaine sans en manquer une seule.",
    },
    iron_veteran: {
      title: "Vétéran de la Fonte",
      description: "Nombre total de séances enregistrées sur Hevy.",
    },
    weekend_warrior: {
      title: "Guerrier du Week-End",
      description: "Enregistre une séance le samedi et le dimanche d'un même week-end.",
    },
    pr_hunter: {
      title: "Chasseur de PR",
      description:
        "Bats ton propre meilleur 1RM estimé sur n'importe quel exercice lesté (surcharge progressive).",
    },
    holiday_lifter: {
      title: "Aucun Jour Off",
      description: "Enregistre une séance le jour de Noël (25 déc.) ou du Nouvel An (1er janv.).",
    },
    full_body_explorer: {
      title: "Érudit d'Anatomie",
      description: "Travaille différents groupes musculaires principaux dans ton historique.",
    },
    arsenal_collector: {
      title: "Collectionneur d'Arsenal",
      description:
        "Entraîne-toi avec différentes catégories d'équipement (barre, haltères, machine, kettlebell...).",
    },
    superset_strategist: {
      title: "Stratège des Supersets",
      description: "Enregistre des séries de travail groupées en superset.",
    },
    dropset_demon: {
      title: "Démon des Dropsets",
      description: "Survis aux séries dégressives enregistrées dans tes séances.",
    },
    custom_architect: {
      title: "Créateur Sur-Mesure",
      description: "Entraîne-toi avec différents exercices personnalisés que tu as créés.",
    },
    circuit_builder: {
      title: "Bâtisseur de Circuits",
      description:
        "Complète des séances contenant un tri-set ou un circuit (3+ exercices distincts liés en superset).",
    },
    high_density_engine: {
      title: "Moteur Haute Densité",
      description:
        "Maintiens un rythme intense d'au moins 25 séries de travail par heure sur des séances de 20 min minimum.",
    },
    hybrid_athlete: {
      title: "Athlète Hybride",
      description:
        "Complète des séances type Hyrox combinant musculation/poids de corps et cardio ou distance.",
    },
    rpe_ten_club: {
      title: "Puriste du RPE",
      description: "Active le suivi RPE dans Hevy et enregistre des séries notées RPE 10.",
      secretHint: "Un réglage optionnel de Hevy sépare les amateurs des vrais accros au RPE...",
    },
    gym_vampire: {
      title: "Vampire de l'Aube",
      description: "Démarre des séances avant 06h15. Qui t'a fait du mal ?",
      secretHint: "La salle est vide quand le soleil ne s'est pas encore levé...",
    },
    night_owl: {
      title: "Barre de Minuit",
      description: "Démarre des séances à partir de 22h00.",
      secretHint: "Certains athlètes ne sortent qu'à la nuit tombée.",
    },
    speedrunner: {
      title: "Speedrunner de Salle",
      description: "Termine une séance en moins de 25 minutes avec au moins 12 séries de travail.",
    },
    no_leg_day_skipped: {
      title: "Jamais Zappé les Jambes",
      description: "Semaines consécutives à travailler les quadriceps ou les ischio-jambiers.",
    },
    back_from_the_dead: {
      title: "Retour d'Outre-Tombe",
      description: "Reviens à la salle après une pause de 30 jours ou plus.",
      secretHint: "Même les plus forts disparaissent parfois un mois... avant de revenir.",
    },
    iron_novelist: {
      title: "Romancier de la Fonte",
      description: "Rédige des descriptions de séance détaillées de plus de 120 caractères.",
    },
    warmup_perfectionist: {
      title: "Perfectionniste de l'Échauffement",
      description: "Enregistre vraiment tes séries d'échauffement au lieu de faire semblant.",
    },
    gym_paparazzi: {
      title: "Paparazzi de la Salle",
      description: "Ajoute des photos ou vidéos de progression à tes séances Hevy.",
      secretHint: "Si tu n'as pas mis de photo, est-ce que la congestion a vraiment existé ?",
    },
    old_pr_warmup: {
      title: "C'était Mon Ancien PR",
      description:
        "Enregistre une série d'échauffement à une charge égale ou supérieure à ton ancien record absolu sur le même exercice.",
      secretHint:
        "Un jour, la charge qui était autrefois ton record absolu devient ton échauffement.",
    },
  },

  es: {
    bench_centurion: {
      title: "Centurión de Banca",
      description: "Alcanza un peso máximo de trabajo en press de banca con barra.",
    },
    squat_monarch: {
      title: "Monarca de Sentadilla",
      description: "Alcanza un peso máximo de trabajo en sentadilla con barra.",
    },
    deadlift_titan: {
      title: "Titán del Peso Muerto",
      description: "Levanta un peso pesado de trabajo en peso muerto con barra.",
    },
    relative_strength: {
      title: "Libra por Libra",
      description: "Levanta un múltiplo de tu peso corporal registrado en cualquier ejercicio con barra.",
    },
    gravity_defier: {
      title: "Desafío a la Gravedad",
      description:
        "Completa repeticiones de trabajo de peso corporal y calistenia (dominadas, fondos, flexiones, muscle-ups).",
    },
    isometric_fortress: {
      title: "Fortaleza Isométrica",
      description:
        "Mantén ejercicios estáticos de calistenia y core (planchas, colgado, L-sit, sentadilla en pared).",
    },
    weighted_calisthenics: {
      title: "Calistenia Lastrada",
      description:
        "Registra series de streetlifting lastradas (dominadas, fondos o muscle-ups con carga añadida).",
    },
    failure_enjoyer: {
      title: "Amante del Fallo",
      description: "Lleva series de trabajo hasta el fallo mecánico.",
    },
    world_lifter: {
      title: "Levantador del Mundo",
      description: "Acumula tonelaje total a lo largo de todos tus entrenamientos (toneladas).",
    },
    session_titan: {
      title: "Titán de una Sesión",
      description: "Mueve un volumen masivo dentro de un solo entrenamiento (toneladas).",
    },
    rep_machine: {
      title: "Máquina de Repeticiones",
      description: "Completa repeticiones de trabajo acumuladas en todas tus sesiones.",
    },
    distance_crusher: {
      title: "Devorador de Distancia",
      description:
        "Acumula distancia corriendo, remando, en SkiErg, trineo o bici (Plata = maratón 42,2 km).",
    },
    engine_room: {
      title: "Sala de Máquinas",
      description: "Registra duración acumulada de cardio y acondicionamiento en todas las sesiones.",
    },
    dumbbell_specialist: {
      title: "Especialista en Mancuernas",
      description: "Completa series de trabajo con mancuernas en tu historial.",
    },
    machine_architect: {
      title: "Arquitecto de Máquinas",
      description: "Acumula series de hipertrofia en máquinas y poleas.",
    },
    marathon_lifter: {
      title: "Maratón de Hierro",
      description: "Completa sesiones largas de entrenamiento de 90 minutos o más.",
    },
    weekly_streak: {
      title: "Cadena Ininterrumpida",
      description: "Entrena al menos una vez cada semana sin faltar ni una sola.",
    },
    iron_veteran: {
      title: "Veterano del Hierro",
      description: "Total de entrenamientos registrados en Hevy.",
    },
    weekend_warrior: {
      title: "Guerrero de Fin de Semana",
      description: "Registra entrenamientos tanto el sábado como el domingo del mismo fin de semana.",
    },
    pr_hunter: {
      title: "Cazador de PRs",
      description:
        "Supera tu propio mejor 1RM estimado en cualquier ejercicio con carga (sobrecarga progresiva).",
    },
    holiday_lifter: {
      title: "Sin Días Libres",
      description: "Registra un entrenamiento en Navidad (25 dic.) o Año Nuevo (1 ene.).",
    },
    full_body_explorer: {
      title: "Erudito de Anatomía",
      description: "Entrena distintos grupos musculares principales en tu historial.",
    },
    arsenal_collector: {
      title: "Coleccionista de Arsenal",
      description:
        "Entrena con distintas categorías de equipamiento (barra, mancuernas, máquina, kettlebell...).",
    },
    superset_strategist: {
      title: "Estratega de Superseries",
      description: "Registra series de trabajo emparejadas en superserie.",
    },
    dropset_demon: {
      title: "Demonio del Dropset",
      description: "Sobrevive a series descendentes registradas en tus sesiones.",
    },
    custom_architect: {
      title: "Arquitecto Personalizado",
      description: "Entrena con distintos ejercicios personalizados creados por ti.",
    },
    circuit_builder: {
      title: "Constructor de Circuitos",
      description:
        "Completa entrenos con un tri-set o circuito (3+ ejercicios distintos en la misma superserie).",
    },
    high_density_engine: {
      title: "Motor de Alta Densidad",
      description:
        "Mantén un ritmo de 25+ series de trabajo por hora en sesiones de al menos 20 minutos.",
    },
    hybrid_athlete: {
      title: "Atleta Híbrido",
      description:
        "Completa sesiones estilo Hyrox combinando fuerza/peso corporal con cardio o distancia.",
    },
    rpe_ten_club: {
      title: "Purista del RPE",
      description: "Activa el seguimiento RPE en Hevy y registra series valoradas en RPE 10.",
      secretHint: "Un ajuste opcional de Hevy separa a los casuales de los auténticos fans del RPE...",
    },
    gym_vampire: {
      title: "Vampiro del Alba",
      description: "Empieza entrenamientos antes de las 06:15. ¿Quién te hizo daño?",
      secretHint: "El gimnasio está vacío cuando aún no ha salido el sol...",
    },
    night_owl: {
      title: "Barra de Medianoche",
      description: "Empieza entrenamientos a las 22:00 o más tarde.",
      secretHint: "Algunos atletas solo salen al caer la noche.",
    },
    speedrunner: {
      title: "Speedrunner del Gym",
      description: "Termina un entrenamiento en menos de 25 minutos con al menos 12 series efectivas.",
    },
    no_leg_day_skipped: {
      title: "Nunca Saltes Pierna",
      description: "Semanas consecutivas trabajando cuádriceps o isquiotibiales.",
    },
    back_from_the_dead: {
      title: "Vuelto de la Tumba",
      description: "Regresa al gimnasio tras una pausa de 30 días o más.",
      secretHint: "A veces hasta los más fuertes desaparecen un mes... y luego vuelven.",
    },
    iron_novelist: {
      title: "Novelista del Hierro",
      description: "Escribe descripciones detalladas de entrenamiento de más de 120 caracteres.",
    },
    warmup_perfectionist: {
      title: "Perfeccionista del Calentamiento",
      description: "Registra de verdad tus series de calentamiento en vez de ignorarlas.",
    },
    gym_paparazzi: {
      title: "Paparazzi del Gym",
      description: "Adjunta fotos o vídeos de progreso a tus entrenamientos de Hevy.",
      secretHint: "Si no subiste foto, ¿de verdad hubo congestión?",
    },
    old_pr_warmup: {
      title: "Eso Solía Ser Mi PR",
      description:
        "Registra una serie de calentamiento igual o superior a un peso que antes fue tu récord absoluto en ese ejercicio.",
      secretHint:
        "Un día, el peso que antes era tu serie más pesada se convierte en tu calentamiento.",
    },
  },

  de: {
    bench_centurion: {
      title: "Bankdrück-Zenturio",
      description: "Erreiche ein hohes Arbeitsgewicht beim Langhantel-Bankdrücken.",
    },
    squat_monarch: {
      title: "Kniebeugen-Monarch",
      description: "Erreiche ein hohes Arbeitsgewicht bei der Langhantel-Kniebeuge.",
    },
    deadlift_titan: {
      title: "Kreuzheben-Titan",
      description: "Ziehe ein schweres Arbeitsgewicht beim Langhantel-Kreuzheben.",
    },
    relative_strength: {
      title: "Pfund für Pfund",
      description: "Bewege ein Vielfaches deines geloggten Körpergewichts in einer Langhantelübung.",
    },
    gravity_defier: {
      title: "Schwerkraft-Trotzer",
      description:
        "Absolviere Arbeitswiederholungen im Bodyweight- & Calisthenics-Training (Klimmzüge, Dips, Liegestütze, Muscle-ups).",
    },
    isometric_fortress: {
      title: "Isometrische Festung",
      description:
        "Halte statische Calisthenics- & Core-Übungen (Planks, Dead Hangs, L-Sits, Wandsitzen).",
    },
    weighted_calisthenics: {
      title: "Gewichtetes Streetlifting",
      description:
        "Logge Sätze mit Zusatzgewicht (gewichtete Klimmzüge, Dips, Chin-ups oder Muscle-ups).",
    },
    failure_enjoyer: {
      title: "Muskelversagen-Fan",
      description: "Bringe Arbeitssätze bis zum mechanischen Muskelversagen.",
    },
    world_lifter: {
      title: "Weltenheber",
      description: "Sammle Gesamttonnage über alle Workouts hinweg (in Tonnen).",
    },
    session_titan: {
      title: "Einzel-Session-Titan",
      description: "Bewege gewaltiges Volumen innerhalb eines einzigen Workouts (in Tonnen).",
    },
    rep_machine: {
      title: "Wiederholungsmaschine",
      description: "Absolviere gesamte Arbeitswiederholungen über alle Einheiten hinweg.",
    },
    distance_crusher: {
      title: "Distanz-Brecher",
      description:
        "Sammle Distanz beim Laufen, Rudern, SkiErg, Schlitten oder Radfahren (Silber = 42,2 km Marathon).",
    },
    engine_room: {
      title: "Maschinenraum",
      description: "Logge gesamte Cardio- und Konditionsdauer über alle Einheiten hinweg.",
    },
    dumbbell_specialist: {
      title: "Kurzhantel-Spezialist",
      description: "Absolviere Arbeitssätze mit Kurzhanteln in deiner Trainingshistorie.",
    },
    machine_architect: {
      title: "Maschinen-Architekt",
      description: "Sammle Hypertrophie-Arbeitssätze an Maschinen und Kabelzügen.",
    },
    marathon_lifter: {
      title: "Eisen-Marathon",
      description: "Absolviere lange Trainingseinheiten von mindestens 90 Minuten.",
    },
    weekly_streak: {
      title: "Ungebrochene Kette",
      description: "Trainiere mindestens einmal jede Woche, ohne eine einzige auszulassen.",
    },
    iron_veteran: {
      title: "Eisen-Veteran",
      description: "Gesamtanzahl der auf Hevy geloggten Workouts.",
    },
    weekend_warrior: {
      title: "Wochenend-Krieger",
      description: "Logge Workouts sowohl am Samstag als auch am Sonntag desselben Wochenendes.",
    },
    pr_hunter: {
      title: "PR-Jäger",
      description:
        "Überbiete dein eigenes geschätztes 1RM bei einer Übung mit Gewicht (progressive Überlastung).",
    },
    holiday_lifter: {
      title: "Keine Ruhetage",
      description: "Logge ein Workout am 1. Weihnachtsfeiertag (25. Dez.) oder an Neujahr (1. Jan.).",
    },
    full_body_explorer: {
      title: "Anatomie-Gelehrter",
      description: "Trainiere verschiedene primäre Muskelgruppen über deine Historie.",
    },
    arsenal_collector: {
      title: "Arsenal-Sammler",
      description:
        "Trainiere mit verschiedenen Gerätekategorien (Langhantel, Kurzhantel, Maschine, Kettlebell...).",
    },
    superset_strategist: {
      title: "Supersatz-Stratege",
      description: "Logge Arbeitssätze, die als Supersatz gekoppelt sind.",
    },
    dropset_demon: {
      title: "Dropsatz-Dämon",
      description: "Überstehe geloggte Reduktionssätze in deinen Einheiten.",
    },
    custom_architect: {
      title: "Custom-Architekt",
      description: "Trainiere mit verschiedenen selbst erstellten Übungen.",
    },
    circuit_builder: {
      title: "Zirkel-Baumeister",
      description:
        "Absolviere Workouts mit einem Tri-Set oder Zirkel (3+ verschiedene Übungen im selben Supersatz).",
    },
    high_density_engine: {
      title: "Hochdichte-Motor",
      description:
        "Halte ein Tempo von mindestens 25 Arbeitssätzen pro Stunde in Einheiten ab 20 Minuten.",
    },
    hybrid_athlete: {
      title: "Hybrid-Athlet",
      description:
        "Absolviere Hyrox-ähnliche Einheiten mit Kraft-/Bodyweight- und Cardio- oder Distanzsätzen.",
    },
    rpe_ten_club: {
      title: "RPE-Purist",
      description: "Aktiviere RPE-Tracking in Hevy und logge Arbeitssätze mit RPE 10.",
      secretHint: "Eine optionale Hevy-Einstellung trennt Gelegenheits-Logger von echten RPE-Nerds...",
    },
    gym_vampire: {
      title: "Morgendämmerungs-Vampir",
      description: "Starte Workouts vor 06:15 Uhr. Wer hat dir wehgetan?",
      secretHint: "Das Gym ist leer, wenn die Sonne noch nicht aufgegangen ist...",
    },
    night_owl: {
      title: "Mitternachts-Stange",
      description: "Starte Workouts ab 22:00 Uhr.",
      secretHint: "Manche Athleten kommen erst nach Einbruch der Dunkelheit heraus.",
    },
    speedrunner: {
      title: "Gym-Speedrunner",
      description: "Beende ein Workout in unter 25 Minuten mit mindestens 12 Arbeitssätzen.",
    },
    no_leg_day_skipped: {
      title: "Kein Leg-Day ausgelassen",
      description: "Aufeinanderfolgende Wochen mit Quadrizeps- oder Beinbeuger-Training.",
    },
    back_from_the_dead: {
      title: "Zurück aus dem Jenseits",
      description: "Kehre nach einer Pause von mindestens 30 Tagen ins Gym zurück.",
      secretHint: "Manchmal verschwinden selbst die Stärksten einen Monat lang... und kehren zurück.",
    },
    iron_novelist: {
      title: "Eisen-Romancier",
      description: "Schreibe ausführliche Workout-Beschreibungen mit über 120 Zeichen.",
    },
    warmup_perfectionist: {
      title: "Aufwärm-Perfektionist",
      description: "Logge deine Aufwärmsätze wirklich, statt sie zu ignorieren.",
    },
    gym_paparazzi: {
      title: "Gym-Paparazzi",
      description: "Hänge Fortschrittsfotos oder -videos an deine Hevy-Workouts an.",
      secretHint: "Wenn du kein Foto angehängt hast, gab es den Pump überhaupt?",
    },
    old_pr_warmup: {
      title: "Das War Mal Mein PR",
      description:
        "Logge einen Aufwärmsatz mit mindestens dem Gewicht deines früheren Allzeit-Rekords derselben Übung.",
      secretHint:
        "Eines Tages wird das Gewicht, das einst dein schwerster Arbeitssatz war, dein Aufwärmsatz.",
    },
  },
};
