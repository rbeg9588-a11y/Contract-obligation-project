"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import {
  ArrowRight,
  Shield,
  Brain,
  Calendar,
  FileText,
  Bell,
  TrendingUp,
  Lock,
  Sparkles,
  Zap,
  CheckCircle2,
  ChevronDown,
  Github,
  Twitter,
  Linkedin,
  Star,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import {
  MagneticButton,
  GlassCard,
  GlowCard,
  AnimatedCounter,
  ScrollReveal,
  GradientText,
  SectionHeader,
  TypingText,
} from "@/components/ui-primitives";

export function LandingView() {
  const setView = useAppStore((s) => s.setView);
  const login = useAppStore((s) => s.login);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const features = [
    {
      icon: Brain,
      title: "AI Extraction Engine",
      desc: "GPT-class extraction identifies parties, dates, payment terms, penalties, and risk levels in seconds — not hours.",
      color: "cyan" as const,
    },
    {
      icon: Calendar,
      title: "Smart Reminder Calendar",
      desc: "Auto-scheduled reminders for renewals, notice periods, deliverables, and compliance deadlines. Never miss a date.",
      color: "purple" as const,
    },
    {
      icon: Shield,
      title: "Risk Intelligence",
      desc: "Multi-factor risk scoring analyzes penalties, liability clauses, and obligation density to flag high-risk contracts.",
      color: "emerald" as const,
    },
    {
      icon: Bell,
      title: "Proactive Notifications",
      desc: "In-app, email, and digest alerts. Configurable lead times. Snooze, dismiss, or escalate with one click.",
      color: "amber" as const,
    },
    {
      icon: TrendingUp,
      title: "Analytics Dashboard",
      desc: "Visualize contract portfolio by status, risk, obligation type, and monthly activity. Spot trends before they bite.",
      color: "rose" as const,
    },
    {
      icon: Lock,
      title: "Enterprise Security",
      desc: "JWT auth, encrypted storage, full audit trail. Your contracts stay yours. SOC 2-ready architecture.",
      color: "cyan" as const,
    },
  ];

  const workflow = [
    { step: "01", title: "Upload Contract", desc: "Drag & drop PDF, DOCX, or TXT. OCR runs automatically on scanned documents.", icon: FileText },
    { step: "02", title: "AI Analyzes", desc: "JARVIS extracts 16+ obligation types, dates, parties, penalties, and risk factors.", icon: Brain },
    { step: "03", title: "Review & Confirm", desc: "Validate extracted obligations. Edit, assign, and prioritize with intuitive cards.", icon: CheckCircle2 },
    { step: "04", title: "Get Reminded", desc: "Calendar syncs. Notifications fire. Your dashboard shows what's due next.", icon: Bell },
  ];

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "VP Legal Ops, TechCorp",
      content: "JARVIS Contracts cut our contract review time by 70%. The risk scoring alone has prevented three renewal disasters this quarter.",
      avatar: "SC",
    },
    {
      name: "Michael Rodriguez",
      role: "CTO, DataFlow Systems",
      content: "The AI extraction is uncannily accurate. It caught a $50K penalty clause buried on page 14 that we'd missed for months.",
      avatar: "MR",
    },
    {
      name: "Jennifer Park",
      role: "General Counsel, Acme Cloud",
      content: "Finally, a contract tool that doesn't feel like 1995. The design is Apple-grade and the obligation tracking is genuinely smart.",
      avatar: "JP",
    },
  ];

  const faqs = [
    {
      q: "Does JARVIS Contracts provide legal advice?",
      a: "No. JARVIS Contracts is an informational tool that summarizes contracts and tracks obligations. It does not provide legal advice, and you should always consult a qualified attorney for legal questions.",
    },
    {
      q: "What file formats are supported?",
      a: "PDF, DOCX, and TXT. Scanned PDFs are processed through OCR. We recommend text-based PDFs for highest accuracy.",
    },
    {
      q: "How accurate is the AI extraction?",
      a: "Our extraction engine achieves 90%+ accuracy on standard contract structures. We always recommend human review of extracted obligations before acting on them.",
    },
    {
      q: "Is my contract data secure?",
      a: "Yes. All data is encrypted in transit and at rest. JWT-based authentication. We never train models on your private contracts. SOC 2-ready architecture.",
    },
    {
      q: "Can I customize reminder lead times?",
      a: "Absolutely. Set global defaults in Settings, or override per-obligation. Choose from 1, 3, 7, 14, 30, 60, or 90 day lead times.",
    },
    {
      q: "Do you support team collaboration?",
      a: "Enterprise plans include team workspaces, role-based access, and shared obligation assignment. Contact sales for details.",
    },
  ];

  return (
    <div className="relative min-h-screen">
      {/* Nav */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 py-4"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between glass-strong rounded-2xl px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-xl glow-blue" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight">JARVIS</div>
              <div className="text-[10px] text-cyan-400 -mt-0.5 tracking-widest">CONTRACTS</div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-7 text-sm text-slate-300">
            <a href="#features" className="hover:text-cyan-400 transition-colors">Features</a>
            <a href="#workflow" className="hover:text-cyan-400 transition-colors">Workflow</a>
            <a href="#testimonials" className="hover:text-cyan-400 transition-colors">Customers</a>
            <a href="#faq" className="hover:text-cyan-400 transition-colors">FAQ</a>
          </div>
          <div className="flex items-center gap-2">
            <MagneticButton variant="ghost" onClick={() => setView("login")} className="text-sm">
              Sign In
            </MagneticButton>
            <MagneticButton variant="primary" onClick={() => setView("register")} className="text-sm">
              Get Started <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </div>
        </div>
      </motion.nav>

      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-24">
        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 backdrop-blur-xl mb-8"
          >
            <span className="flex h-2 w-2 relative">
              <span className="absolute h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="relative rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="text-xs font-medium text-cyan-300 tracking-wider">AI-POWERED · ENTERPRISE-GRADE · NO LEGAL ADVICE</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.95] mb-6"
          >
            Never miss a<br />
            <GradientText>contract obligation</GradientText><br />
            again.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Upload any contract. Our AI extracts deadlines, renewal dates, penalties, and risk levels — then schedules reminders so you never miss a critical obligation.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <MagneticButton variant="primary" onClick={() => setView("register")} className="text-base px-8 py-4">
              Start Free <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton variant="outline" onClick={() => setView("login")} className="text-base px-8 py-4">
              View Live Demo
            </MagneticButton>
          </motion.div>

          {/* Stats strip */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto"
          >
            {[
              { v: 90, suffix: "%+", label: "Extraction Accuracy" },
              { v: 16, suffix: "+", label: "Obligation Types" },
              { v: 70, suffix: "%", label: "Time Saved" },
              { v: 24, suffix: "/7", label: "AI Monitoring" },
            ].map((stat) => (
              <GlassCard key={stat.label} className="p-4">
                <div className="text-2xl md:text-3xl font-bold gradient-text-cyan">
                  <AnimatedCounter value={stat.v} suffix={stat.suffix} />
                </div>
                <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
              </GlassCard>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500 text-xs flex flex-col items-center gap-2"
        >
          <span className="tracking-widest">SCROLL</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </motion.div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="CAPABILITIES"
            title={<>Everything you need to <GradientText>never miss</GradientText> a deadline</>}
            subtitle="JARVIS Contracts combines AI extraction, smart reminders, and risk intelligence into one premium workflow."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-16">
            {features.map((f, i) => (
              <ScrollReveal key={f.title} delay={i * 0.08}>
                <GlowCard color={f.color} className="h-full">
                  <div className="p-6 h-full flex flex-col">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center mb-5">
                      <f.icon className="w-6 h-6 text-cyan-400" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed flex-1">{f.desc}</p>
                  </div>
                </GlowCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="WORKFLOW"
            title={<>From upload to <GradientText>peace of mind</GradientText> in 4 steps</>}
            subtitle="A frictionless pipeline that turns any contract into a tracked, reminded, risk-scored asset."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mt-16">
            {workflow.map((w, i) => (
              <ScrollReveal key={w.step} delay={i * 0.1}>
                <GlassCard hover className="p-6 h-full group relative">
                  <div className="flex items-start justify-between mb-5">
                    <div className="text-5xl font-bold text-white/5 group-hover:text-cyan-500/20 transition-colors">{w.step}</div>
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                      <w.icon className="w-5 h-5 text-cyan-400" />
                    </div>
                  </div>
                  <h3 className="text-base font-semibold mb-2">{w.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{w.desc}</p>
                  {i < workflow.length - 1 && (
                    <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 text-cyan-500/30">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  )}
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* AI ILLUSTRATION SECTION */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <GlassCard className="overflow-hidden">
            <div className="grid lg:grid-cols-2 gap-0">
              <div className="p-8 lg:p-12 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-xs text-purple-300 font-medium mb-6 w-fit">
                  <Sparkles className="w-3 h-3" /> AI ANALYSIS ENGINE
                </div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
                  <GradientText variant="cyan">16+ obligation types</GradientText> extracted automatically
                </h2>
                <p className="text-slate-400 mb-6 leading-relaxed">
                  Our extraction engine identifies payment schedules, deliverables, notice periods, renewal terms, penalties, compliance requirements, and more — then assigns priority, responsible party, and risk level to each.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    "Contract Type", "Parties", "Effective Date", "Expiry Date",
                    "Renewal Date", "Notice Period", "Payment Terms", "Deliverables",
                    "Penalties", "Insurance", "Compliance", "Risk Score",
                  ].map((tag) => (
                    <div key={tag} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative p-8 lg:p-12 border-l border-white/5 bg-gradient-to-br from-cyan-500/5 to-purple-500/5">
                <div className="relative">
                  <div className="absolute -top-4 -left-4 text-xs text-slate-500 tracking-widest">JARVIS_OUTPUT.JSON</div>
                  <div className="glass-strong rounded-xl p-5 font-mono text-xs leading-relaxed">
                    <div className="text-slate-500 mb-2">{"// AI Extraction Result"}</div>
                    <div><span className="text-purple-400">contractType</span>: <span className="text-emerald-400">"MSA"</span></div>
                    <div><span className="text-purple-400">parties</span>: <span className="text-cyan-400">[2]</span></div>
                    <div><span className="text-purple-400">effectiveDate</span>: <span className="text-emerald-400">"2025-01-01"</span></div>
                    <div><span className="text-purple-400">expiryDate</span>: <span className="text-emerald-400">"2028-01-01"</span></div>
                    <div><span className="text-purple-400">noticePeriodDays</span>: <span className="text-amber-400">90</span></div>
                    <div><span className="text-purple-400">obligations</span>: <span className="text-cyan-400">[12]</span></div>
                    <div><span className="text-purple-400">riskScore</span>: <span className="text-rose-400">72</span></div>
                    <div><span className="text-purple-400">riskLevel</span>: <span className="text-rose-400">"high"</span></div>
                    <div className="mt-2 pt-2 border-t border-white/5">
                      <span className="text-slate-500">{"// "}</span>
                      <TypingText text="Analyzing penalty clauses..." className="text-cyan-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            eyebrow="CUSTOMERS"
            title={<>Trusted by <GradientText>legal teams</GradientText> who can't afford to miss</>}
            subtitle="From startups to Fortune 500s, teams rely on JARVIS Contracts to stay ahead of their obligations."
          />
          <div className="grid md:grid-cols-3 gap-5 mt-16">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.name} delay={i * 0.1}>
                <GlassCard className="p-6 h-full flex flex-col">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, k) => (
                      <Star key={k} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-300 leading-relaxed mb-6 flex-1">"{t.content}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white">
                      {t.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{t.name}</div>
                      <div className="text-xs text-slate-500">{t.role}</div>
                    </div>
                  </div>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <SectionHeader
            eyebrow="FAQ"
            title={<>Questions, <GradientText>answered</GradientText></>}
            subtitle="Everything you need to know about JARVIS Contracts."
          />
          <div className="mt-12 space-y-3">
            {faqs.map((f, i) => (
              <ScrollReveal key={f.q} delay={i * 0.05}>
                <details className="group glass-card rounded-xl border border-white/8 overflow-hidden">
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                    <span className="text-base font-medium pr-4">{f.q}</span>
                    <ChevronDown className="w-5 h-5 text-cyan-400 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 text-sm text-slate-400 leading-relaxed">{f.a}</div>
                </details>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <GlowCard color="cyan">
            <div className="p-10 lg:p-16 text-center">
              <Sparkles className="w-10 h-10 text-cyan-400 mx-auto mb-5" />
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                Ready to never miss<br />another <GradientText>obligation?</GradientText>
              </h2>
              <p className="text-slate-400 mb-8 max-w-xl mx-auto">
                Start free in under 60 seconds. No credit card. Cancel anytime.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <MagneticButton variant="primary" onClick={() => setView("register")} className="text-base px-8 py-4">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </MagneticButton>
                <MagneticButton variant="ghost" onClick={() => login("demo@jarviscontracts.ai", "demo1234")} className="text-base px-8 py-4">
                  Try Demo Account
                </MagneticButton>
              </div>
              <p className="text-xs text-slate-500 mt-6 max-w-md mx-auto">
                JARVIS Contracts provides informational summaries only. It does not constitute legal advice.
              </p>
            </div>
          </GlowCard>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative border-t border-white/5 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-bold">JARVIS</div>
                  <div className="text-[10px] text-cyan-400 -mt-0.5 tracking-widest">CONTRACTS</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                AI-powered contract obligation intelligence for modern legal teams.
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-3 tracking-wider">PRODUCT</div>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#features" className="hover:text-cyan-400 transition-colors">Features</a></li>
                <li><a href="#workflow" className="hover:text-cyan-400 transition-colors">Workflow</a></li>
                <li><button onClick={() => setView("register")} className="hover:text-cyan-400 transition-colors">Pricing</button></li>
                <li><button onClick={() => setView("register")} className="hover:text-cyan-400 transition-colors">Changelog</button></li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-3 tracking-wider">COMPANY</div>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-cyan-400 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 mb-3 tracking-wider">LEGAL</div>
              <ul className="space-y-2 text-sm text-slate-500">
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Privacy</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Terms</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition-colors">Not Legal Advice</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
            <div className="text-xs text-slate-500">
              © 2026 JARVIS Contracts. All rights reserved. Not a law firm. Not legal advice.
            </div>
            <div className="flex items-center gap-4">
              <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors"><Github className="w-4 h-4" /></a>
              <a href="#" className="text-slate-500 hover:text-cyan-400 transition-colors"><Linkedin className="w-4 h-4" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
