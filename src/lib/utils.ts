import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatPrice(price: number): string {
  if (price === 0) return "Gratuit";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(price);
}

export function getProbabilityColor(probability: number): string {
  if (probability >= 75) return "text-green-600 bg-green-50";
  if (probability >= 50) return "text-yellow-600 bg-yellow-50";
  if (probability >= 25) return "text-orange-600 bg-orange-50";
  return "text-red-600 bg-red-50";
}

export function getProbabilityLabel(probability: number): string {
  if (probability >= 75) return "Très probable";
  if (probability >= 50) return "Probable";
  if (probability >= 25) return "Possible";
  return "Peu probable";
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case "facile": return "text-green-700 bg-green-100";
    case "moyen": return "text-yellow-700 bg-yellow-100";
    case "difficile": return "text-red-700 bg-red-100";
    default: return "text-gray-700 bg-gray-100";
  }
}

export function calculateProbability(
  occurrences: number,
  totalYears: number,
  lastSeen: number,
  currentYear: number
): number {
  const baseFrequency = (occurrences / totalYears) * 100;
  const yearsSinceLastSeen = currentYear - lastSeen;
  const gapBonus = Math.min(yearsSinceLastSeen * 8, 30);
  const raw = Math.min(baseFrequency + gapBonus, 98);
  return Math.round(raw);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}
