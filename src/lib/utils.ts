// ============================================================
// UTILITY FUNCTIONS
// ============================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { RiskLevel, ObligationStatus, Priority, ObligationType } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================
// DATE UTILITIES
// ============================================================
export function formatDate(iso?: string, opts?: Intl.DateTimeFormatOptions): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", opts ?? { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function daysUntil(iso?: string): number | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  d.setHours(0, 0, 0, 0);
  const diff = d.getTime() - now.getTime();
  return Math.round(diff / (1000 * 60 * 60 * 24));
}

export function relativeTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.round(diffMs / 1000);
  const diffMin = Math.round(diffSec / 60);
  const diffHr = Math.round(diffMin / 60);
  const diffDay = Math.round(diffHr / 24);
  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return formatDate(iso);
}

export function isOverdue(iso?: string): boolean {
  const d = daysUntil(iso);
  return d !== null && d < 0;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

// ============================================================
// FILE UTILITIES
// ============================================================
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function getFileIcon(mimeType: string): string {
  if (mimeType.includes("pdf")) return "pdf";
  if (mimeType.includes("word") || mimeType.includes("docx")) return "doc";
  if (mimeType.includes("text")) return "txt";
  return "file";
}

// ============================================================
// RISK / STATUS HELPERS
// ============================================================
export function riskColor(level: RiskLevel): string {
  switch (level) {
    case "low": return "text-emerald-400";
    case "medium": return "text-amber-400";
    case "high": return "text-rose-400";
    case "critical": return "text-red-500";
  }
}

export function riskBg(level: RiskLevel): string {
  switch (level) {
    case "low": return "bg-emerald-500/10 border-emerald-500/30";
    case "medium": return "bg-amber-500/10 border-amber-500/30";
    case "high": return "bg-rose-500/10 border-rose-500/30";
    case "critical": return "bg-red-500/15 border-red-500/40";
  }
}

export function statusColor(status: ObligationStatus): string {
  switch (status) {
    case "pending": return "text-slate-400";
    case "in-progress": return "text-cyan-400";
    case "completed": return "text-emerald-400";
    case "overdue": return "text-rose-400";
  }
}

export function priorityColor(p: Priority): string {
  switch (p) {
    case "low": return "text-slate-400";
    case "medium": return "text-cyan-400";
    case "high": return "text-amber-400";
    case "critical": return "text-rose-400";
  }
}

export function obligationTypeLabel(t: ObligationType): string {
  const map: Record<ObligationType, string> = {
    payment: "Payment",
    delivery: "Deliverable",
    notice: "Notice",
    compliance: "Compliance",
    continuous: "Continuous",
    event: "Event-triggered",
    renewal: "Renewal",
    termination: "Termination",
    general: "General",
  };
  return map[t];
}

export function obligationTypeIcon(t: ObligationType): string {
  const map: Record<ObligationType, string> = {
    payment: "credit-card",
    delivery: "package",
    notice: "bell",
    compliance: "shield-check",
    continuous: "infinity",
    event: "zap",
    renewal: "refresh-cw",
    termination: "x-circle",
    general: "file-text",
  };
  return map[t];
}

// ============================================================
// ID GENERATION
// ============================================================
export function generateId(prefix = "id"): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

// ============================================================
// LEGAL DISCLAIMER
// ============================================================
export const LEGAL_DISCLAIMER =
  "JARVIS Contracts provides AI-assisted summaries and reminders for informational purposes only. It does not constitute legal advice. Always consult a qualified attorney for legal questions.";
