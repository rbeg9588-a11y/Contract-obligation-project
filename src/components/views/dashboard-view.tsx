"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  FileText,
  Clock,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  Upload,
  Calendar as CalendarIcon,
  Activity,
  Brain,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, AnimatedCounter, RiskBadge, GradientText, ScrollReveal } from "@/components/ui-primitives";
import { formatDate, daysUntil, cn, isOverdue } from "@/lib/utils";

export function DashboardView() {
  const { user, contracts, obligations, notifications, setView, selectContract, setObligationStatus } = useAppStore();

  const stats = {
    total: contracts.length,
    active: contracts.filter(c => c.status === "active").length,
    expiring: contracts.filter(c => {
      const d = daysUntil(c.expiryDate);
      return d !== null && d >= 0 && d <= 90;
    }).length,
    expired: contracts.filter(c => isOverdue(c.expiryDate)).length,
    criticalObligations: obligations.filter(o => o.priority === "critical" && o.status !== "completed").length,
    completedObligations: obligations.filter(o => o.status === "completed").length,
  };

  const upcomingObligations = obligations
    .filter(o => o.dueDate && o.status !== "completed")
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  const recentContracts = [...contracts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const recentNotifications = notifications.slice(0, 4);

  const riskDistribution = {
    low: contracts.filter(c => c.riskLevel === "low").length,
    medium: contracts.filter(c => c.riskLevel === "medium").length,
    high: contracts.filter(c => c.riskLevel === "high").length,
    critical: contracts.filter(c => c.riskLevel === "critical").length,
  };

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
            <Sparkles className="w-3 h-3" />
            <span className="tracking-wider">{greeting.toUpperCase()}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Welcome back, <GradientText>{user?.name?.split(" ")[0] || "User"}</GradientText>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            You have <span className="text-amber-400 font-medium">{stats.expiring} contracts expiring</span> within 90 days and <span className="text-rose-400 font-medium">{stats.criticalObligations} critical obligations</span> pending.
          </p>
        </div>
        <button
          onClick={() => setView("upload")}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium text-sm hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
        >
          <Upload className="w-4 h-4" /> Upload Contract
        </button>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScrollReveal delay={0}>
          <GlowCard color="cyan">
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-cyan-400" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-cyan-400/40" />
              </div>
              <div className="text-3xl font-bold">
                <AnimatedCounter value={stats.total} />
              </div>
              <div className="text-xs text-slate-400 mt-1">Total Contracts</div>
              <div className="text-[11px] text-cyan-400/70 mt-2">{stats.active} active</div>
            </div>
          </GlowCard>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <GlowCard color="amber">
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-400" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-amber-400/40" />
              </div>
              <div className="text-3xl font-bold">
                <AnimatedCounter value={stats.expiring} />
              </div>
              <div className="text-xs text-slate-400 mt-1">Expiring (90d)</div>
              <div className="text-[11px] text-amber-400/70 mt-2">Needs attention</div>
            </div>
          </GlowCard>
        </ScrollReveal>

        <ScrollReveal delay={0.16}>
          <GlowCard color="rose">
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-rose-400/40" />
              </div>
              <div className="text-3xl font-bold">
                <AnimatedCounter value={stats.criticalObligations} />
              </div>
              <div className="text-xs text-slate-400 mt-1">Critical Obligations</div>
              <div className="text-[11px] text-rose-400/70 mt-2">High priority</div>
            </div>
          </GlowCard>
        </ScrollReveal>

        <ScrollReveal delay={0.24}>
          <GlowCard color="emerald">
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-emerald-400/40" />
              </div>
              <div className="text-3xl font-bold">
                <AnimatedCounter value={stats.completedObligations} />
              </div>
              <div className="text-xs text-slate-400 mt-1">Completed</div>
              <div className="text-[11px] text-emerald-400/70 mt-2">Obligations done</div>
            </div>
          </GlowCard>
        </ScrollReveal>
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent contracts */}
        <div className="lg:col-span-2 space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" /> Recent Contracts
              </h2>
              <button onClick={() => setView("obligations")} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            {recentContracts.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No contracts yet"
                desc="Upload your first contract to see AI-extracted obligations."
                action={{ label: "Upload", onClick: () => setView("upload") }}
              />
            ) : (
              <div className="space-y-2">
                {recentContracts.map((c, i) => (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => { selectContract(c.id); setView("contract-details"); }}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">{c.title}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">{c.contractType}</span>
                          <span>·</span>
                          <span>Created {formatDate(c.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <RiskBadge level={c.riskLevel} score={c.riskScore} />
                      <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Upcoming deadlines */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-purple-400" /> Upcoming Deadlines
              </h2>
              <button onClick={() => setView("calendar")} className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                Calendar <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            {upcomingObligations.length === 0 ? (
              <EmptyState
                icon={CalendarIcon}
                title="No upcoming deadlines"
                desc="Obligations with due dates will appear here."
              />
            ) : (
              <div className="space-y-2">
                {upcomingObligations.map((o, i) => {
                  const d = daysUntil(o.dueDate);
                  const overdue = d !== null && d < 0;
                  const soon = d !== null && d >= 0 && d <= 7;
                  const contract = contracts.find(c => c.id === o.contractId);
                  return (
                    <motion.div
                      key={o.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-all"
                    >
                      <div className={cn(
                        "w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0 border",
                        overdue ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                          : soon ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                          : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
                      )}>
                        <div className="text-base font-bold leading-none">{d !== null ? Math.abs(d) : "—"}</div>
                        <div className="text-[9px] tracking-wider mt-0.5">{overdue ? "OVER" : "DAYS"}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{o.title}</div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {contract?.title} · Due {formatDate(o.dueDate)}
                        </div>
                      </div>
                      {o.priority === "critical" && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-400 text-[10px] font-bold border border-rose-500/30">
                          CRITICAL
                        </span>
                      )}
                      <button
                        onClick={() => setObligationStatus(o.id, "completed")}
                        className="p-1.5 rounded-md text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 transition-all"
                        title="Mark complete"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* AI summary card */}
          <GlowCard color="cyan">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold">JARVIS AI Insight</div>
                  <div className="text-[10px] text-cyan-400 tracking-wider">PORTFOLIO HEALTH</div>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Your portfolio contains <span className="text-cyan-400 font-medium">{stats.total} contracts</span> with an aggregated risk distribution favoring{" "}
                <span className="text-amber-400 font-medium">{riskDistribution.medium} medium-risk</span> agreements.
                {stats.criticalObligations > 0 && (
                  <> Focus on resolving <span className="text-rose-400 font-medium">{stats.criticalObligations} critical obligations</span> this week.</>
                )}
              </p>
              <div className="mt-4 grid grid-cols-4 gap-2">
                {[
                  { l: "Low", v: riskDistribution.low, c: "text-emerald-400" },
                  { l: "Med", v: riskDistribution.medium, c: "text-amber-400" },
                  { l: "High", v: riskDistribution.high, c: "text-rose-400" },
                  { l: "Crit", v: riskDistribution.critical, c: "text-red-500" },
                ].map((r) => (
                  <div key={r.l} className="text-center p-2 rounded-lg bg-white/5">
                    <div className={cn("text-lg font-bold", r.c)}>{r.v}</div>
                    <div className="text-[10px] text-slate-500">{r.l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <ShieldAlert className="w-3 h-3" />
                  Informational only. Not legal advice.
                </div>
              </div>
            </div>
          </GlowCard>

          {/* Notifications */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" /> Activity
              </h2>
              <button onClick={() => setView("notifications")} className="text-xs text-cyan-400 hover:text-cyan-300">
                All
              </button>
            </div>
            {recentNotifications.length === 0 ? (
              <div className="text-center text-xs text-slate-500 py-6">No activity yet</div>
            ) : (
              <div className="space-y-3">
                {recentNotifications.map((n) => (
                  <div key={n.id} className="flex gap-3">
                    <div className={cn(
                      "w-1.5 h-1.5 rounded-full mt-2 shrink-0",
                      n.type === "warning" || n.type === "error" ? "bg-rose-400"
                        : n.type === "success" ? "bg-emerald-400"
                        : n.type === "reminder" ? "bg-amber-400"
                        : "bg-cyan-400",
                    )} />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-slate-200">{n.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.message}</div>
                      <div className="text-[10px] text-slate-600 mt-1">{formatDate(n.createdAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Quick actions */}
          <GlassCard className="p-6">
            <h2 className="text-sm font-semibold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Upload", icon: Upload, view: "upload" as const },
                { label: "Analytics", icon: TrendingUp, view: "analytics" as const },
                { label: "Calendar", icon: CalendarIcon, view: "calendar" as const },
                { label: "AI Analysis", icon: Brain, view: "ai-analysis" as const },
              ].map((a) => (
                <button
                  key={a.label}
                  onClick={() => setView(a.view)}
                  className="flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-500/30 hover:bg-cyan-500/5 transition-all"
                >
                  <a.icon className="w-5 h-5 text-cyan-400" />
                  <span className="text-xs font-medium">{a.label}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  desc,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="text-center py-10">
      <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-slate-500" />
      </div>
      <div className="text-sm font-medium text-slate-300">{title}</div>
      <div className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">{desc}</div>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-all"
        >
          <Upload className="w-3 h-3" /> {action.label}
        </button>
      )}
    </div>
  );
}
