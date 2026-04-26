export type UserPlan = "free" | "pro" | "elite";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: UserPlan;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: "active" | "canceled" | "past_due" | "trialing";
  examType?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamSubject {
  id: string;
  examType: string;
  year: number;
  subject: string;
  topics: string[];
  difficulty: "facile" | "moyen" | "difficile";
  source: string;
  addedByAI: boolean;
  createdAt: string;
  // Optionnels — quand renseignés, le sujet apparaît dans /sujets avec corrigé
  statement?: string;   // Énoncé (markdown / texte brut)
  correction?: string;  // Corrigé détaillé
  pdfUrl?: string;      // Lien vers PDF officiel (optionnel)
}

export interface TopicAnalysis {
  topic: string;
  subject: string;
  occurrences: number;
  lastSeen: number;
  probability: number;
  trend: "hausse" | "stable" | "baisse";
  years: number[];
}

export interface Exercise {
  id: string;
  topic: string;
  subject: string;
  examType: string;
  question: string;
  type: "qcm" | "ouverte" | "calcul" | "vrai_faux";
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: "facile" | "moyen" | "difficile";
  timeEstimate: number;
}

export interface UserAnswer {
  exerciseId: string;
  answer: string;
  isCorrect: boolean;
  timeSpent: number;
}

export interface Simulation {
  id: string;
  userId: string;
  examType: string;
  exercises: Exercise[];
  answers: UserAnswer[];
  score: number;
  totalQuestions: number;
  timeLimitMinutes: number;
  startedAt: string;
  completedAt?: string;
  status: "en_cours" | "termine";
}

export interface RevisionTask {
  id: string;
  date: string;
  topic: string;
  tasks: string[];
  durationMinutes: number;
  completed: boolean;
  priority: "haute" | "normale" | "basse";
}

export interface RevisionPlan {
  id: string;
  userId: string;
  examType: string;
  duration: 7 | 30;
  startDate: string;
  examDate?: string;
  tasks: RevisionTask[];
  createdAt: string;
}

export interface UserProgress {
  exercisesCompleted: number;
  exercisesCorrect: number;
  simulationsCompleted: number;
  averageScore: number;
  topicsStudied: string[];
  streak: number;
  lastStudied?: string;
  weeklyData: { day: string; exercises: number; score: number }[];
}

export interface MiniCourse {
  id: string;
  examType: string;
  subject: string;
  topic: string;
  level: "facile" | "moyen" | "difficile";
  // Sections du cours — toutes en texte (markdown léger : ** pour gras, sauts de ligne)
  intro: string;          // Présentation du concept en 2-3 lignes
  aRetenir: string[];     // Liste des points clés à retenir
  formules: string[];     // Formules importantes
  methode: string;        // Méthode étape par étape
  piegesClassiques: string[]; // Pièges à éviter
  exempleType: string;    // Un exemple résolu
  createdAt: string;
  createdBy?: string;     // uid de l'auteur (admin ou user Pro)
}

export interface PricingPlan {
  id: UserPlan;
  name: string;
  price: number;
  stripePriceId: string;
  features: string[];
  limits: {
    analysesPerMonth: number;
    exercisesPerMonth: number;
    simulationsPerMonth: number;
  };
  popular?: boolean;
}

export const EXAM_TYPES = [
  "BAC Terminale - Mathématiques",
  "BAC Terminale - Physique-Chimie",
  "BAC Terminale - SVT",
  "BAC Terminale - Français",
  "BAC Terminale - Philosophie",
  "BAC Terminale - Histoire-Géographie",
  "BAC Terminale - SES",
  "BTS - Comptabilité et Gestion",
  "BTS - Commerce International",
  "BTS - Informatique",
  "BTS - Communication",
  "Licence - Droit",
  "Licence - Économie",
  "CPGE - Mathématiques (MP/PC/PSI)",
  "CPGE - Sciences Physiques",
  "Sciences Po - Culture Générale",
  "Sciences Po - Histoire",
  "PASS - Médecine",
  "Concours Fonction Publique - Cat. A",
  "Concours Fonction Publique - Cat. B",
  "HEC/ESSEC - Mathématiques",
  "Médecine - ECN/EDN",
] as const;

export type ExamType = (typeof EXAM_TYPES)[number];
