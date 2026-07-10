"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  HelpCircle, Search, BookOpen, Brain, Upload, Calendar, Bell, Settings,
  ShieldAlert, ArrowRight, ChevronDown, MessageSquare, Mail, Sparkles,
} from "lucide-react";
import { GlassCard, GlowCard, GradientText, ScrollReveal } from "@/components/ui-primitives";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  {
    icon: Brain,
    title: "AI & Extraction",
    desc: "Understanding how JARVIS extracts obligations",
    articles: [
      { q: "How accurate is the AI extraction?", a: "Our extraction engine achieves 90%+ accuracy on standard contract structures. It uses pattern matching, NLP techniques, and the GLM-4.6 model for summaries. We always recommend human review of extracted obligations before acting on them." },
      { q: "What contract types are supported?", a: "We support NDAs, MSAs, SOWs, Employment agreements, Leases, Licenses, Vendor agreements, and more. The AI automatically detects the contract type from the content." },
      { q: "Does JARVIS provide legal advice?", a: "No. JARVIS Contracts is an informational tool that summarizes contracts and tracks obligations. It does not provide legal advice. Always consult a qualified attorney for legal questions." },
      { q: "Can I edit extracted obligations?", a: "Yes. After upload, navigate to the Contract Details page where you can mark obligations as complete, edit details, or add custom obligations." },
    ],
  },
  {
    icon: Upload,
    title: "Uploading Contracts",
    desc: "File formats, OCR, and upload troubleshooting",
    articles: [
      { q: "What file formats are supported?", a: "PDF, DOCX, and TXT files up to 10MB. For scanned PDFs, our OCR engine extracts text automatically. Text-based PDFs provide the highest accuracy." },
      { q: "Is my contract data secure?", a: "Yes. All data is encrypted in transit (TLS 1.3) and at rest. JWT-based authentication. We never train models on your private contracts. SOC 2-ready architecture." },
      { q: "Why did my upload fail?", a: "Common causes: file too large (>10MB), corrupted file, password-protected PDF, or scanned document with poor image quality. Try a different file or contact support." },
      { q: "Can I upload multiple contracts at once?", a: "Bulk upload is available on Enterprise plans. For Pro plans, upload one at a time. Each upload typically completes in 5-15 seconds." },
    ],
  },
  {
    icon: Calendar,
    title: "Reminders & Calendar",
    desc: "Scheduling, notifications, and deadline tracking",
    articles: [
      { q: "How are reminders scheduled?", a: "JARVIS automatically creates reminders based on your lead time preference (default: 14 days). You can change this in Settings. Each obligation with a due date gets a reminder." },
      { q: "Can I customize reminder lead times?", a: "Yes. Choose from 1, 3, 7, 14, 30, 60, or 90 day lead times globally in Settings, or override per-obligation in the Obligations view." },
      { q: "How do I mark an obligation as complete?", a: "Click the circle icon next to any obligation in the Obligations view, Contract Details, or Calendar. The obligation moves to completed status and a notification is logged." },
      { q: "What happens when a contract expires?", a: "The contract status changes to 'expired' and a notification appears. The contract remains in your portfolio for historical reference." },
    ],
  },
  {
    icon: Bell,
    title: "Notifications",
    desc: "Managing alerts and notification preferences",
    articles: [
      { q: "How do I turn off email notifications?", a: "Go to Settings → Notifications and toggle off 'Email notifications'. You'll still receive in-app notifications." },
      { q: "Can I snooze notifications?", a: "Yes. Click any notification and choose 'Snooze' to defer it by 24 hours, 3 days, or 1 week." },
      { q: "Why am I not getting notifications?", a: "Check your spam folder for email notifications. For in-app notifications, ensure your browser allows notifications from this site. Check Settings → Notifications." },
    ],
  },
  {
    icon: Settings,
    title: "Account & Billing",
    desc: "Profile, subscription, and account management",
    articles: [
      { q: "How do I change my password?", a: "Go to Profile → Security → Change password. If you've forgotten your password, use the 'Forgot password' link on the login page." },
      { q: "Can I delete my account?", a: "Yes. Contact support@jarviscontracts.ai to request account deletion. All your contract data will be permanently removed within 30 days." },
      { q: "How do I upgrade my plan?", a: "Go to Profile → Subscription → Manage. Choose Pro or Enterprise. Changes take effect immediately and are prorated." },
      { q: "Do you offer team plans?", a: "Enterprise plans include team workspaces, role-based access (Admin, Editor, Viewer), and shared obligation assignment. Contact sales for details." },
    ],
  },
];

export function HelpView() {
  const [search, setSearch] = useState("");
  const [openArticle, setOpenArticle] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  const filteredArticles = CATEGORIES.flatMap((cat, ci) =>
    cat.articles
      .filter(a =>
        !search ||
        a.q.toLowerCase().includes(search.toLowerCase()) ||
        a.a.toLowerCase().includes(search.toLowerCase()) ||
        cat.title.toLowerCase().includes(search.toLowerCase()),
      )
      .map(a => ({ ...a, category: cat.title, categoryIndex: ci })),
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <div className="flex items-center gap-2 text-xs text-cyan-400 mb-2">
          <HelpCircle className="w-3 h-3" /> <span className="tracking-wider">HELP CENTER</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          How can we <GradientText>help?</GradientText>
        </h1>
        <p className="text-slate-400 mt-1 text-sm">Browse articles or search for specific topics</p>
      </div>

      {/* Search */}
      <GlassCard className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-slate-500 focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
          />
        </div>
      </GlassCard>

      {/* Categories grid */}
      {!search && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat, i) => (
            <ScrollReveal key={cat.title} delay={i * 0.05}>
              <button
                onClick={() => setActiveCategory(activeCategory === i ? null : i)}
                className={cn(
                  "w-full text-left p-5 rounded-xl glass-card hover:border-cyan-500/30 hover:bg-white/[0.06] transition-all",
                  activeCategory === i && "border-cyan-500/40 bg-cyan-500/5",
                )}
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center mb-3">
                  <cat.icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-sm font-semibold mb-1">{cat.title}</h3>
                <p className="text-xs text-slate-500">{cat.articles.length} articles</p>
              </button>
            </ScrollReveal>
          ))}
        </div>
      )}

      {/* Articles */}
      <div className="space-y-3">
        {filteredArticles.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <HelpCircle className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <div className="text-sm text-slate-400">No articles found</div>
            <div className="text-xs text-slate-500 mt-1">Try different keywords or contact support</div>
          </GlassCard>
        ) : (
          filteredArticles.map((article, i) => {
            const id = `${article.categoryIndex}-${i}`;
            const isOpen = openArticle === id;
            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <GlassCard className="overflow-hidden">
                  <button
                    onClick={() => setOpenArticle(isOpen ? null : id)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-white/[0.03] transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-cyan-400 tracking-wider uppercase mb-1">{article.category}</div>
                      <div className="text-sm font-medium">{article.q}</div>
                    </div>
                    <ChevronDown className={cn("w-4 h-4 text-slate-400 shrink-0 transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4"
                    >
                      <p className="text-sm text-slate-400 leading-relaxed">{article.a}</p>
                    </motion.div>
                  )}
                </GlassCard>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Contact support */}
      <GlowCard color="cyan">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-sm font-semibold mb-1">Still need help?</h3>
              <p className="text-xs text-slate-400">Our support team is available 24/7. Average response time: under 2 hours.</p>
            </div>
            <div className="flex gap-2">
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-all">
                <Mail className="w-3.5 h-3.5" /> Email
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-medium hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all">
                Live chat <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </GlowCard>

      {/* Disclaimer */}
      <div className="p-4 rounded-xl no-legal flex items-center gap-2 text-xs text-amber-300/80">
        <ShieldAlert className="w-4 h-4 shrink-0" />
        <span>JARVIS Contracts provides informational summaries only. It does not constitute legal advice. Always consult a qualified attorney for legal questions.</span>
      </div>
    </div>
  );
}
