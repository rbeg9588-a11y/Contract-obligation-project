"use client";

import { motion } from "framer-motion";
import { Home, Search, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { MagneticButton, GradientText } from "@/components/ui-primitives";

export function NotFoundView() {
  const setView = useAppStore((s) => s.setView);
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <div className="relative inline-block mb-6">
          <div className="text-[120px] font-bold leading-none gradient-text">404</div>
          <Sparkles className="w-8 h-8 text-cyan-400 absolute -top-2 -right-4 animate-pulse" />
        </div>
        <h1 className="text-2xl font-bold mb-2">
          Page <GradientText>not found</GradientText>
        </h1>
        <p className="text-slate-400 text-sm mb-8">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex items-center justify-center gap-3">
          <MagneticButton variant="primary" onClick={() => setView("dashboard")}>
            <Home className="w-4 h-4" /> Back to Dashboard
          </MagneticButton>
          <MagneticButton variant="outline" onClick={() => setView("help")}>
            <Search className="w-4 h-4" /> Help Center
          </MagneticButton>
        </div>
      </motion.div>
    </div>
  );
}
