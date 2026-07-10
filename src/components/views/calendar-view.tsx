"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, AlertTriangle,
  CheckCircle2, Circle, X,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GradientText } from "@/components/ui-primitives";
import { cn, formatDate, daysUntil, isOverdue, obligationTypeLabel } from "@/lib/utils";

export function CalendarView() {
  const { obligations, contracts, selectContract, setView, setObligationStatus } = useAppStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Build events map: { 'YYYY-MM-DD': Obligation[] }
  const eventsByDate = useMemo(() => {
    const map: Record<string, typeof obligations> = {};
    obligations.forEach(o => {
      if (o.dueDate) {
        const d = new Date(o.dueDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if (!map[key]) map[key] = [];
        map[key].push(o);
      }
    });
    return map;
  }, [obligations]);

  const monthStart = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const monthEnd = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
  const startOffset = monthStart.getDay(); // 0 = Sunday
  const daysInMonth = monthEnd.getDate();

  // Build calendar grid (6 weeks)
  const calendarDays: { date: Date | null; key: string | null }[] = [];
  for (let i = 0; i < startOffset; i++) calendarDays.push({ date: null, key: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    calendarDays.push({ date, key });
  }
  while (calendarDays.length % 7 !== 0) calendarDays.push({ date: null, key: null });

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const selectedObligations = selectedDate ? (eventsByDate[selectedDate] || []) : [];

  function prevMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  }
  function nextMonth() {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  }
  function goToday() {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayKey);
  }

  // Upcoming deadlines (next 30 days)
  const upcoming = obligations
    .filter(o => o.dueDate && o.status !== "completed")
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
            <CalendarIcon className="w-3 h-3" /> <span className="tracking-wider">DEADLINE CALENDAR</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            <GradientText>Calendar</GradientText>
          </h1>
          <p className="text-slate-400 mt-1 text-sm">Track all obligation deadlines in one view</p>
        </div>
        <button
          onClick={goToday}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-xs font-medium hover:bg-cyan-500/10 transition-all"
        >
          <CalendarIcon className="w-3.5 h-3.5" /> Today
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <GlassCard className="lg:col-span-2 p-6">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">
              {currentMonth.toLocaleString("en-US", { month: "long", year: "numeric" })}
            </h2>
            <div className="flex items-center gap-1">
              <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-cyan-400 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-cyan-400 transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
              <div key={d} className="text-center text-[10px] text-slate-500 font-medium tracking-wider py-2">
                {d.toUpperCase()}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, i) => {
              if (!day.date || !day.key) {
                return <div key={i} className="aspect-square" />;
              }
              const dayObligations = eventsByDate[day.key] || [];
              const isToday = day.key === todayKey;
              const isSelected = day.key === selectedDate;
              const dayNum = day.date.getDate();
              const isPast = day.date < today && !isToday;
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDate(day.key)}
                  className={cn(
                    "aspect-square rounded-lg p-1.5 flex flex-col items-start text-left transition-all border",
                    isSelected
                      ? "border-cyan-500/50 bg-cyan-500/10"
                      : "border-transparent hover:border-white/10 hover:bg-white/5",
                    isToday && !isSelected && "border-cyan-500/30",
                  )}
                >
                  <span className={cn(
                    "text-xs font-medium",
                    isToday ? "text-cyan-400" : isPast ? "text-slate-600" : "text-slate-300",
                  )}>
                    {dayNum}
                  </span>
                  {dayObligations.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-0.5 w-full">
                      {dayObligations.slice(0, 3).map((o, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            o.priority === "critical" ? "bg-rose-500"
                              : o.priority === "high" ? "bg-amber-400"
                              : o.priority === "medium" ? "bg-cyan-400"
                              : "bg-slate-500",
                          )}
                        />
                      ))}
                      {dayObligations.length > 3 && (
                        <span className="text-[8px] text-slate-500">+{dayObligations.length - 3}</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-white/5 text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Critical</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> High</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400" /> Medium</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> Low</div>
          </div>
        </GlassCard>

        {/* Side panel */}
        <div className="space-y-6">
          {/* Selected day */}
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4">
              {selectedDate
                ? new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                : "Select a date"}
            </h3>
            {selectedDate === null ? (
              <div className="text-center py-6 text-xs text-slate-500">
                Click any date to view obligations due that day.
              </div>
            ) : selectedObligations.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500">
                No obligations due on this date.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin">
                {selectedObligations.map(o => {
                  const contract = contracts.find(c => c.id === o.contractId);
                  const overdue = o.status !== "completed" && isOverdue(o.dueDate);
                  return (
                    <div key={o.id} className={cn(
                      "p-3 rounded-lg border",
                      overdue ? "bg-rose-500/5 border-rose-500/20" : "bg-white/5 border-white/10",
                    )}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="text-xs font-medium leading-snug flex-1">{o.title}</div>
                        <button
                          onClick={() => setObligationStatus(o.id, o.status === "completed" ? "pending" : "completed")}
                          className="shrink-0"
                        >
                          {o.status === "completed"
                            ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            : <Circle className="w-4 h-4 text-slate-500 hover:text-cyan-400" />}
                        </button>
                      </div>
                      {contract && (
                        <button
                          onClick={() => { selectContract(contract.id); setView("contract-details"); }}
                          className="text-[10px] text-cyan-400 hover:text-cyan-300 block truncate w-full text-left"
                        >
                          {contract.title}
                        </button>
                      )}
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500">
                        <span className="px-1.5 py-0.5 rounded bg-white/5">{obligationTypeLabel(o.type)}</span>
                        <span className={cn(
                          "px-1.5 py-0.5 rounded font-medium",
                          o.priority === "critical" ? "bg-rose-500/15 text-rose-400"
                            : o.priority === "high" ? "bg-amber-500/15 text-amber-400"
                            : "bg-cyan-500/10 text-cyan-400",
                        )}>{o.priority}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          {/* Upcoming */}
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" /> Upcoming Deadlines
            </h3>
            <div className="space-y-2 max-h-80 overflow-y-auto scrollbar-thin">
              {upcoming.map(o => {
                const days = daysUntil(o.dueDate);
                const overdue = isOverdue(o.dueDate);
                const contract = contracts.find(c => c.id === o.contractId);
                return (
                  <button
                    key={o.id}
                    onClick={() => {
                      if (o.dueDate) {
                        const d = new Date(o.dueDate);
                        setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
                        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                        setSelectedDate(key);
                      }
                    }}
                    className="w-full text-left p-2.5 rounded-lg hover:bg-white/5 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-9 h-9 rounded-lg flex flex-col items-center justify-center shrink-0 border",
                        overdue ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                          : days !== null && days <= 7 ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                          : "bg-cyan-500/10 border-cyan-500/30 text-cyan-400",
                      )}>
                        <div className="text-xs font-bold leading-none">{days !== null ? Math.abs(days) : "—"}</div>
                        <div className="text-[8px] tracking-wider mt-0.5">{overdue ? "AGO" : "DAYS"}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium truncate">{o.title}</div>
                        <div className="text-[10px] text-slate-500 truncate">{contract?.title}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
