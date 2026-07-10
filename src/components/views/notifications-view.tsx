"use client";

import { motion } from "framer-motion";
import {
  Bell, BellOff, CheckCheck, Trash2, Info, AlertTriangle, CheckCircle2,
  XCircle, Clock, ArrowRight,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GradientText, EmptyState } from "@/components/ui-primitives";
import { cn, relativeTime } from "@/lib/utils";
import { toast } from "sonner";

export function NotificationsView() {
  const { notifications, markNotificationRead, markAllNotificationsRead, setView, selectContract } = useAppStore();

  const unread = notifications.filter(n => !n.isRead);
  const read = notifications.filter(n => n.isRead);

  function handleClick(id: string, contractId?: string, actionUrl?: string) {
    markNotificationRead(id);
    if (contractId) {
      selectContract(contractId);
      setView("contract-details");
    }
  }

  function handleMarkAll() {
    markAllNotificationsRead();
    toast.success("All notifications marked as read");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
            <Bell className="w-3 h-3" /> <span className="tracking-wider">NOTIFICATIONS</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            <GradientText>Notifications</GradientText>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">
            {unread.length} unread · {notifications.length} total
          </p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={handleMarkAll}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-xs font-medium hover:bg-cyan-500/10 transition-all"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <GlassCard className="p-12">
          <EmptyState
            icon={BellOff}
            title="No notifications yet"
            desc="You'll see reminders about upcoming deadlines, contract renewals, and AI analysis completions here."
          />
        </GlassCard>
      ) : (
        <div className="space-y-6">
          {/* Unread */}
          {unread.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-slate-400 mb-3 tracking-wider">UNREAD · {unread.length}</h2>
              <div className="space-y-2">
                {unread.map((n, i) => (
                  <NotificationRow key={n.id} n={n} onClick={() => handleClick(n.id, n.contractId, n.actionUrl)} delay={i * 0.04} />
                ))}
              </div>
            </div>
          )}
          {/* Read */}
          {read.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold text-slate-500 mb-3 tracking-wider">EARLIER · {read.length}</h2>
              <div className="space-y-2 opacity-60">
                {read.map((n, i) => (
                  <NotificationRow key={n.id} n={n} onClick={() => handleClick(n.id, n.contractId, n.actionUrl)} delay={i * 0.02} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationRow({ n, onClick, delay }: {
  n: import("@/lib/types").NotificationItem;
  onClick: () => void;
  delay: number;
}) {
  const iconMap = {
    info: { icon: Info, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20" },
    warning: { icon: AlertTriangle, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
    success: { icon: CheckCircle2, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
    error: { icon: XCircle, color: "text-rose-400 bg-rose-500/10 border-rose-500/20" },
    reminder: { icon: Clock, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  };
  const m = iconMap[n.type];
  const Icon = m.icon;
  return (
    <motion.button
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className={cn(
        "w-full text-left flex items-start gap-3 p-4 rounded-xl glass-card hover:bg-white/[0.06] transition-all border-l-2",
        !n.isRead && "border-l-cyan-500",
      )}
    >
      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center border shrink-0", m.color)}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-medium">{n.title}</div>
          <div className="text-[10px] text-slate-500 shrink-0">{relativeTime(n.createdAt)}</div>
        </div>
        <div className="text-xs text-slate-400 mt-1 leading-relaxed">{n.message}</div>
        {n.contractId && (
          <div className="text-[10px] text-cyan-400 mt-2 flex items-center gap-1">
            View contract <ArrowRight className="w-3 h-3" />
          </div>
        )}
      </div>
      {!n.isRead && <div className="w-2 h-2 rounded-full bg-cyan-400 shrink-0 mt-1 animate-pulse" />}
    </motion.button>
  );
}
