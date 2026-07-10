"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  FileText,
  Calendar,
  Users,
  AlertTriangle,
  Shield,
  Brain,
  Download,
  Trash2,
  Sparkles,
  Building2,
  Mail,
  Clock,
  RefreshCw,
  FileWarning,
  CheckCircle2,
  Circle,
  Loader2,
  ScrollText,
  Pencil,
  Plus,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, RiskBadge, GradientText, ScrollReveal } from "@/components/ui-primitives";
import { EditObligationModal, AddObligationModal } from "@/components/obligation-modal";
import { formatDate, daysUntil, formatFileSize, cn, obligationTypeLabel, isOverdue } from "@/lib/utils";
import type { Obligation, Party, Clause } from "@/lib/types";
import { toast } from "sonner";

export function ContractDetailsView() {
  const { contracts, obligations, selectedContractId, setView, deleteContract, setObligationStatus, updateObligation } = useAppStore();
  const contract = contracts.find(c => c.id === selectedContractId);
  const [editingObligation, setEditingObligation] = useState<Obligation | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);

  function handleEdit(o: Obligation) {
    setEditingObligation(o);
    setIsEditOpen(true);
  }
  function handleCloseEdit() {
    setIsEditOpen(false);
    setEditingObligation(null);
  }

  if (!contract) {
    return (
      <div className="text-center py-20">
        <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">Contract not found</h2>
        <p className="text-sm text-slate-400 mb-6">This contract may have been deleted.</p>
        <button
          onClick={() => setView("dashboard")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm hover:bg-cyan-500/20"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const contractObligations = obligations.filter(o => o.contractId === contract.id);
  const daysToExpiry = daysUntil(contract.expiryDate);
  const daysToRenewal = daysUntil(contract.renewalDate);

  function handleDelete() {
    if (confirm(`Delete "${contract!.title}"? This cannot be undone.`)) {
      deleteContract(contract!.id);
      toast.success("Contract deleted");
      setView("dashboard");
    }
  }

  function handleDownloadReport() {
    const report = generateReport(contract!, contractObligations);
    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${contract!.title.replace(/[^a-z0-9]/gi, "_")}_report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  }

  function toggleObligation(o: Obligation) {
    if (o.status === "completed") {
      setObligationStatus(o.id, "pending");
    } else {
      setObligationStatus(o.id, "completed");
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <button
          onClick={() => setView("dashboard")}
          className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2 text-sm w-fit"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-bold tracking-wider">
                {contract.contractType}
              </span>
              <RiskBadge level={contract.riskLevel} score={contract.riskScore} />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{contract.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {contract.fileName}</span>
              <span>·</span>
              <span>{formatFileSize(contract.fileSize)}</span>
              <span>·</span>
              <span>Uploaded {formatDate(contract.createdAt)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setView("ai-analysis")}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-xs font-medium hover:bg-cyan-500/10 transition-all"
            >
              <Brain className="w-3.5 h-3.5" /> AI Analysis
            </button>
            <button
              onClick={handleDownloadReport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/5 transition-all"
            >
              <Download className="w-3.5 h-3.5" /> Report
            </button>
            <button
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/30 text-rose-400 text-xs font-medium hover:bg-rose-500/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Key dates strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KeyDateCard label="Effective Date" value={formatDate(contract.effectiveDate)} icon={Calendar} color="cyan" />
        <KeyDateCard
          label="Expiry Date"
          value={formatDate(contract.expiryDate)}
          sub={daysToExpiry !== null ? `${daysToExpiry >= 0 ? `${daysToExpiry} days left` : `${Math.abs(daysToExpiry)} days overdue`}` : undefined}
          icon={Clock}
          color={isOverdue(contract.expiryDate) ? "rose" : daysToExpiry !== null && daysToExpiry <= 90 ? "amber" : "emerald"}
        />
        <KeyDateCard
          label="Renewal Date"
          value={formatDate(contract.renewalDate)}
          sub={contract.renewalType ? `Auto-renew · ${contract.noticePeriodDays || 0}d notice` : undefined}
          icon={RefreshCw}
          color="purple"
        />
        <KeyDateCard
          label="Notice Period"
          value={contract.noticePeriodDays ? `${contract.noticePeriodDays} days` : "—"}
          sub="Written notice required"
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* AI Summary */}
          <GlowCard color="cyan">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold">AI Executive Summary</div>
                  <div className="text-[10px] text-cyan-400 tracking-wider">JARVIS GENERATED</div>
                </div>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{contract.aiSummary}</p>
              <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-2 text-[11px] text-slate-500">
                <AlertTriangle className="w-3 h-3" /> Informational only. Not legal advice.
              </div>
            </div>
          </GlowCard>

          {/* Obligations */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                Obligations
                <span className="text-xs text-slate-500 font-normal">({contractObligations.length})</span>
              </h2>
              <button onClick={() => setView("obligations")} className="text-xs text-cyan-400 hover:text-cyan-300">
                View all
              </button>
              <button
                onClick={() => setIsAddOpen(true)}
                className="ml-2 inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            {contractObligations.length === 0 ? (
              <div className="text-center py-8 text-sm text-slate-500">No obligations extracted</div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto scrollbar-thin pr-1">
                {contractObligations.map((o, i) => (
                  <ObligationRow
                    key={o.id}
                    obligation={o}
                    onToggle={() => toggleObligation(o)}
                    onEdit={() => handleEdit(o)}
                  />
                ))}
              </div>
            )}
          </GlassCard>

          {/* Clauses */}
          {contract.clauses.length > 0 && (
            <GlassCard className="p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-5">
                <ScrollText className="w-4 h-4 text-purple-400" />
                Important Clauses
                <span className="text-xs text-slate-500 font-normal">({contract.clauses.length})</span>
              </h2>
              <div className="space-y-3">
                {contract.clauses.map((c, i) => (
                  <ClauseCard key={i} clause={c} />
                ))}
              </div>
            </GlassCard>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Parties */}
          <GlassCard className="p-6">
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-cyan-400" /> Parties
            </h2>
            <div className="space-y-3">
              {contract.parties.map((p, i) => (
                <PartyCard key={i} party={p} />
              ))}
              {contract.parties.length === 0 && (
                <div className="text-xs text-slate-500 text-center py-3">No parties detected</div>
              )}
            </div>
          </GlassCard>

          {/* Risk Analysis */}
          <GlowCard color={contract.riskLevel === "critical" || contract.riskLevel === "high" ? "rose" : "emerald"}>
            <div className="p-6">
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-4">
                <Shield className="w-4 h-4 text-cyan-400" /> Risk Analysis
              </h2>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400">Risk Score</span>
                    <span className="font-medium text-cyan-400">{contract.riskScore}/100</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${contract.riskScore}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={cn(
                        "h-full rounded-full",
                        contract.riskScore >= 75 ? "bg-red-500"
                          : contract.riskScore >= 55 ? "bg-rose-500"
                          : contract.riskScore >= 35 ? "bg-amber-500"
                          : "bg-emerald-500",
                      )}
                    />
                  </div>
                </div>
                <div className="space-y-2 text-xs">
                  <RiskFactor label="Penalty exposure" detected={!!contract.penaltyInfo} />
                  <RiskFactor label="Auto-renewal clause" detected={contract.renewalType === "auto"} />
                  <RiskFactor label="Indemnification" detected={contract.clauses.some(c => c.category === "liability")} />
                  <RiskFactor label="IP assignment" detected={contract.clauses.some(c => c.category === "ip")} />
                  <RiskFactor label="Compliance requirements" detected={!!contract.complianceReq} />
                  <RiskFactor label="Insurance requirements" detected={!!contract.insuranceReq} />
                </div>
              </div>
            </div>
          </GlowCard>

          {/* Additional info */}
          {(contract.penaltyInfo || contract.insuranceReq || contract.complianceReq) && (
            <GlassCard className="p-6">
              <h2 className="text-sm font-semibold mb-4">Additional Information</h2>
              <div className="space-y-3">
                {contract.penaltyInfo && (
                  <InfoBlock icon={AlertTriangle} title="Penalty Info" content={contract.penaltyInfo} color="rose" />
                )}
                {contract.insuranceReq && (
                  <InfoBlock icon={Shield} title="Insurance Requirements" content={contract.insuranceReq} color="cyan" />
                )}
                {contract.complianceReq && (
                  <InfoBlock icon={CheckCircle2} title="Compliance Requirements" content={contract.complianceReq} color="emerald" />
                )}
              </div>
            </GlassCard>
          )}
        </div>
      </div>

      {/* Edit Obligation Modal */}
      <EditObligationModal
        obligation={editingObligation}
        isOpen={isEditOpen}
        onClose={handleCloseEdit}
      />

      {/* Add Obligation Modal — scoped to this contract */}
      <AddObligationModal
        contractId={contract.id}
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />
    </div>
  );
}

// ============================================================
// SUB-COMPONENTS
// ============================================================
function KeyDateCard({
  label, value, sub, icon: Icon, color,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: "cyan" | "purple" | "emerald" | "amber" | "rose";
}) {
  const colorMap = {
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    purple: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    amber: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  };
  return (
    <div className="p-4 rounded-xl glass-card">
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-3 border", colorMap[color])}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-[11px] text-slate-500 tracking-wider uppercase">{label}</div>
      <div className="text-sm font-semibold mt-1">{value}</div>
      {sub && <div className="text-[10px] text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}

function ObligationRow({ obligation, onToggle, onEdit }: { obligation: Obligation; onToggle: () => void; onEdit: () => void }) {
  const days = daysUntil(obligation.dueDate);
  const overdue = isOverdue(obligation.dueDate);
  const completed = obligation.status === "completed";
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/5 transition-all group">
      <button
        onClick={onToggle}
        className="mt-0.5 shrink-0"
        title={completed ? "Mark as pending" : "Mark as complete"}
      >
        {completed ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          : <Circle className="w-5 h-5 text-slate-500 hover:text-cyan-400 transition-colors" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className={cn("text-sm font-medium", completed && "line-through text-slate-500")}>
          {obligation.title}
        </div>
        {obligation.description && (
          <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">{obligation.description}</div>
        )}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-400">
            {obligationTypeLabel(obligation.type)}
          </span>
          {obligation.priority === "critical" && (
            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-[10px] text-rose-400 font-bold">
              CRITICAL
            </span>
          )}
          {obligation.isContinuous && (
            <span className="px-1.5 py-0.5 rounded bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-400">
              CONTINUOUS
            </span>
          )}
          {obligation.responsibleParty && (
            <span className="text-[10px] text-slate-500">{obligation.responsibleParty}</span>
          )}
          {obligation.dueDate && (
            <span className={cn("text-[10px]", overdue ? "text-rose-400" : days !== null && days <= 7 ? "text-amber-400" : "text-slate-500")}>
              Due {formatDate(obligation.dueDate)}
              {days !== null && !completed && (
                ` · ${overdue ? `${Math.abs(days)}d overdue` : days === 0 ? "today" : `${days}d`}`
              )}
            </span>
          )}
        </div>
      </div>
      <button
        onClick={onEdit}
        className="p-1.5 rounded-md text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all opacity-0 group-hover:opacity-100 shrink-0"
        title="Edit obligation"
      >
        <Pencil className="w-4 h-4" />
      </button>
    </div>
  );
}

function PartyCard({ party }: { party: Party }) {
  return (
    <div className="p-3 rounded-lg bg-white/5 border border-white/10">
      <div className="flex items-center gap-2 mb-1">
        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center">
          <Building2 className="w-3.5 h-3.5 text-cyan-400" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium truncate">{party.name}</div>
          <div className="text-[11px] text-cyan-400">{party.role}</div>
        </div>
      </div>
      {party.email && (
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1.5">
          <Mail className="w-3 h-3" /> {party.email}
        </div>
      )}
      {party.address && (
        <div className="text-[11px] text-slate-500 mt-1">{party.address}</div>
      )}
    </div>
  );
}

function ClauseCard({ clause }: { clause: Clause }) {
  const severityColor = {
    low: "border-emerald-500/20 text-emerald-400 bg-emerald-500/5",
    medium: "border-amber-500/20 text-amber-400 bg-amber-500/5",
    high: "border-rose-500/20 text-rose-400 bg-rose-500/5",
    critical: "border-red-500/30 text-red-400 bg-red-500/5",
  };
  return (
    <div className="p-4 rounded-lg bg-white/5 border border-white/10">
      <div className="flex items-center justify-between mb-2">
        <div className="text-sm font-medium">{clause.title}</div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-400 capitalize">
            {clause.category.replace("_", " ")}
          </span>
          {clause.severity && (
            <span className={cn("px-2 py-0.5 rounded border text-[10px] font-bold uppercase", severityColor[clause.severity])}>
              {clause.severity}
            </span>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{clause.excerpt}</p>
    </div>
  );
}

function RiskFactor({ label, detected }: { label: string; detected: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-400">{label}</span>
      {detected ? (
        <span className="flex items-center gap-1 text-rose-400">
          <AlertTriangle className="w-3 h-3" /> Detected
        </span>
      ) : (
        <span className="flex items-center gap-1 text-emerald-400">
          <CheckCircle2 className="w-3 h-3" /> None
        </span>
      )}
    </div>
  );
}

function InfoBlock({
  icon: Icon, title, content, color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  content: string;
  color: "rose" | "cyan" | "emerald";
}) {
  const colorMap = {
    rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    cyan: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  };
  return (
    <div>
      <div className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-medium mb-1.5", colorMap[color])}>
        <Icon className="w-3 h-3" /> {title.toUpperCase()}
      </div>
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-4">{content}</p>
    </div>
  );
}

function generateReport(contract: import("@/lib/types").Contract, obligations: Obligation[]): string {
  const lines: string[] = [];
  lines.push("=".repeat(72));
  lines.push("JARVIS CONTRACTS — OBLIGATION REPORT");
  lines.push("=".repeat(72));
  lines.push("");
  lines.push(`Title: ${contract.title}`);
  lines.push(`Type: ${contract.contractType}`);
  lines.push(`Risk Level: ${contract.riskLevel.toUpperCase()} (${contract.riskScore}/100)`);
  lines.push(`Status: ${contract.status}`);
  lines.push(`File: ${contract.fileName}`);
  lines.push(`Uploaded: ${formatDate(contract.createdAt)}`);
  lines.push("");
  lines.push("KEY DATES");
  lines.push("-".repeat(72));
  lines.push(`Effective Date: ${formatDate(contract.effectiveDate)}`);
  lines.push(`Expiry Date: ${formatDate(contract.expiryDate)}`);
  lines.push(`Renewal Date: ${formatDate(contract.renewalDate)}`);
  lines.push(`Notice Period: ${contract.noticePeriodDays ? `${contract.noticePeriodDays} days` : "—"}`);
  lines.push(`Renewal Type: ${contract.renewalType || "—"}`);
  lines.push("");
  lines.push("PARTIES");
  lines.push("-".repeat(72));
  contract.parties.forEach((p, i) => {
    lines.push(`${i + 1}. ${p.name} (${p.role})${p.email ? ` — ${p.email}` : ""}`);
  });
  lines.push("");
  lines.push("AI EXECUTIVE SUMMARY");
  lines.push("-".repeat(72));
  lines.push(contract.aiSummary);
  lines.push("");
  lines.push("OBLIGATIONS");
  lines.push("-".repeat(72));
  obligations.forEach((o, i) => {
    lines.push(`${i + 1}. [${o.priority.toUpperCase()}] ${o.title}`);
    lines.push(`   Type: ${obligationTypeLabel(o.type)}`);
    lines.push(`   Status: ${o.status}`);
    if (o.dueDate) lines.push(`   Due: ${formatDate(o.dueDate)}`);
    if (o.responsibleParty) lines.push(`   Responsible: ${o.responsibleParty}`);
    if (o.description) lines.push(`   Description: ${o.description.slice(0, 200)}`);
    lines.push("");
  });
  if (contract.clauses.length > 0) {
    lines.push("IMPORTANT CLAUSES");
    lines.push("-".repeat(72));
    contract.clauses.forEach((c, i) => {
      lines.push(`${i + 1}. ${c.title} [${c.category}]`);
      lines.push(`   ${c.excerpt.slice(0, 250)}`);
      lines.push("");
    });
  }
  lines.push("=".repeat(72));
  lines.push("DISCLAIMER: This report is informational only and does not");
  lines.push("constitute legal advice. Consult a qualified attorney for");
  lines.push("legal questions.");
  lines.push("=".repeat(72));
  return lines.join("\n");
}
