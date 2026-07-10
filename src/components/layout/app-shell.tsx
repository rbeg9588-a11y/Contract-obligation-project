"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard,
  Upload,
  FileText,
  Brain,
  ListTodo,
  Calendar,
  Bell,
  BarChart3,
  Settings,
  User as UserIcon,
  HelpCircle,
  Search,
  LogOut,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import type { AppView } from "@/lib/types";
import { cn, relativeTime } from "@/lib/utils";

interface NavItem {
  view: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "main" | "tools" | "account";
}

const NAV_ITEMS: NavItem[] = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard, group: "main" },
  { view: "upload", label: "Upload Contract", icon: Upload, group: "main" },
  { view: "obligations", label: "Obligations", icon: ListTodo, group: "main" },
  { view: "calendar", label: "Calendar", icon: Calendar, group: "main" },
  { view: "analytics", label: "Analytics", icon: BarChart3, group: "tools" },
  { view: "notifications", label: "Notifications", icon: Bell, group: "tools" },
  { view: "profile", label: "Profile", icon: UserIcon, group: "account" },
  { view: "settings", label: "Settings", icon: Settings, group: "account" },
  { view: "help", label: "Help Center", icon: HelpCircle, group: "account" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentView, setView, sidebarCollapsed, toggleSidebar, user, logout, notifications, contracts, selectContract, searchQuery, setSearchQuery } = useAppStore();

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const recentContracts = contracts.slice(0, 5);

  function handleNavigate(view: AppView) {
    setView(view);
    setMobileOpen(false);
  }

  function handleContractClick(id: string) {
    selectContract(id);
    setView("contract-details");
    setMobileOpen(false);
  }

  const groupedNav = {
    main: NAV_ITEMS.filter(n => n.group === "main"),
    tools: NAV_ITEMS.filter(n => n.group === "tools"),
    account: NAV_ITEMS.filter(n => n.group === "account"),
  };

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-40 glass-strong border-r border-white/5 transition-all duration-300",
          sidebarCollapsed ? "w-20" : "w-64",
        )}
      >
        {/* Logo */}
        <div className="p-4 border-b border-white/5">
          <button
            onClick={() => setView("landing")}
            className="flex items-center gap-2.5 w-full"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-xl glow-blue" />
            </div>
            {!sidebarCollapsed && (
              <div className="overflow-hidden">
                <div className="text-sm font-bold tracking-tight">JARVIS</div>
                <div className="text-[10px] text-cyan-400 -mt-0.5 tracking-widest">CONTRACTS</div>
              </div>
            )}
          </button>
        </div>

        {/* Search */}
        {!sidebarCollapsed && (
          <div className="p-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contracts..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-slate-500 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
              />
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-2 space-y-6">
          {(["main", "tools", "account"] as const).map((group) => (
            <div key={group}>
              {!sidebarCollapsed && (
                <div className="px-3 mb-2 text-[10px] font-semibold text-slate-500 tracking-widest uppercase">
                  {group === "main" ? "Workspace" : group === "tools" ? "Insights" : "Account"}
                </div>
              )}
              <div className="space-y-1">
                {groupedNav[group].map((item) => {
                  const isActive = currentView === item.view;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.view}
                      onClick={() => handleNavigate(item.view)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all relative group",
                        isActive
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent",
                        sidebarCollapsed && "justify-center",
                      )}
                      title={sidebarCollapsed ? item.label : undefined}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeNav"
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-cyan-400"
                        />
                      )}
                      <Icon className="w-4 h-4 shrink-0" />
                      {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
                      {!sidebarCollapsed && item.view === "notifications" && unreadCount > 0 && (
                        <span className="ml-auto px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Recent contracts */}
          {!sidebarCollapsed && recentContracts.length > 0 && (
            <div>
              <div className="px-3 mb-2 text-[10px] font-semibold text-slate-500 tracking-widest uppercase">
                Recent
              </div>
              <div className="space-y-1">
                {recentContracts.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleContractClick(c.id)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all text-left"
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                    <span className="truncate">{c.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Collapse toggle */}
        <div className="p-3 border-t border-white/5">
          <button
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-white/5 transition-all text-xs"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /> Collapse</>}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-72 glass-strong border-r border-white/5 flex flex-col"
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">JARVIS</div>
                    <div className="text-[10px] text-cyan-400 -mt-0.5 tracking-widest">CONTRACTS</div>
                  </div>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = currentView === item.view;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.view}
                      onClick={() => handleNavigate(item.view)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                        isActive
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-slate-400 hover:text-slate-200 hover:bg-white/5",
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                      {item.view === "notifications" && unreadCount > 0 && (
                        <span className="ml-auto px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[10px] font-bold">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className={cn("flex-1 flex flex-col min-w-0 transition-all duration-300", sidebarCollapsed ? "lg:ml-20" : "lg:ml-64")}>
        {/* Top nav */}
        <header className="sticky top-0 z-30 glass-strong border-b border-white/5">
          <div className="flex items-center justify-between px-4 lg:px-8 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden text-slate-400 hover:text-white p-2"
              >
                <Menu className="w-5 h-5" />
              </button>
              {/* Breadcrumb */}
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span className="text-slate-500">Workspace</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-slate-200 font-medium capitalize">
                  {currentView.replace("-", " ")}
                </span>
              </div>
            </div>

            {/* Search (mobile/tablet) */}
            <div className="flex-1 max-w-md mx-4 hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search contracts, obligations..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-slate-500 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                />
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleNavigate("notifications")}
                className="relative p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-white/5 transition-all"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                )}
              </button>

              {/* User menu */}
              <div className="flex items-center gap-3 pl-3 ml-1 border-l border-white/10">
                <div className="hidden sm:block text-right">
                  <div className="text-sm font-medium text-slate-200">{user?.name}</div>
                  <div className="text-[11px] text-slate-500">{user?.jobTitle || "User"}</div>
                </div>
                <button
                  onClick={() => handleNavigate("profile")}
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white hover:scale-105 transition-transform"
                >
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </button>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-all"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* No-legal-advice banner */}
          <div className="px-4 lg:px-8 py-1.5 bg-amber-500/5 border-t border-amber-500/10 flex items-center gap-2 text-[11px] text-amber-300/80">
            <ShieldCheck className="w-3 h-3 shrink-0" />
            <span>Informational tool only — JARVIS Contracts does not provide legal advice. Consult a qualified attorney for legal questions.</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="min-h-[calc(100vh-160px)]"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
