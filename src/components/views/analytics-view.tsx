"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3, TrendingUp, FileText, AlertTriangle, PieChart, Activity,
  ArrowUpRight, Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer, PieChart as RechartsPie, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  LineChart, Line, AreaChart, Area, RadialBarChart, RadialBar,
  Legend,
} from "recharts";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, GradientText, ScrollReveal, AnimatedCounter } from "@/components/ui-primitives";

const CHART_COLORS = {
  cyan: "#00d4ff",
  purple: "#a855f7",
  emerald: "#10b981",
  amber: "#f59e0b",
  rose: "#f43f5e",
  red: "#ef4444",
};

export function AnalyticsView() {
  const { contracts, obligations } = useAppStore();

  // Compute analytics
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    contracts.forEach(c => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    return [
      { name: "Active", value: counts.active || 0, color: CHART_COLORS.emerald },
      { name: "Expiring", value: counts.expiring || 0, color: CHART_COLORS.amber },
      { name: "Expired", value: counts.expired || 0, color: CHART_COLORS.rose },
      { name: "Draft", value: counts.draft || 0, color: CHART_COLORS.cyan },
      { name: "Archived", value: counts.archived || 0, color: CHART_COLORS.purple },
    ].filter(d => d.value > 0);
  }, [contracts]);

  const riskData = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, critical: 0 };
    contracts.forEach(c => { counts[c.riskLevel]++; });
    return [
      { name: "Low", value: counts.low, fill: CHART_COLORS.emerald },
      { name: "Medium", value: counts.medium, fill: CHART_COLORS.amber },
      { name: "High", value: counts.high, fill: CHART_COLORS.rose },
      { name: "Critical", value: counts.critical, fill: CHART_COLORS.red },
    ];
  }, [contracts]);

  const obligationTypeData = useMemo(() => {
    const counts: Record<string, number> = {};
    obligations.forEach(o => {
      counts[o.type] = (counts[o.type] || 0) + 1;
    });
    const labels: Record<string, string> = {
      payment: "Payment", delivery: "Delivery", notice: "Notice",
      compliance: "Compliance", continuous: "Continuous", event: "Event",
      renewal: "Renewal", termination: "Termination", general: "General",
    };
    return Object.entries(counts).map(([type, count]) => ({
      name: labels[type] || type,
      value: count,
    })).sort((a, b) => b.value - a.value);
  }, [obligations]);

  const monthlyData = useMemo(() => {
    // Last 6 months of contract uploads + obligation completions
    const months: { month: string; uploads: number; obligations: number }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthLabel = d.toLocaleString("en-US", { month: "short" });
      const uploads = contracts.filter(c => {
        const cd = new Date(c.createdAt);
        return cd.getMonth() === d.getMonth() && cd.getFullYear() === d.getFullYear();
      }).length;
      // For demo: random obligation data tied to actual data
      const obligationsCount = Math.round(uploads * (2 + Math.random() * 2));
      months.push({ month: monthLabel, uploads, obligations: obligationsCount });
    }
    return months;
  }, [contracts]);

  const upcomingDeadlines = useMemo(() => {
    const buckets = [
      { name: "Overdue", count: 0, color: CHART_COLORS.rose },
      { name: "7 days", count: 0, color: CHART_COLORS.red },
      { name: "30 days", count: 0, color: CHART_COLORS.amber },
      { name: "90 days", count: 0, color: CHART_COLORS.cyan },
      { name: "90+ days", count: 0, color: CHART_COLORS.purple },
    ];
    obligations.forEach(o => {
      if (o.status === "completed" || !o.dueDate) return;
      const d = new Date(o.dueDate);
      const now = new Date();
      const diff = (d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      if (diff < 0) buckets[0].count++;
      else if (diff <= 7) buckets[1].count++;
      else if (diff <= 30) buckets[2].count++;
      else if (diff <= 90) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [obligations]);

  const avgRisk = contracts.length > 0
    ? Math.round(contracts.reduce((sum, c) => sum + c.riskScore, 0) / contracts.length)
    : 0;

  const completedRate = obligations.length > 0
    ? Math.round((obligations.filter(o => o.status === "completed").length / obligations.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <BarChart3 className="w-3 h-3" /> <span className="tracking-wider">PORTFOLIO ANALYTICS</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText>Analytics</GradientText> & insights
        </h1>
        <p className="text-slate-400 mt-1 text-sm">
          Visualize your contract portfolio, risk distribution, and obligation trends
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <ScrollReveal delay={0}>
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <ArrowUpRight className="w-3 h-3 text-cyan-400/40" />
            </div>
            <div className="text-2xl font-bold"><AnimatedCounter value={contracts.length} /></div>
            <div className="text-[11px] text-slate-400">Total Contracts</div>
          </GlassCard>
        </ScrollReveal>
        <ScrollReveal delay={0.08}>
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <Activity className="w-4 h-4 text-purple-400" />
              <ArrowUpRight className="w-3 h-3 text-purple-400/40" />
            </div>
            <div className="text-2xl font-bold"><AnimatedCounter value={obligations.length} /></div>
            <div className="text-[11px] text-slate-400">Obligations Tracked</div>
          </GlassCard>
        </ScrollReveal>
        <ScrollReveal delay={0.16}>
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <ArrowUpRight className="w-3 h-3 text-amber-400/40" />
            </div>
            <div className="text-2xl font-bold"><AnimatedCounter value={avgRisk} /></div>
            <div className="text-[11px] text-slate-400">Avg Risk Score</div>
          </GlassCard>
        </ScrollReveal>
        <ScrollReveal delay={0.24}>
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <ArrowUpRight className="w-3 h-3 text-rose-400/40" />
            </div>
            <div className="text-2xl font-bold"><AnimatedCounter value={completedRate} suffix="%" /></div>
            <div className="text-[11px] text-slate-400">Completion Rate</div>
          </GlassCard>
        </ScrollReveal>
      </div>

      {/* Charts grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Contracts by status */}
        <ScrollReveal>
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan-400" /> Contracts by Status
            </h3>
            {statusData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <RechartsPie>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,16,35,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(v) => <span className="text-xs text-slate-300">{v}</span>}
                  />
                </RechartsPie>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </ScrollReveal>

        {/* Risk distribution */}
        <ScrollReveal delay={0.08}>
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" /> Risk Distribution
            </h3>
            {contracts.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <RadialBarChart
                  innerRadius="30%"
                  outerRadius="100%"
                  data={riskData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar background dataKey="value" cornerRadius={8} />
                  <Legend
                    iconType="circle"
                    formatter={(v) => <span className="text-xs text-slate-300">{v}</span>}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,16,35,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </ScrollReveal>

        {/* Upcoming deadlines */}
        <ScrollReveal delay={0.16}>
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" /> Upcoming Deadlines
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={upcomingDeadlines}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10,16,35,0.95)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {upcomingDeadlines.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        </ScrollReveal>

        {/* Obligations by type */}
        <ScrollReveal delay={0.24}>
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" /> Obligations by Type
            </h3>
            {obligationTypeData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={obligationTypeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,16,35,0.95)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {obligationTypeData.map((_, i) => (
                      <Cell key={i} fill={i % 2 === 0 ? CHART_COLORS.cyan : CHART_COLORS.purple} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </GlassCard>
        </ScrollReveal>
      </div>

      {/* Monthly activity */}
      <ScrollReveal>
        <GlassCard className="p-6">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" /> Monthly Activity (Last 6 Months)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorUploads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.cyan} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.cyan} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorObligations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={CHART_COLORS.purple} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={CHART_COLORS.purple} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#8b95b8", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: "rgba(10,16,35,0.95)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Legend
                iconType="circle"
                formatter={(v) => <span className="text-xs text-slate-300 capitalize">{v}</span>}
              />
              <Area
                type="monotone"
                dataKey="uploads"
                stroke={CHART_COLORS.cyan}
                strokeWidth={2}
                fill="url(#colorUploads)"
              />
              <Area
                type="monotone"
                dataKey="obligations"
                stroke={CHART_COLORS.purple}
                strokeWidth={2}
                fill="url(#colorObligations)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>
      </ScrollReveal>

      {/* AI insight */}
      <ScrollReveal>
        <GlowCard color="cyan">
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold mb-2">JARVIS Portfolio Insight</div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Your portfolio shows an average risk score of <span className="text-amber-400 font-medium">{avgRisk}/100</span> across {contracts.length} contracts.
                  The {obligationTypeData[0]?.name || "general"} obligation type represents the largest category with {obligationTypeData[0]?.value || 0} items.
                  {" "}
                  {upcomingDeadlines[0].count + upcomingDeadlines[1].count > 0
                    ? `Attention needed: ${upcomingDeadlines[0].count + upcomingDeadlines[1].count} obligations are overdue or due within 7 days.`
                    : "No immediate deadline pressure detected."}
                  {" "}
                  {avgRisk >= 55
                    ? "Consider legal review of high-risk contracts."
                    : "Risk profile is manageable with routine monitoring."}
                </p>
                <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <AlertTriangle className="w-3 h-3" /> Informational only. Not legal advice.
                </div>
              </div>
            </div>
          </div>
        </GlowCard>
      </ScrollReveal>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-[240px] flex flex-col items-center justify-center text-slate-500">
      <BarChart3 className="w-8 h-8 mb-2 opacity-50" />
      <div className="text-xs">No data to display</div>
    </div>
  );
}
