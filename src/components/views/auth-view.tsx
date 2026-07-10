"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Mail, Lock, User as UserIcon, Building2, ArrowRight, ArrowLeft, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { MagneticButton, GlassCard, GradientText } from "@/components/ui-primitives";
import { toast } from "sonner";

export function AuthView({ mode }: { mode: "login" | "register" }) {
  const setView = useAppStore((s) => s.setView);
  const login = useAppStore((s) => s.login);
  const register = useAppStore((s) => s.register);

  const [email, setEmail] = useState(mode === "login" ? "demo@jarviscontracts.ai" : "");
  const [password, setPassword] = useState(mode === "login" ? "demo1234" : "");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = mode === "login"
        ? await login(email, password)
        : await register(email, password, name, company);
      if (!result.success) {
        setError(result.error || "Something went wrong");
        toast.error(result.error || "Authentication failed");
      } else {
        toast.success(mode === "login" ? "Welcome back!" : "Account created!");
      }
    } catch (err) {
      setError("Network error. Please try again.");
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setLoading(true);
    setError(null);
    const result = await login("demo@jarviscontracts.ai", "demo1234");
    if (result.success) {
      toast.success("Welcome to the demo!");
    } else {
      setError(result.error || "Demo login failed");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Back to home */}
        <button
          onClick={() => setView("landing")}
          className="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-2 text-sm mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <GlassCard className="p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center mb-4">
              <Sparkles className="w-7 h-7 text-white" />
              <div className="absolute inset-0 rounded-2xl glow-blue" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {mode === "login"
                ? "Sign in to your JARVIS Contracts workspace"
                : "Start tracking obligations in under 60 seconds"}
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center gap-2 text-sm text-rose-400"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Smith"
                    required
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {mode === "register" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400">Company (optional)</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Legal Inc."
                    className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <MagneticButton
              variant="primary"
              className="w-full justify-center mt-2"
              onClick={() => {}}
              disabled={loading}
            >
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 w-full"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> {mode === "login" ? "Signing in..." : "Creating account..."}</>
                ) : (
                  <>{mode === "login" ? "Sign In" : "Create Account"} <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </MagneticButton>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-slate-500">or</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Demo login */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-2.5 rounded-lg border border-cyan-500/30 bg-cyan-500/5 text-cyan-400 text-sm font-medium hover:bg-cyan-500/10 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" /> Try Demo Account
          </button>

          {/* Toggle */}
          <div className="text-center mt-6 text-sm text-slate-400">
            {mode === "login" ? (
              <>Don't have an account?{" "}
                <button onClick={() => setView("register")} className="text-cyan-400 hover:text-cyan-300 font-medium">
                  Sign up
                </button>
              </>
            ) : (
              <>Already have an account?{" "}
                <button onClick={() => setView("login")} className="text-cyan-400 hover:text-cyan-300 font-medium">
                  Sign in
                </button>
              </>
            )}
          </div>
        </GlassCard>

        <p className="text-center text-xs text-slate-500 mt-6 max-w-xs mx-auto">
          <ShieldCheck className="w-3 h-3 inline mr-1" />
          JARVIS Contracts is an informational tool. It does not provide legal advice.
        </p>
      </motion.div>
    </div>
  );
}
