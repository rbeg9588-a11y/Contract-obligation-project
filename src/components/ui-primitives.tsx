"use client";

import { motion, useMotionValue, useSpring, useInView, useAnimate } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

// ============================================================
// GLASS CARD — premium frosted panel
// ============================================================
export function GlassCard({
  children,
  className,
  hover = false,
  glow = false,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative rounded-2xl glass-card overflow-hidden",
        hover && "transition-all duration-300 hover:border-cyan-500/30 hover:bg-white/[0.06] cursor-pointer hover-lift",
        glow && "glow-blue",
        className,
      )}
    >
      {children}
    </div>
  );
}

// ============================================================
// MAGNETIC BUTTON — pointer-following button
// ============================================================
export function MagneticButton({
  children,
  className,
  onClick,
  variant = "primary",
  disabled,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "outline";
  disabled?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 15 });
  const springY = useSpring(y, { stiffness: 200, damping: 15 });

  function handleMove(e: MouseEvent<HTMLButtonElement>) {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.2);
    y.set((e.clientY - cy) * 0.2);
  }
  function reset() {
    x.set(0);
    y.set(0);
  }

  const baseClass = "relative inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 focus-ring disabled:opacity-50 disabled:cursor-not-allowed select-none";
  const variantClass = {
    primary: "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] px-6 py-3",
    ghost: "text-slate-300 hover:text-cyan-400 hover:bg-white/5 px-4 py-2",
    outline: "border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500/50 px-6 py-3",
  }[variant];

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onClick={onClick}
      disabled={disabled}
      style={{ x: springX, y: springY }}
      className={cn(baseClass, variantClass, className)}
    >
      {children}
    </motion.button>
  );
}

// ============================================================
// GLOW CARD — border-flowing animated card
// ============================================================
export function GlowCard({
  children,
  className,
  color = "cyan",
}: {
  children: ReactNode;
  className?: string;
  color?: "cyan" | "purple" | "emerald" | "amber" | "rose";
}) {
  const colorMap = {
    cyan: "from-cyan-500/40 via-blue-500/20 to-cyan-500/40",
    purple: "from-purple-500/40 via-pink-500/20 to-purple-500/40",
    emerald: "from-emerald-500/40 via-teal-500/20 to-emerald-500/40",
    amber: "from-amber-500/40 via-orange-500/20 to-amber-500/40",
    rose: "from-rose-500/40 via-red-500/20 to-rose-500/40",
  };
  return (
    <div className={cn("relative group rounded-2xl p-[1px] overflow-hidden", className)}>
      <div
        className={cn("absolute inset-0 bg-gradient-to-r opacity-30 group-hover:opacity-60 transition-opacity duration-500", colorMap[color])}
        style={{ backgroundSize: "200% 100%", animation: "border-flow 6s linear infinite" }}
      />
      <div className="relative glass-card rounded-2xl h-full">
        {children}
      </div>
    </div>
  );
}

// ============================================================
// ANIMATED COUNTER — counts up to target on view
// ============================================================
export function AnimatedCounter({
  value,
  duration = 1.5,
  className,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  value: number;
  duration?: number;
  className?: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}{display.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}{suffix}
    </span>
  );
}

// ============================================================
// SCROLL REVEAL — fade in up on view
// ============================================================
export function ScrollReveal({
  children,
  delay = 0,
  className,
  y = 24,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// TYPING TEXT — typewriter effect
// ============================================================
export function TypingText({
  text,
  className,
  speed = 35,
  startDelay = 0,
}: {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
}) {
  const [display, setDisplay] = useState("");
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const startTimer = setTimeout(() => setStarted(true), startDelay);
    return () => clearTimeout(startTimer);
  }, [inView, startDelay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setDisplay(text.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return (
    <span ref={ref} className={className}>
      {display}
      {started && display.length < text.length && (
        <span className="inline-block w-0.5 h-[1em] bg-cyan-400 ml-0.5 animate-pulse" style={{ verticalAlign: "middle" }} />
      )}
    </span>
  );
}

// ============================================================
// RIPPLE — click ripple effect wrapper
// ============================================================
export function Ripple({ children, className }: { children: ReactNode; className?: string }) {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const idRef = useRef(0);

  function handleClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = idRef.current++;
    setRipples((r) => [...r, { x: e.clientX - rect.left, y: e.clientY - rect.top, id }]);
    setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 800);
  }

  return (
    <div onClick={handleClick} className={cn("relative overflow-hidden", className)}>
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full bg-cyan-400/30 pointer-events-none"
          style={{
            left: r.x - 50,
            top: r.y - 50,
            width: 100,
            height: 100,
            animation: "ripple 0.8s ease-out forwards",
          }}
        />
      ))}
      <style jsx>{`
        @keyframes ripple {
          0% { transform: scale(0); opacity: 1; }
          100% { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// SHIMMER SKELETON
// ============================================================
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("shimmer rounded-md", className)} />;
}

// ============================================================
// STATUS DOT
// ============================================================
export function StatusDot({ status, className }: { status: "active" | "warning" | "error" | "idle"; className?: string }) {
  const colors = {
    active: "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]",
    warning: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]",
    error: "bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.6)]",
    idle: "bg-slate-500",
  };
  return (
    <span className={cn("inline-block w-2 h-2 rounded-full", colors[status], className, "animate-pulse")} />
  );
}

// ============================================================
// RISK BADGE
// ============================================================
export function RiskBadge({ level, score, className }: { level: string; score?: number; className?: string }) {
  const map: Record<string, { label: string; cls: string; dot: string }> = {
    low: { label: "Low Risk", cls: "risk-low", dot: "bg-emerald-400" },
    medium: { label: "Medium Risk", cls: "risk-medium", dot: "bg-amber-400" },
    high: { label: "High Risk", cls: "risk-high", dot: "bg-rose-400" },
    critical: { label: "Critical Risk", cls: "risk-critical", dot: "bg-red-500" },
  };
  const m = map[level] || map.medium;
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border", m.cls, className)}>
      <span className={cn("w-1.5 h-1.5 rounded-full", m.dot)} />
      {m.label}
      {score !== undefined && <span className="opacity-70">· {score}/100</span>}
    </span>
  );
}

// ============================================================
// GRADIENT TEXT
// ============================================================
export function GradientText({ children, className, variant = "primary" }: { children: ReactNode; className?: string; variant?: "primary" | "cyan" }) {
  return (
    <span className={cn(variant === "primary" ? "gradient-text" : "gradient-text-cyan", className)}>
      {children}
    </span>
  );
}

// ============================================================
// LOADING SPINNER — premium orbital spinner
// ============================================================
export function OrbitalSpinner({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn("relative", className)}
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
      <div
        className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin"
        style={{ animationDuration: "0.9s" }}
      />
      <div
        className="absolute inset-1 rounded-full border-2 border-transparent border-b-purple-400 animate-spin"
        style={{ animationDuration: "1.4s", animationDirection: "reverse" }}
      />
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================
export function EmptyState({
  icon: Icon,
  title,
  desc,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <div className="text-center py-10">
      <div className="w-12 h-12 mx-auto rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-slate-500" />
      </div>
      <div className="text-sm font-medium text-slate-300">{title}</div>
      <div className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">{desc}</div>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-all"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// ============================================================
// AI TYPING INDICATOR
// ============================================================
export function AiTypingIndicator({ label = "JARVIS analyzing", className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <OrbitalSpinner size={20} />
      <div className="flex items-center gap-1.5">
        <span className="text-sm text-cyan-400 font-medium">{label}</span>
        <span className="flex gap-1">
          <span className="w-1 h-1 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-1 h-1 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-1 h-1 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
        </span>
      </div>
    </div>
  );
}

// ============================================================
// ANIMATED SECTION HEADER
// ============================================================
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  center = true,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  center?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(center && "text-center", "max-w-3xl", center && "mx-auto", className)}>
      {eyebrow && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={cn("inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-xs text-cyan-400 font-medium mb-4", center && "mx-auto")}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          {eyebrow}
        </motion.div>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4"
      >
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-slate-400 text-lg"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
