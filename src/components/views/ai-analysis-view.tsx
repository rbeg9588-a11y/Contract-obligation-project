"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft, Brain, Sparkles, Users, Calendar, Clock, Shield, AlertTriangle,
  CreditCard, Package, Bell, RefreshCw, FileText, TrendingUp, Zap, CheckCircle2,
  Activity,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, RiskBadge, GradientText, ScrollReveal, AnimatedCounter } from "@/components/ui-primitives";
import { formatDate, daysUntil, cn, obligationTypeLabel } from "@/lib/utils";

export function AiAnalysisView() {
  const { contracts, obligations, selectedContractId, setView } = useAppStore();
  const contract = contracts.find(c => c.id === selectedContractId);
  if (!contract) {
    return (
      <div className="text-center py-20">
        <Brain className="w-12 h-12 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">No contract selected</h2>
        <button onClick={() => setView("dashboard")} className="text-cyan-400 text-sm hover:text-cyan-300">
          ← Back to Dashboard
        </button>
      </div>
    );
  }
  const contractObligations = obligations.filter(o => o.contractId === contract.id);
  const typeCount = contractObligations.reduce((acc, o) => {
    acc[o.type] = (acc[o.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Timeline events from extracted data
  const timelineEvents = [
    { date: contract.effectiveDate, label: "Effective Date", icon: Calendar, color: "cyan" },
    ...(contractObligations.filter(o => o.dueDate).slice(0, 4).map(o => ({
      date: o.dueDate, label: o.title, icon: o.type === "payment" ? CreditCard : Package, color: "purple",
    }))),
    { date: contract.renewalDate, label: "Renewal Decision", icon: RefreshCw, color: "amber" },
    { date: contract.expiryDate, label: "Expiry Date", icon: Clock, color: "rose" },
  ].filter(e => e.date).sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <button onClick={() => setView("contract-details")} className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2 text-sm mb-3">
          <ArrowLeft className="w-4 h-4" /> Back to Contract
        </button>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <Sparkles className="w-3 h-3" /> <span className="tracking-wider">JARVIS AI ANALYSIS</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText>Deep analysis</GradientText> · {contract.title}
        </h1>
      </div>

      {/* Risk score visualization */}
      <GlowCard color={contract.riskLevel === "critical" || contract.riskLevel === "high" ? "rose" : "cyan"}>
        <div className="p-8">
          <div className="grid lg:grid-cols-3 gap-6 items-center">
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-40 h-40 -rotate-90">
                  <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <motion.circle
                    cx="80" cy="80" r="68" fill="none"
                    stroke={contract.riskScore >= 75 ? "#ef4444" : contract.riskScore >= 55 ? "#f43f5e" : contract.riskScore >= 35 ? "#f59e0b" : "#10b981"}
                    strokeWidth="8" strokeLinecap="round"
                    initial={{ strokeDasharray: "0 427" }}
                    animate={{ strokeDasharray: `${(contract.riskScore / 100) * 427} 427` }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-bold">
                    <AnimatedCounter value={contract.riskScore} />
                  </div>
                  <div className="text-[10px] text-slate-500 tracking-widest">RISK SCORE</div>
                </div>
              </div>
              <RiskBadge level={contract.riskLevel} className="mt-4" />
            </div>
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Brain className="w-4 h-4 text-cyan-400" /> Risk Assessment
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                {contract.riskScore >= 75
                  ? "This contract presents critical risk factors requiring immediate legal review. High penalty exposure, indemnification clauses, and complex compliance requirements significantly elevate the risk profile."
                  : contract.riskScore >= 55
                  ? "Elevated risk detected. Multiple high-impact clauses including penalties, IP assignment, and auto-renewal provisions warrant careful monitoring and legal consultation."
                  : contract.riskScore >= 35
                  ? "Moderate risk profile. Standard commercial terms with typical obligation density. Monitor renewal dates and payment deadlines."
                  : "Low risk contract. Minimal penalty exposure, clear terms, and manageable obligation count. Routine monitoring sufficient."}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <RiskChip label="Penalty Exposure" detected={!!contract.penaltyInfo} />
                <RiskChip label="Auto-Renewal" detected={contract.renewalType === "auto"} />
                <RiskChip label="IP Assignment" detected={contract.clauses.some(c => c.category === "ip")} />
                <RiskChip label="Indemnification" detected={contract.clauses.some(c => c.category === "liability")} />
                <RiskChip label="Insurance Required" detected={!!contract.insuranceReq} />
                <RiskChip label="Compliance Burden" detected={!!contract.complianceReq} />
              </div>
            </div>
          </div>
        </div>
      </GlowCard>

      {/* AI Summary */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-sm font-semibold">AI Executive Summary</div>
            <div className="text-[10px] text-cyan-400 tracking-wider">GENERATED BY GLM-4.6</div>
          </div>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{contract.aiSummary}</p>
        <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[11px] text-slate-500">
          <AlertTriangle className="w-3 h-3" /> Informational only. Not legal advice. Always consult a qualified attorney.
        </div>
      </GlassCard>

      {/* Extracted entities grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" /> Extracted Entities
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <EntityCard icon={FileText} label="Contract Type" value={contract.contractType} />
          <EntityCard icon={Users} label="Parties" value={`${contract.parties.length} detected`} />
          <EntityCard icon={Calendar} label="Effective Date" value={formatDate(contract.effectiveDate)} />
          <EntityCard icon={Clock} label="Expiry Date" value={formatDate(contract.expiryDate)} />
          <EntityCard icon={RefreshCw} label="Renewal" value={contract.renewalType === "auto" ? "Automatic" : contract.renewalType === "manual" ? "Manual" : "None"} />
          <EntityCard icon={Bell} label="Notice Period" value={contract.noticePeriodDays ? `${contract.noticePeriodDays} days` : "—"} />
          <EntityCard icon={CheckCircle2} label="Obligations" value={`${contractObligations.length} extracted`} />
          <EntityCard icon={Shield} label="Clauses" value={`${contract.clauses.length} identified`} />
          <EntityCard icon={AlertTriangle} label="Penalties" value={contract.penaltyInfo ? "Detected" : "None"} />
        </div>
      </div>

      {/* Obligation breakdown */}
      <GlassCard className="p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-purple-400" /> Obligation Breakdown
        </h2>
        <div className="space-y-3">
          {Object.entries(typeCount).map(([type, count]) => {
            const pct = (count / contractObligations.length) * 100;
            return (
              <div key={type}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-300">{obligationTypeLabel(type as any)}</span>
                  <span className="text-slate-500">{count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Timeline */}
      <GlassCard className="p-6">
        <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> Contract Timeline
        </h2>
        <div className="relative pl-8">
          <div className="absolute left-3 top-2 bottom-2 w-px bg-gradient-to-b from-cyan-500/40 via-purple-500/40 to-rose-500/40" />
          {timelineEvents.map((event, i) => {
            const Icon = event.icon;
            const days = daysUntil(event.date);
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative pb-6 last:pb-0"
              >
                <div className={cn(
                  "absolute -left-[26px] w-6 h-6 rounded-full border-2 flex items-center justify-center bg-background",
                  event.color === "cyan" && "border-cyan-500 text-cyan-400",
                  event.color === "purple" && "border-purple-500 text-purple-400",
                  event.color === "amber" && "border-amber-500 text-amber-400",
                  event.color === "rose" && "border-rose-500 text-rose-400",
                )}>
                  <Icon className="w-3 h-3" />
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium">{event.label}</div>
                    <div className="text-xs text-slate-500">{formatDate(event.date)}</div>
                  </div>
                  {days !== null && (
                    <span className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-medium",
                      days < 0 ? "bg-rose-500/15 text-rose-400"
                        : days <= 30 ? "bg-amber-500/15 text-amber-400"
                        : "bg-cyan-500/10 text-cyan-400",
                    )}>
                      {days < 0 ? `${Math.abs(days)}d ago` : days === 0 ? "Today" : `in ${days}d`}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}

function RiskChip({ label, detected }: { label: string; detected: boolean }) {
  return (
    <div className={cn(
      "flex items-center justify-between px-3 py-2 rounded-lg border text-xs",
      detected ? "bg-rose-500/10 border-rose-500/30 text-rose-400" : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400",
    )}>
      <span>{label}</span>
      {detected ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
    </div>
  );
}

function EntityCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg glass-card">
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className="w-3.5 h-3.5 text-cyan-400" />
        <span className="text-[10px] text-slate-500 tracking-wider uppercase">{label}</span>
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
