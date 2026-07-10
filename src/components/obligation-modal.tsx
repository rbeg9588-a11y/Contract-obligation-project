"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, Save, Trash2, Calendar, User, AlertTriangle, Infinity as InfinityIcon,
  Zap, Plus, Edit3,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { cn, generateId, obligationTypeLabel } from "@/lib/utils";
import type { Obligation, ObligationType, Priority, ObligationStatus } from "@/lib/types";
import { toast } from "sonner";

const TYPE_OPTIONS: ObligationType[] = [
  "payment", "delivery", "notice", "compliance", "continuous", "event", "renewal", "termination", "general",
];
const PRIORITY_OPTIONS: Priority[] = ["low", "medium", "high", "critical"];
const STATUS_OPTIONS: ObligationStatus[] = ["pending", "in-progress", "completed", "overdue"];

interface EditObligationModalProps {
  obligation: Obligation | null;
  isOpen: boolean;
  onClose: () => void;
}

export function EditObligationModal({ obligation, isOpen, onClose }: EditObligationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && obligation && (
        <EditObligationModalInner
          key={obligation.id}
          obligation={obligation}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

// Inner component — keyed by obligation id so React remounts on switch,
// letting us initialize state from props without useEffect.
function EditObligationModalInner({
  obligation,
  onClose,
}: {
  obligation: Obligation;
  onClose: () => void;
}) {
  const { updateObligation, deleteObligation } = useAppStore();

  // Initialize once from the obligation (component is remounted on switch)
  const [title, setTitle] = useState(obligation.title);
  const [description, setDescription] = useState(obligation.description);
  const [type, setType] = useState<ObligationType>(obligation.type);
  const [priority, setPriority] = useState<Priority>(obligation.priority);
  const [status, setStatus] = useState<ObligationStatus>(obligation.status);
  const [dueDate, setDueDate] = useState(obligation.dueDate ? obligation.dueDate.slice(0, 10) : "");
  const [responsibleParty, setResponsibleParty] = useState(obligation.responsibleParty || "");
  const [penalty, setPenalty] = useState(obligation.penalty || "");
  const [isContinuous, setIsContinuous] = useState(obligation.isContinuous);
  const [triggerEvent, setTriggerEvent] = useState(obligation.triggerEvent || "");

  function handleSave() {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    const patch: Partial<Obligation> = {
      title: title.trim(),
      description: description.trim(),
      type,
      priority,
      status,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      responsibleParty: responsibleParty.trim() || undefined,
      penalty: penalty.trim() || undefined,
      isContinuous,
      triggerEvent: triggerEvent.trim() || undefined,
    };
    if (dueDate && !obligation.reminderDate) {
      patch.reminderDate = new Date(new Date(dueDate).getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();
    }
    updateObligation(obligation.id, patch);
    toast.success("Obligation updated");
    onClose();
  }

  function handleDelete() {
    if (!confirm(`Delete "${obligation.title}"? This cannot be undone.`)) return;
    deleteObligation(obligation.id);
    toast.success("Obligation deleted");
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin glass-strong rounded-2xl border border-white/10"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-white/10 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
              <Edit3 className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <div className="text-sm font-semibold">Edit Obligation</div>
              <div className="text-[11px] text-slate-500">Update details, priority, due date, and more</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <Field label="Title" required>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
              placeholder="e.g. Pay invoice within 30 days"
            />
          </Field>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all resize-none"
              placeholder="Additional details about this obligation..."
            />
          </Field>

          <div className="grid sm:grid-cols-3 gap-4">
            <Field label="Type">
              <SelectInput value={type} onChange={(v) => setType(v as ObligationType)} options={TYPE_OPTIONS.map(t => ({ value: t, label: obligationTypeLabel(t) }))} />
            </Field>
            <Field label="Priority">
              <SelectInput value={priority} onChange={(v) => setPriority(v as Priority)} options={PRIORITY_OPTIONS.map(p => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))} />
            </Field>
            <Field label="Status">
              <SelectInput value={status} onChange={(v) => setStatus(v as ObligationStatus)} options={STATUS_OPTIONS.map(s => ({ value: s, label: s.replace("-", " ").replace(/\b\w/g, c => c.toUpperCase()) }))} />
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Due Date" icon={Calendar}>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all [color-scheme:dark]"
              />
            </Field>
            <Field label="Responsible Party" icon={User}>
              <input
                value={responsibleParty}
                onChange={(e) => setResponsibleParty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                placeholder="e.g. Sarah Chen, Legal Team"
              />
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Penalty (if any)" icon={AlertTriangle}>
              <input
                value={penalty}
                onChange={(e) => setPenalty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                placeholder="e.g. $50,000 liquidated damages"
              />
            </Field>
            <Field label="Trigger Event (if any)" icon={Zap}>
              <input
                value={triggerEvent}
                onChange={(e) => setTriggerEvent(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                placeholder="e.g. Material breach"
              />
            </Field>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
            <div className="flex items-center gap-2">
              <InfinityIcon className="w-4 h-4 text-purple-400" />
              <div>
                <div className="text-sm font-medium">Continuous Obligation</div>
                <div className="text-[11px] text-slate-500">Ongoing duty without a fixed end date</div>
              </div>
            </div>
            <button
              onClick={() => setIsContinuous(!isContinuous)}
              className={cn(
                "relative w-11 h-6 rounded-full transition-colors",
                isContinuous ? "bg-cyan-500" : "bg-white/10",
              )}
            >
              <motion.div
                layout
                className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                style={{ left: isContinuous ? "22px" : "2px" }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 flex items-center justify-between p-5 border-t border-white/10 bg-background/80 backdrop-blur-xl">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/30 text-rose-400 text-xs font-medium hover:bg-rose-500/10 transition-all"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// "ADD OBLIGATION" MODAL (for manually creating obligations)
// ============================================================
interface AddObligationModalProps {
  contractId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AddObligationModal({ contractId, isOpen, onClose }: AddObligationModalProps) {
  // Use a counter as key so the inner form remounts (and resets) each time
  // the modal is opened. Avoids setState-in-effect lint.
  const [openCount, setOpenCount] = useState(0);
  if (isOpen && openCount === 0) {
    // First render where isOpen=true: bump the key so a fresh form mounts.
    setOpenCount(1);
  }
  if (!isOpen && openCount > 0) {
    setOpenCount(0);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <AddObligationModalInner
          key={`add-${openCount}`}
          contractId={contractId}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function AddObligationModalInner({
  contractId,
  onClose,
}: {
  contractId: string | null;
  onClose: () => void;
}) {
  const { addObligation, contracts } = useAppStore();

  // Fresh state each mount
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ObligationType>("general");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [responsibleParty, setResponsibleParty] = useState("");
  const [penalty, setPenalty] = useState("");
  const [isContinuous, setIsContinuous] = useState(false);

  function handleSave() {
    if (!contractId) {
      toast.error("No contract selected");
      return;
    }
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    const now = new Date().toISOString();
    const obl: Obligation = {
      id: generateId("obl"),
      contractId,
      title: title.trim(),
      description: description.trim(),
      type,
      priority,
      status: "pending",
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      reminderDate: dueDate ? new Date(new Date(dueDate).getTime() - 14 * 24 * 60 * 60 * 1000).toISOString() : undefined,
      responsibleParty: responsibleParty.trim() || undefined,
      penalty: penalty.trim() || undefined,
      isContinuous,
      createdAt: now,
      updatedAt: now,
    };
    addObligation(obl);
    toast.success("Obligation added");
    onClose();
  }

  const contract = contracts.find(c => c.id === contractId);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto scrollbar-thin glass-strong rounded-2xl border border-white/10"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-white/10 bg-background/80 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Add Custom Obligation</div>
                  <div className="text-[11px] text-slate-500 truncate max-w-xs">
                    {contract ? `For: ${contract.title}` : "No contract selected"}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              <Field label="Title" required>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                  placeholder="e.g. Submit quarterly compliance report"
                />
              </Field>

              <Field label="Description">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all resize-none"
                  placeholder="Describe this obligation..."
                />
              </Field>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Type">
                  <SelectInput value={type} onChange={(v) => setType(v as ObligationType)} options={TYPE_OPTIONS.map(t => ({ value: t, label: obligationTypeLabel(t) }))} />
                </Field>
                <Field label="Priority">
                  <SelectInput value={priority} onChange={(v) => setPriority(v as Priority)} options={PRIORITY_OPTIONS.map(p => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))} />
                </Field>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Due Date" icon={Calendar}>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all [color-scheme:dark]"
                  />
                </Field>
                <Field label="Responsible Party" icon={User}>
                  <input
                    value={responsibleParty}
                    onChange={(e) => setResponsibleParty(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                    placeholder="e.g. Legal Team"
                  />
                </Field>
              </div>

              <Field label="Penalty (if any)" icon={AlertTriangle}>
                <input
                  value={penalty}
                  onChange={(e) => setPenalty(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                  placeholder="e.g. 1.5% interest per month"
                />
              </Field>

              <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10">
                <div className="flex items-center gap-2">
                  <InfinityIcon className="w-4 h-4 text-purple-400" />
                  <div>
                    <div className="text-sm font-medium">Continuous Obligation</div>
                    <div className="text-[11px] text-slate-500">Ongoing duty without a fixed end date</div>
                  </div>
                </div>
                <button
                  onClick={() => setIsContinuous(!isContinuous)}
                  className={cn(
                    "relative w-11 h-6 rounded-full transition-colors",
                    isContinuous ? "bg-cyan-500" : "bg-white/10",
                  )}
                >
                  <motion.div
                    layout
                    className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
                    style={{ left: isContinuous ? "22px" : "2px" }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex items-center justify-end gap-2 p-5 border-t border-white/10 bg-background/80 backdrop-blur-xl">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-medium hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all"
              >
                <Plus className="w-4 h-4" /> Add Obligation
              </button>
            </div>
          </motion.div>
    </motion.div>
  );
}

// ============================================================
// SHARED SUB-COMPONENTS
// ============================================================
function Field({
  label, required, icon: Icon, children,
}: {
  label: string;
  required?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
        {Icon && <Icon className="w-3 h-3" />}
        {label}
        {required && <span className="text-rose-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function SelectInput({
  value, onChange, options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 outline-none appearance-none cursor-pointer [color-scheme:dark]"
    >
      {options.map(o => <option key={o.value} value={o.value} className="bg-slate-900">{o.label}</option>)}
    </select>
  );
}
