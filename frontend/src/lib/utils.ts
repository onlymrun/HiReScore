import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number): string {
  return `${Math.round(score)}%`;
}

export function getScoreColor(score: number): string {
  if (score >= 75) return "text-accent-green";
  if (score >= 50) return "text-accent-amber";
  return "text-accent-red";
}

export function getScoreBg(score: number): string {
  if (score >= 75) return "bg-accent-green/10";
  if (score >= 50) return "bg-accent-amber/10";
  return "bg-accent-red/10";
}