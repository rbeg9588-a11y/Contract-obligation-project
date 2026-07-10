"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon, User as UserIcon, Bell, Shield, Palette,
  Globe, Save, Mail, Clock, Moon, Sun, Check,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { GlassCard, GradientText, GlowCard } from "@/components/ui-primitives";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function SettingsView() {
  const { user, updateProfile } = useAppStore();
  const [emailNotifications, setEmailNotifications] = useState(user?.preferences?.emailNotifications ?? true);
  const [reminderLeadTime, setReminderLeadTime] = useState(user?.preferences?.reminderLeadTimeDays ?? 14);
  const [theme, setTheme] = useState<"dark" | "light">(user?.preferences?.theme ?? "dark");
  const [density, setDensity] = useState<"comfortable" | "compact">(user?.preferences?.density ?? "comfortable");

  function handleSave() {
    updateProfile({
      preferences: {
        theme,
        density,
        emailNotifications,
        reminderLeadTimeDays: reminderLeadTime,
      },
    });
    toast.success("Settings saved");
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <SettingsIcon className="w-3 h-3" /> <span className="tracking-wider">PREFERENCES</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          <GradientText>Settings</GradientText>
        </h1>
        <p className="text-slate-400 mt-1 text-sm">Customize your JARVIS Contracts experience</p>
      </div>

      {/* Notifications */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Bell className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold">Notifications</h2>
        </div>
        <div className="space-y-4">
          <ToggleRow
            icon={Mail}
            title="Email notifications"
            desc="Receive reminders and updates via email"
            checked={emailNotifications}
            onChange={setEmailNotifications}
          />
          <div className="pt-4 border-t border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-4 h-4 text-purple-400" />
              <div className="flex-1">
                <div className="text-sm font-medium">Reminder lead time</div>
                <div className="text-xs text-slate-500">Days before deadline to send reminders</div>
              </div>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {[1, 3, 7, 14, 30, 60, 90].map(d => (
                <button
                  key={d}
                  onClick={() => setReminderLeadTime(d)}
                  className={cn(
                    "py-2 rounded-lg text-xs font-medium border transition-all",
                    reminderLeadTime === d
                      ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                      : "border-white/10 text-slate-400 hover:bg-white/5",
                  )}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Appearance */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Palette className="w-4 h-4 text-purple-400" />
          <h2 className="text-sm font-semibold">Appearance</h2>
        </div>
        <div className="space-y-4">
          <div>
            <div className="text-sm font-medium mb-2">Theme</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setTheme("dark")}
                className={cn(
                  "p-4 rounded-lg border text-left transition-all",
                  theme === "dark"
                    ? "border-cyan-500/50 bg-cyan-500/10"
                    : "border-white/10 hover:bg-white/5",
                )}
              >
                <Moon className="w-5 h-5 text-cyan-400 mb-2" />
                <div className="text-sm font-medium">Dark</div>
                <div className="text-[11px] text-slate-500">Jarvis-inspired deep space</div>
              </button>
              <button
                onClick={() => setTheme("light")}
                disabled
                className={cn(
                  "p-4 rounded-lg border text-left transition-all opacity-50 cursor-not-allowed",
                  "border-white/10",
                )}
              >
                <Sun className="w-5 h-5 text-amber-400 mb-2" />
                <div className="text-sm font-medium">Light</div>
                <div className="text-[11px] text-slate-500">Coming soon</div>
              </button>
            </div>
          </div>
          <div className="pt-4 border-t border-white/5">
            <div className="text-sm font-medium mb-2">Layout density</div>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setDensity("comfortable")}
                className={cn(
                  "p-3 rounded-lg border text-left transition-all",
                  density === "comfortable"
                    ? "border-cyan-500/50 bg-cyan-500/10"
                    : "border-white/10 hover:bg-white/5",
                )}
              >
                <div className="text-sm font-medium">Comfortable</div>
                <div className="text-[11px] text-slate-500">More spacing, easier reading</div>
              </button>
              <button
                onClick={() => setDensity("compact")}
                className={cn(
                  "p-3 rounded-lg border text-left transition-all",
                  density === "compact"
                    ? "border-cyan-500/50 bg-cyan-500/10"
                    : "border-white/10 hover:bg-white/5",
                )}
              >
                <div className="text-sm font-medium">Compact</div>
                <div className="text-[11px] text-slate-500">Tighter, more on screen</div>
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Security */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold">Security</h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
            <div>
              <div className="text-sm font-medium">Two-factor authentication</div>
              <div className="text-[11px] text-slate-500">Add an extra layer of security</div>
            </div>
            <button className="px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-xs font-medium hover:bg-cyan-500/10">
              Enable
            </button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
            <div>
              <div className="text-sm font-medium">API access token</div>
              <div className="text-[11px] text-slate-500">For programmatic access</div>
            </div>
            <button className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/5">
              Generate
            </button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
            <div>
              <div className="text-sm font-medium">Active sessions</div>
              <div className="text-[11px] text-slate-500">Manage logged-in devices</div>
            </div>
            <button className="px-3 py-1.5 rounded-lg border border-white/10 text-slate-300 text-xs font-medium hover:bg-white/5">
              View
            </button>
          </div>
        </div>
      </GlassCard>

      {/* AI Settings */}
      <GlowCard color="cyan">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold">AI Configuration</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <div>
                <div className="text-sm font-medium">AI Model</div>
                <div className="text-[11px] text-slate-500">Currently using GLM-4.6</div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-1">
                <Check className="w-3 h-3" /> Active
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-white/5">
              <div>
                <div className="text-sm font-medium">Auto-analyze uploads</div>
                <div className="text-[11px] text-slate-500">Run AI extraction automatically on upload</div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium flex items-center gap-1">
                <Check className="w-3 h-3" /> Enabled
              </span>
            </div>
            <div className="text-[11px] text-slate-500 pt-2 leading-relaxed">
              Note: JARVIS Contracts provides informational summaries only and does not constitute legal advice.
            </div>
          </div>
        </div>
      </GlowCard>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all"
        >
          <Save className="w-4 h-4" /> Save changes
        </button>
      </div>
    </div>
  );
}

function ToggleRow({
  icon: Icon, title, desc, checked, onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-slate-400" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-[11px] text-slate-500">{desc}</div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-11 h-6 rounded-full transition-colors",
          checked ? "bg-cyan-500" : "bg-white/10",
        )}
      >
        <motion.div
          layout
          className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md"
          style={{ left: checked ? "22px" : "2px" }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}
