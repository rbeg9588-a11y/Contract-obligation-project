"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ListTodo, Search, Filter, CheckCircle2, Circle, Clock, AlertTriangle,
  CreditCard, Package, Bell, ShieldCheck, Infinity as InfinityIcon, Zap,
  RefreshCw, XCircle, FileText, Calendar, Pencil, Plus,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GradientText } from "@/components/ui-primitives";
import { EditObligationModal, AddObligationModal } from "@/components/obligation-modal";
import { formatDate, daysUntil, cn, obligationTypeLabel, isOverdue } from "@/lib/utils";
import type { ObligationType, Priority, ObligationStatus, Obligation } from "@/lib/types";

const TYPE_ICONS: Record<ObligationType, React.ComponentType<{ className?: string }>> = {
  payment: CreditCard,
  delivery: Package,
  notice: Bell,
  compliance: ShieldCheck,
  continuous: InfinityIcon,
  event: Zap,
  renewal: RefreshCw,
  termination: XCircle,
  general: FileText,
};

const PRIORITY_COLORS: Record<Priority, string> = {
  low: "border-slate-500/30 text-slate-400",
  medium: "border-cyan-500/30 text-cyan-400",
  high: "border-amber-500/30 text-amber-400",
  critical: "border-rose-500/40 text-rose-400",
};

const STATUS_COLORS: Record<ObligationStatus, string> = {
  pending: "bg-slate-500/15 text-slate-400",
  "in-progress": "bg-cyan-500/15 text-cyan-400",
  completed: "bg-emerald-500/15 text-emerald-400",
  overdue: "bg-rose-500/15 text-rose-400",
};

export function ObligationsView() {
  const { obligations, contracts, setObligationStatus, selectContract, setView } = useAppStore();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<ObligationType | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ObligationStatus | "all">("all");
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

  const filtered = useMemo(() => {
    return obligations.filter(o => {
      if (search && !o.title.toLowerCase().includes(search.toLowerCase()) && !o.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== "all" && o.type !== typeFilter) return false;
      if (priorityFilter !== "all" && o.priority !== priorityFilter) return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      return true;
    }).sort((a, b) => {
      // Sort by due date asc, then priority desc
      if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      const pOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return pOrder[a.priority] - pOrder[b.priority];
    });
  }, [obligations, search, typeFilter, priorityFilter, statusFilter]);

  const stats = useMemo(() => ({
    total: obligations.length,
    pending: obligations.filter(o => o.status === "pending").length,
    completed: obligations.filter(o => o.status === "completed").length,
    overdue: obligations.filter(o => o.status !== "completed" && isOverdue(o.dueDate)).length,
  }), [obligations]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
            <ListTodo className="w-3 h-3" /> <span className="tracking-wider">OBLIGATION TRACKER</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            All <GradientText>obligations</GradientText>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {stats.total} total · {stats.pending} pending · {stats.completed} completed · {stats.overdue} overdue
          </p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          disabled={contracts.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          title={contracts.length === 0 ? "Upload a contract first" : "Add a custom obligation"}
        >
          <Plus className="w-4 h-4" /> Add Obligation
        </button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search obligations..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-slate-500 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
            />
          </div>
          <FilterSelect
            label="Type"
            value={typeFilter}
            onChange={(v) => setTypeFilter(v as any)}
            options={[
              { value: "all", label: "All Types" },
              { value: "payment", label: "Payment" },
              { value: "delivery", label: "Deliverable" },
              { value: "notice", label: "Notice" },
              { value: "compliance", label: "Compliance" },
              { value: "continuous", label: "Continuous" },
              { value: "event", label: "Event-triggered" },
              { value: "renewal", label: "Renewal" },
              { value: "termination", label: "Termination" },
              { value: "general", label: "General" },
            ]}
          />
          <FilterSelect
            label="Priority"
            value={priorityFilter}
            onChange={(v) => setPriorityFilter(v as any)}
            options={[
              { value: "all", label: "All Priorities" },
              { value: "critical", label: "Critical" },
              { value: "high", label: "High" },
              { value: "medium", label: "Medium" },
              { value: "low", label: "Low" },
            ]}
          />
          <FilterSelect
            label="Status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as any)}
            options={[
              { value: "all", label: "All Status" },
              { value: "pending", label: "Pending" },
              { value: "in-progress", label: "In Progress" },
              { value: "completed", label: "Completed" },
              { value: "overdue", label: "Overdue" },
            ]}
          />
        </div>
      </GlassCard>

      {/* Obligation cards */}
      {filtered.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <ListTodo className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <div className="text-sm font-medium text-slate-300">No obligations match your filters</div>
          <div className="text-xs text-slate-500 mt-1">Try adjusting your search or filters</div>
        </GlassCard>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((o, i) => {
              const contract = contracts.find(c => c.id === o.contractId);
              const Icon = TYPE_ICONS[o.type] || FileText;
              const days = daysUntil(o.dueDate);
              const overdue = o.status !== "completed" && isOverdue(o.dueDate);
              const completed = o.status === "completed";
              return (
                <motion.div
                  key={o.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.02 }}
                >
                  <GlassCard hover className={cn("p-5 h-full flex flex-col", overdue && "border-rose-500/30")}>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-9 h-9 rounded-lg flex items-center justify-center border",
                          PRIORITY_COLORS[o.priority],
                        )}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-500 tracking-wider uppercase">
                            {obligationTypeLabel(o.type)}
                          </div>
                          <div className="text-[10px] text-cyan-400">
                            {contract?.contractType}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleEdit(o)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all"
                          title="Edit obligation"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setObligationStatus(o.id, completed ? "pending" : "completed")}
                          className="p-1"
                          title={completed ? "Mark as pending" : "Mark as complete"}
                        >
                          {completed
                            ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            : <Circle className="w-5 h-5 text-slate-500 hover:text-cyan-400 transition-colors" />}
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className={cn("text-sm font-medium leading-snug mb-2", completed && "line-through text-slate-500")}>
                      {o.title}
                    </h3>

                    {/* Description */}
                    {o.description && (
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 mb-3 flex-1">
                        {o.description}
                      </p>
                    )}

                    {/* Contract link */}
                    {contract && (
                      <button
                        onClick={() => { selectContract(contract.id); setView("contract-details"); }}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 text-left truncate mb-3 flex items-center gap-1"
                      >
                        <FileText className="w-3 h-3" /> {contract.title}
                      </button>
                    )}

                    {/* Footer */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-white/5">
                      <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border", PRIORITY_COLORS[o.priority])}>
                        {o.priority}
                      </span>
                      {o.isContinuous && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400">
                          Continuous
                        </span>
                      )}
                      {o.dueDate && (
                        <span className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1",
                          overdue ? "bg-rose-500/15 text-rose-400"
                            : days !== null && days <= 7 ? "bg-amber-500/15 text-amber-400"
                            : "bg-white/5 text-slate-400",
                        )}>
                          <Calendar className="w-3 h-3" />
                          {overdue ? `${Math.abs(days!)}d overdue` : days === 0 ? "Today" : `${days}d left`}
                        </span>
                      )}
                      {o.penalty && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Penalty
                        </span>
                      )}
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Edit Obligation Modal */}
      <EditObligationModal
        obligation={editingObligation}
        isOpen={isEditOpen}
        onClose={handleCloseEdit}
      />

      {/* Add Obligation Modal — defaults to the most recent contract */}
      <AddObligationModal
        contractId={contracts[0]?.id ?? null}
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />
    </div>
  );
}

function FilterSelect({
  label, value, onChange, options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9 pr-8 py-2 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 outline-none appearance-none cursor-pointer min-w-[140px]"
      >
        {options.map(o => <option key={o.value} value={o.value} className="bg-slate-900">{o.label}</option>)}
      </select>
    </div>
  );
}
