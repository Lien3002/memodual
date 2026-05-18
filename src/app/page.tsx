"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { signInWithPopup, AuthError } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { useAuthStore } from "@/store/authStore";
import { motion } from "framer-motion";
import {
  Brain, Sparkles, Zap, BookOpen, Loader2, Rocket,
  Play, Users, ChevronRight, Eye, BarChart3, Star,
} from "lucide-react";
import toast from "react-hot-toast";

/* ── Deterministic stars ─────────────────────────────────────────────────────── */
function generateStarData(count: number) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      left: `${((i * 7919 + 104729) % 100)}%`,
      top: `${((i * 6271 + 97381) % 100)}%`,
      size: ((i * 3571 + 52711) % 3) + 1,
      dur: ((i * 4219 + 71263) % 5) + 3,
      del: ((i * 8123 + 14327) % 3000) / 1000,
    });
  }
  return stars;
}
const STARS = generateStarData(70);

/* ── Neural mockup branch data ───────────────────────────────────────────────── */
const BRANCHES = [
  { label: "IA", color: "#6366f1", x: 68, y: 15, size: 72 },
  { label: "Repaso", color: "#4ECDC4", x: 25, y: 30, size: 68 },
  { label: "Visual", color: "#f59e0b", x: 80, y: 65, size: 64 },
  { label: "Mapas", color: "#FF6B6B", x: 30, y: 75, size: 60 },
];

const SUB_NODES = [
  { x: 86, y: 8, color: "#818cf8", size: 36 },
  { x: 10, y: 15, color: "#67e8f9", size: 32 },
  { x: 92, y: 45, color: "#fbbf24", size: 34 },
  { x: 12, y: 55, color: "#fb7185", size: 30 },
  { x: 72, y: 85, color: "#a78bfa", size: 28 },
  { x: 40, y: 90, color: "#34d399", size: 32 },
];

/* ── Component ───────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const { user, loading, guestMode, loginAsGuest } = useAuthStore();
  const router = useRouter();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && user) router.push("/dashboard");
    if (guestMode) router.push("/dashboard");
  }, [user, loading, guestMode, router]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      router.push("/dashboard");
    } catch (err) {
      const e = err as AuthError;
      console.error("Login error:", e);
      if (e.code === "auth/popup-closed-by-user") toast("Popup cerrado.", { icon: "ℹ️" });
      else if (e.code === "auth/popup-blocked") toast.error("Popup bloqueado por el navegador.");
      else toast.error(`Error: ${e.message ?? e.code ?? "Desconocido"}`);
    } finally {
      setSigningIn(false);
    }
  };

  const handleGuest = () => {
    loginAsGuest();
    toast.success("¡Bienvenido! Modo demo activado");
    router.push("/dashboard");
  };

  /* stagger helpers */
  const fadeUp = (delay: number) => ({
    initial: { y: 28, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  });

  if (loading) {
    return (
      <div className="min-h-screen hero-bg flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <main className="min-h-screen hero-bg relative overflow-hidden">
      {/* Stars */}
      <div className="stars-container">
        {STARS.map((s, i) => (
          <div key={i} className="star" style={{
            left: s.left, top: s.top, width: s.size, height: s.size,
            opacity: s.size === 1 ? 0.25 : s.size === 2 ? 0.45 : 0.65,
            animationDuration: `${s.dur}s`, animationDelay: `${s.del}s`,
          }} />
        ))}
      </div>

      {/* Grid overlay */}
      <div className="hero-grid" />

      {/* Ambient orbs */}
      <div className="absolute top-[15%] left-[8%] w-[500px] h-[500px] rounded-full bg-indigo-600/[0.07] blur-[120px] pointer-events-none float" />
      <div className="absolute bottom-[10%] right-[5%] w-[600px] h-[600px] rounded-full bg-purple-600/[0.05] blur-[140px] pointer-events-none float-slow" style={{ animationDelay: "-4s" }} />
      <div className="absolute top-[60%] left-[50%] w-[400px] h-[400px] rounded-full bg-cyan-500/[0.04] blur-[100px] pointer-events-none float" style={{ animationDelay: "-7s" }} />

      {/* ════ TOP NAV ════ */}
      <motion.nav {...fadeUp(0)} className="relative z-30 w-full max-w-[1400px] mx-auto px-6 sm:px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#6366f1,#a855f7)", boxShadow: "0 4px 20px rgba(99,102,241,0.35)" }}>
            <Brain size={17} className="text-white" />
          </div>
          <span className="text-lg font-bold text-white tracking-tight">MemoDual</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleGuest}
            className="hidden sm:flex items-center gap-1.5 text-white/45 hover:text-white/80 text-sm font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-white/5">
            <Play size={13} /> Demo
          </button>
          <button onClick={handleGoogleLogin} disabled={signingIn}
            className="text-sm font-semibold text-white px-5 py-2 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}>
            {signingIn ? "Entrando…" : "Iniciar sesión"}
          </button>
        </div>
      </motion.nav>

      {/* ════ HERO CONTENT ════ */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 sm:px-10 pt-8 sm:pt-14 pb-20">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8">

          {/* ──── LEFT COLUMN ──── */}
          <div className="flex-1 max-w-xl lg:max-w-[580px]">
            {/* Badge */}
            <motion.div {...fadeUp(0.1)}>
              <span className="hero-badge mb-6 inline-flex">
                <span className="w-2 h-2 rounded-full bg-emerald-400" style={{ animation: "dot-pulse 2s ease-in-out infinite" }} />
                <span className="text-white/60">Neurotecnología para el aprendizaje</span>
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1 {...fadeUp(0.2)}
              className="text-[clamp(2.4rem,5.5vw,4.2rem)] font-black leading-[1.08] tracking-tight mb-6">
              <span className="gradient-text">Aprende el doble.</span>
              <br />
              <span className="text-white">Olvida la mitad.</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p {...fadeUp(0.3)}
              className="text-white/40 text-lg sm:text-xl leading-relaxed mb-8 max-w-[480px]">
              Transforma apuntes en <span className="text-white/65 font-medium">mapas mentales inteligentes</span> y
              memoriza más rápido usando <span className="text-white/65 font-medium">IA</span> y
              <span className="text-white/65 font-medium"> repaso espaciado</span>.
            </motion.p>

            {/* CTAs */}
            <motion.div {...fadeUp(0.4)} className="flex flex-wrap items-center gap-3 mb-8">
              <motion.button id="btn-guest-login" onClick={handleGuest}
                whileHover={{ scale: 1.03, boxShadow: "0 8px 40px rgba(99,102,241,0.45)" }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-semibold text-white text-[15px]"
                style={{
                  background: "linear-gradient(135deg,#4f46e5,#7c3aed,#6366f1)",
                  boxShadow: "0 4px 28px rgba(99,102,241,0.35), 0 0 0 1px rgba(255,255,255,0.1) inset",
                }}>
                <Rocket size={18} />
                Crear mapa gratis
              </motion.button>

              <motion.button onClick={handleGuest}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl font-medium text-white/60 hover:text-white text-[15px] transition-all"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <Play size={15} className="text-indigo-400" />
                Ver demo
                <ChevronRight size={14} className="text-white/30" />
              </motion.button>
            </motion.div>

            {/* Badges row */}
            <motion.div {...fadeUp(0.5)} className="flex flex-wrap gap-2 mb-7">
              {[
                { icon: <Brain size={12} />, l: "Codificación Dual", c: "#6366f1" },
                { icon: <Sparkles size={12} />, l: "IA integrada", c: "#a855f7" },
                { icon: <Zap size={12} />, l: "Repaso espaciado", c: "#4ECDC4" },
                { icon: <Eye size={12} />, l: "Memoria visual", c: "#f59e0b" },
              ].map(({ icon, l, c }) => (
                <span key={l} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium transition-all hover:scale-105"
                  style={{ background: `${c}10`, border: `1px solid ${c}25`, color: `${c}CC` }}>
                  {icon}{l}
                </span>
              ))}
            </motion.div>

            {/* Social proof */}
            <motion.div {...fadeUp(0.6)} className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["#6366f1", "#4ECDC4", "#f59e0b", "#FF6B6B"].map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-[#060614]"
                    style={{ background: `linear-gradient(135deg, ${c}, ${c}88)` }}>
                    {["A", "M", "L", "R"][i]}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 mb-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} size={11} className="text-amber-400 fill-amber-400" />)}
                </div>
                <span className="text-white/35 text-xs">
                  <span className="text-white/60 font-semibold">+12,000</span> estudiantes mejorando su memoria
                </span>
              </div>
            </motion.div>
          </div>

          {/* ──── RIGHT COLUMN — NEURAL MOCKUP ──── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 w-full max-w-[600px] lg:max-w-none"
          >
            <div className="mockup-container" style={{ minHeight: 520 }}>
              {/* Glow */}
              <div className="mockup-glow" />

              {/* Orbit rings */}
              {[200, 300, 400].map((r, i) => (
                <div key={i} className="absolute top-1/2 left-1/2 rounded-full pointer-events-none"
                  style={{
                    width: r, height: r,
                    transform: "translate(-50%,-50%)",
                    border: `1px solid rgba(99,102,241,${0.08 - i * 0.02})`,
                  }} />
              ))}

              {/* SVG Connections */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 2 }}>
                {BRANCHES.map((b, i) => (
                  <line key={i}
                    x1="50%" y1="50%" x2={`${b.x}%`} y2={`${b.y}%`}
                    stroke={b.color} strokeWidth="1.5" strokeOpacity="0.25"
                    strokeDasharray="6 4"
                  />
                ))}
                {SUB_NODES.map((s, i) => {
                  const nearest = BRANCHES.reduce((best, b) => {
                    const d = Math.hypot(b.x - s.x, b.y - s.y);
                    return d < best.d ? { ...b, d } : best;
                  }, { ...BRANCHES[0], d: Infinity });
                  return (
                    <line key={`sub-${i}`}
                      x1={`${nearest.x}%`} y1={`${nearest.y}%`}
                      x2={`${s.x}%`} y2={`${s.y}%`}
                      stroke={s.color} strokeWidth="1" strokeOpacity="0.18"
                      strokeDasharray="4 4"
                    />
                  );
                })}
              </svg>

              {/* Central node */}
              <div className="neural-node neural-node-central"
                style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
                <div className="flex flex-col items-center gap-1">
                  <Brain size={22} className="text-white/90" />
                  <span className="text-[11px] text-white/80 font-semibold">MemoDual</span>
                </div>
              </div>

              {/* Branch nodes */}
              {BRANCHES.map((b, i) => (
                <motion.div key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.7 + i * 0.15, type: "spring", stiffness: 200 }}
                  className="neural-node neural-node-branch"
                  style={{
                    top: `${b.y}%`, left: `${b.x}%`, transform: "translate(-50%,-50%)",
                    width: b.size, height: b.size,
                    background: `linear-gradient(135deg, ${b.color}DD, ${b.color}88)`,
                    animationDelay: `${i * 0.5}s`,
                  }}>
                  <span className="text-white/90">{b.label}</span>
                </motion.div>
              ))}

              {/* Sub-nodes */}
              {SUB_NODES.map((s, i) => (
                <motion.div key={`s${i}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.3 + i * 0.1, type: "spring" }}
                  className="neural-node neural-node-sub"
                  style={{
                    top: `${s.y}%`, left: `${s.x}%`, transform: "translate(-50%,-50%)",
                    width: s.size, height: s.size,
                    background: `${s.color}66`, border: `1px solid ${s.color}44`,
                    animationDelay: `${i * 0.8}s`,
                  }} />
              ))}

              {/* ── Smart Card: AI Generating ── */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5, duration: 0.7 }}
                className="smart-card"
                style={{ bottom: "8%", right: "2%", minWidth: 200 }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#a855f7,#6366f1)" }}>
                    <Sparkles size={11} className="text-white" />
                  </div>
                  <span className="text-white/80 text-xs font-semibold">IA generando ramas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <motion.div className="h-full rounded-full"
                      style={{ background: "linear-gradient(90deg,#6366f1,#a855f7)" }}
                      initial={{ width: "0%" }}
                      animate={{ width: "78%" }}
                      transition={{ delay: 1.8, duration: 2, ease: "easeOut" }} />
                  </div>
                  <span className="text-white/40 text-[10px] font-medium">78%</span>
                </div>
              </motion.div>

              {/* ── Smart Card: Memory Progress ── */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.8, duration: 0.7 }}
                className="smart-card"
                style={{ top: "2%", left: "3%", minWidth: 185 }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(78,205,196,0.15)", color: "#4ECDC4" }}>
                    <BarChart3 size={11} />
                  </div>
                  <span className="text-white/80 text-xs font-semibold">Retención</span>
                </div>
                <div className="flex items-end gap-1.5">
                  {[40, 55, 35, 70, 85, 62, 92].map((h, i) => (
                    <motion.div key={i} className="w-3 rounded-sm"
                      style={{ background: `linear-gradient(to top, #4ECDC4${i > 4 ? 'DD' : '88'}, #4ECDC4${i > 4 ? '88' : '44'})` }}
                      initial={{ height: 0 }}
                      animate={{ height: h * 0.35 }}
                      transition={{ delay: 2 + i * 0.1, duration: 0.5 }} />
                  ))}
                </div>
                <span className="text-emerald-400/70 text-[10px] font-semibold mt-1.5 block">+34% esta semana</span>
              </motion.div>

              {/* ── Smart Card: Next Review ── */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 2.1, duration: 0.7 }}
                className="smart-card"
                style={{ top: "38%", right: "0%", minWidth: 170 }}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-5 h-5 rounded-md flex items-center justify-center"
                    style={{ background: "rgba(251,191,36,0.12)", color: "#fbbf24" }}>
                    <Zap size={10} />
                  </div>
                  <span className="text-white/70 text-[11px] font-semibold">Próximo repaso</span>
                </div>
                <span className="text-white/50 text-[10px]">Biología — 3 nodos</span>
                <div className="mt-1.5 flex gap-1">
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-medium"
                    style={{ background: "rgba(99,102,241,0.12)", color: "#818cf8" }}>Hoy 4pm</span>
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-medium"
                    style={{ background: "rgba(78,205,196,0.12)", color: "#4ECDC4" }}>Fácil</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#050510] to-transparent pointer-events-none z-20" />
    </main>
  );
}
