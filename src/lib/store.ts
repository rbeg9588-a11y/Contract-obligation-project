// ============================================================
// APPLICATION STATE STORE (Zustand + persist)
// ============================================================

"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AppView,
  Contract,
  NotificationItem,
  Obligation,
  ObligationStatus,
  Reminder,
  User,
} from "./types";
import { generateId } from "./utils";
import {
  SAMPLE_CONTRACTS,
  extractContractData,
  buildContractFromExtraction,
} from "./ai-extraction";

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  // Navigation
  currentView: AppView;
  selectedContractId: string | null;
  // Data
  contracts: Contract[];
  obligations: Obligation[];
  reminders: Reminder[];
  notifications: NotificationItem[];
  // UI state
  sidebarCollapsed: boolean;
  searchQuery: string;
  // Auth actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, company?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  // Navigation actions
  setView: (view: AppView) => void;
  selectContract: (id: string | null) => void;
  toggleSidebar: () => void;
  setSearchQuery: (q: string) => void;
  // Contract actions
  addContract: (contract: Contract, obligations: Obligation[]) => void;
  deleteContract: (id: string) => void;
  updateContract: (id: string, patch: Partial<Contract>) => void;
  // Obligation actions
  updateObligation: (id: string, patch: Partial<Obligation>) => void;
  setObligationStatus: (id: string, status: ObligationStatus) => void;
  addObligation: (obligation: Obligation) => void;
  deleteObligation: (id: string) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<NotificationItem, "id" | "createdAt" | "isRead">) => void;
  // Seed
  seedDemoData: () => void;
  // Profile
  updateProfile: (patch: Partial<User>) => void;
}

// Demo user
const DEMO_USER: User = {
  id: "user_demo",
  email: "demo@jarviscontracts.ai",
  name: "Alex Chen",
  role: "admin",
  company: "Quantum Legal Tech",
  jobTitle: "General Counsel",
  preferences: {
    theme: "dark",
    density: "comfortable",
    emailNotifications: true,
    reminderLeadTimeDays: 14,
  },
  createdAt: new Date("2024-08-15").toISOString(),
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      currentView: "landing",
      selectedContractId: null,
      contracts: [],
      obligations: [],
      reminders: [],
      notifications: [],
      sidebarCollapsed: false,
      searchQuery: "",

      login: async (email, _password) => {
        await new Promise((r) => setTimeout(r, 600));
        if (!email.includes("@")) return { success: false, error: "Please enter a valid email." };
        if (_password.length < 4) return { success: false, error: "Password must be at least 4 characters." };
        const user: User = { ...DEMO_USER, email, name: email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, c => c.toUpperCase()) };
        set({ user, isAuthenticated: true, currentView: "dashboard" });
        // Seed demo data on first login if empty
        if (get().contracts.length === 0) {
          setTimeout(() => get().seedDemoData(), 100);
        }
        return { success: true };
      },

      register: async (email, _password, name, company) => {
        await new Promise((r) => setTimeout(r, 800));
        if (!email.includes("@")) return { success: false, error: "Please enter a valid email." };
        if (_password.length < 6) return { success: false, error: "Password must be at least 6 characters." };
        if (!name.trim()) return { success: false, error: "Name is required." };
        const user: User = { ...DEMO_USER, email, name, company, id: generateId("user") };
        set({ user, isAuthenticated: true, currentView: "dashboard" });
        setTimeout(() => get().seedDemoData(), 100);
        return { success: true };
      },

      logout: () => {
        set({ user: null, isAuthenticated: false, currentView: "landing", selectedContractId: null });
      },

      setView: (view) => set({ currentView: view }),
      selectContract: (id) => set({ selectedContractId: id }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSearchQuery: (q) => set({ searchQuery: q }),

      addContract: (contract, obligations) => {
        set((s) => ({
          contracts: [contract, ...s.contracts],
          obligations: [...s.obligations, ...obligations],
          notifications: [
            {
              id: generateId("ntf"),
              userId: contract.userId,
              contractId: contract.id,
              title: "Contract Analyzed",
              message: `"${contract.title}" has been processed. ${obligations.length} obligations extracted. Risk level: ${contract.riskLevel}.`,
              type: "success",
              isRead: false,
              createdAt: new Date().toISOString(),
            },
            ...s.notifications,
          ],
        }));
      },

      deleteContract: (id) => {
        set((s) => ({
          contracts: s.contracts.filter((c) => c.id !== id),
          obligations: s.obligations.filter((o) => o.contractId !== id),
          reminders: s.reminders.filter((r) => r.contractId !== id),
          notifications: s.notifications.filter((n) => n.contractId !== id),
        }));
      },

      updateContract: (id, patch) => {
        set((s) => ({
          contracts: s.contracts.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c)),
        }));
      },

      updateObligation: (id, patch) => {
        set((s) => ({
          obligations: s.obligations.map((o) => (o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o)),
        }));
      },

      setObligationStatus: (id, status) => {
        get().updateObligation(id, { status });
        if (status === "completed") {
          const obl = get().obligations.find(o => o.id === id);
          if (obl) {
            const contract = get().contracts.find(c => c.id === obl.contractId);
            set((s) => ({
              notifications: [
                {
                  id: generateId("ntf"),
                  userId: s.user?.id || "",
                  contractId: obl.contractId,
                  title: "Obligation Completed",
                  message: `"${obl.title}"${contract ? ` from "${contract.title}"` : ""} marked as completed.`,
                  type: "success",
                  isRead: false,
                  createdAt: new Date().toISOString(),
                },
                ...s.notifications,
              ],
            }));
          }
        }
      },

      addObligation: (obligation) => {
        set((s) => ({
          obligations: [obligation, ...s.obligations],
        }));
      },

      deleteObligation: (id) => {
        set((s) => ({
          obligations: s.obligations.filter((o) => o.id !== id),
          reminders: s.reminders.filter((r) => r.obligationId !== id),
        }));
      },

      markNotificationRead: (id) => {
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
        }));
      },

      markAllNotificationsRead: () => {
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
        }));
      },

      addNotification: (n) => {
        set((s) => ({
          notifications: [
            { ...n, id: generateId("ntf"), isRead: false, createdAt: new Date().toISOString() },
            ...s.notifications,
          ],
        }));
      },

      updateProfile: (patch) => {
        set((s) => ({ user: s.user ? { ...s.user, ...patch } : null }));
      },

      seedDemoData: () => {
        if (get().contracts.length > 0) return;
        const userId = get().user?.id || "user_demo";
        const seedKeys = ["msa", "nda", "employment", "sows", "lease"];
        const contracts: Contract[] = [];
        const obligations: Obligation[] = [];
        const notifications: NotificationItem[] = [];

        for (const key of seedKeys) {
          const sample = SAMPLE_CONTRACTS[key];
          const extraction = extractContractData(sample.text, sample.title);
          const { contract, obligations: obls } = buildContractFromExtraction(
            extraction,
            `${sample.title}.txt`,
            sample.text.length,
            "text/plain",
            sample.text,
            userId,
            sample.title,
          );
          // Vary creation dates for realistic timeline
          const daysAgo = Math.floor(Math.random() * 30) + 1;
          const created = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
          contract.createdAt = created;
          contracts.push(contract);
          obligations.push(...obls);
        }

        // Generate some notifications
        notifications.push({
          id: generateId("ntf"),
          userId,
          contractId: contracts[0]?.id,
          title: "Critical Deadline Approaching",
          message: `"${contracts[0]?.title}" has a renewal decision due in 60 days. Review and provide notice if non-renewing.`,
          type: "warning",
          isRead: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        });
        notifications.push({
          id: generateId("ntf"),
          userId,
          contractId: contracts[2]?.id,
          title: "Payment Due Soon",
          message: `An invoice of $45,000 is due within 7 days for "${contracts[2]?.title}".`,
          type: "reminder",
          isRead: false,
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        });
        notifications.push({
          id: generateId("ntf"),
          userId,
          title: "Welcome to JARVIS Contracts",
          message: "Your AI-powered obligation intelligence platform is ready. We've loaded 5 sample contracts to explore.",
          type: "success",
          isRead: false,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        });

        set({ contracts, obligations, notifications });
      },
    }),
    {
      name: "jarvis-contracts-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user: s.user,
        isAuthenticated: s.isAuthenticated,
        contracts: s.contracts,
        obligations: s.obligations,
        reminders: s.reminders,
        notifications: s.notifications,
      }),
    },
  ),
);
