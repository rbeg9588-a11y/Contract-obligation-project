"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User as UserIcon, Mail, Building2, Briefcase, Calendar, Save,
  Shield, LogOut, Crown, Sparkles,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GlowCard, GradientText, RiskBadge } from "@/components/ui-primitives";
import { formatDate, cn } from "@/lib/utils";
import { toast } from "sonner";

export function ProfileView() {
  const { user, contracts, obligations, updateProfile, logout, setView } = useAppStore();
  const [name, setName] = useState(user?.name || "");
  const [company, setCompany] = useState(user?.company || "");
  const [jobTitle, setJobTitle] = useState(user?.jobTitle || "");

  function handleSave() {
    updateProfile({ name, company, jobTitle });
    toast.success("Profile updated");
  }

  if (!user) return null;

  const userContracts = contracts.filter(c => c.userId === user.id);
  const userObligations = obligations.filter(o => userContracts.some(c => c.id === o.contractId));
  const completedCount = userObligations.filter(o => o.status === "completed").length;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <UserIcon className="w-3 h-3" /> <span className="tracking-wider">YOUR PROFILE</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText>Profile</GradientText>
        </h1>
      </div>

      {/* Profile header */}
      <GlowCard color="cyan">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-4xl font-bold text-white">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[10px] font-bold flex items-center gap-1">
                <Crown className="w-3 h-3" /> PRO
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold">{user.name}</h2>
              <div className="text-sm text-slate-400">{user.jobTitle || "User"}</div>
              {user.company && <div className="text-sm text-slate-500">{user.company}</div>}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Mail className="w-3.5 h-3.5" /> {user.email}
                </span>
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5" /> Joined {formatDate(user.createdAt)}
                </span>
              </div>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-500/30 text-rose-400 text-xs font-medium hover:bg-rose-500/10 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </GlowCard>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <GlassCard className="p-4 text-center">
          <div className="text-2xl font-bold text-cyan-400">{userContracts.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">Contracts</div>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <div className="text-2xl font-bold text-purple-400">{userObligations.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">Obligations</div>
        </GlassCard>
        <GlassCard className="p-4 text-center">
          <div className="text-2xl font-bold text-emerald-400">{completedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Completed</div>
        </GlassCard>
      </div>

      {/* Edit profile */}
      <GlassCard className="p-6">
        <h2 className="text-sm font-semibold mb-5 flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-cyan-400" /> Edit Profile
        </h2>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Full Name</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                value={user.email}
                disabled
                className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm opacity-50 cursor-not-allowed"
              />
            </div>
            <div className="text-[10px] text-slate-500 mt-1">Email cannot be changed</div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Job Title</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="General Counsel"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Company</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Legal Inc."
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>
      </GlassCard>

      {/* Plan */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold">Subscription</h2>
        </div>
        <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-amber-500/10 to-purple-500/10 border border-amber-500/20">
          <div>
            <div className="text-sm font-semibold flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" /> Pro Plan
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">Unlimited contracts · AI analysis · Priority support</div>
          </div>
          <button
            onClick={() => setView("help")}
            className="px-3 py-1.5 rounded-lg border border-amber-500/30 text-amber-400 text-xs font-medium hover:bg-amber-500/10 transition-all"
          >
            Manage
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
