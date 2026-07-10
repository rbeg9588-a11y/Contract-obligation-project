// ============================================================
// CORE TYPE DEFINITIONS
// Contract Obligation Reminder System
// ============================================================

export type RiskLevel = "low" | "medium" | "high" | "critical";
export type ContractStatus = "active" | "expiring" | "expired" | "draft" | "archived";
export type ObligationType =
  | "payment"
  | "delivery"
  | "notice"
  | "compliance"
  | "continuous"
  | "event"
  | "renewal"
  | "termination"
  | "general";
export type ObligationStatus = "pending" | "in-progress" | "completed" | "overdue";
export type Priority = "low" | "medium" | "high" | "critical";

export interface Party {
  name: string;
  role: string; // "Provider" | "Client" | "Vendor" | "Contractor" | etc.
  email?: string;
  address?: string;
}

export interface Clause {
  title: string;
  category: string; // "termination" | "renewal" | "penalty" | "confidentiality" | "ip" | "liability" | "governing_law" | "force_majeure"
  excerpt: string;
  severity?: RiskLevel;
}

export interface Obligation {
  id: string;
  contractId: string;
  title: string;
  description: string;
  type: ObligationType;
  responsibleParty?: string;
  dueDate?: string; // ISO
  reminderDate?: string; // ISO
  priority: Priority;
  status: ObligationStatus;
  penalty?: string;
  isContinuous: boolean;
  triggerEvent?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface Contract {
  id: string;
  userId: string;
  title: string;
  contractType: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  rawText: string;
  status: ContractStatus;
  riskLevel: RiskLevel;
  riskScore: number; // 0-100
  aiSummary: string;
  effectiveDate?: string;
  expiryDate?: string;
  renewalDate?: string;
  noticePeriodDays?: number;
  parties: Party[];
  clauses: Clause[];
  penaltyInfo?: string;
  insuranceReq?: string;
  complianceReq?: string;
  renewalType?: "auto" | "manual" | "none";
  createdAt: string;
  updatedAt: string;
}

export interface Reminder {
  id: string;
  contractId: string;
  obligationId?: string;
  title: string;
  message: string;
  dueDate: string;
  offsetDays: number;
  status: "scheduled" | "sent" | "dismissed" | "snoozed";
  channel: "in-app" | "email" | "both";
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  contractId?: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error" | "reminder";
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  avatarUrl?: string;
  company?: string;
  jobTitle?: string;
  preferences?: {
    theme: "dark" | "light";
    density: "comfortable" | "compact";
    emailNotifications: boolean;
    reminderLeadTimeDays: number;
  };
  createdAt: string;
}

// AI Extraction result
export interface AiExtractionResult {
  contractType: string;
  parties: Party[];
  effectiveDate?: string;
  expiryDate?: string;
  renewalDate?: string;
  noticePeriodDays?: number;
  obligations: Omit<Obligation, "id" | "contractId" | "createdAt" | "updatedAt">[];
  clauses: Clause[];
  penaltyInfo?: string;
  insuranceReq?: string;
  complianceReq?: string;
  riskLevel: RiskLevel;
  riskScore: number;
  aiSummary: string;
  renewalType?: "auto" | "manual" | "none";
}

// View types for app navigation
export type AppView =
  | "landing"
  | "login"
  | "register"
  | "dashboard"
  | "upload"
  | "contract-details"
  | "ai-analysis"
  | "obligations"
  | "calendar"
  | "notifications"
  | "analytics"
  | "settings"
  | "profile"
  | "help"
  | "404";
