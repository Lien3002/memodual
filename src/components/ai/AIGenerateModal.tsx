"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { useMindMapStore } from "@/store/mindMapStore";

interface AIGenerateModalProps {
  mapId: string;
  onClose: () => void;
}

export function AIGenerateModal({ mapId, onClose }: AIGenerateModalProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setCanvasState } = useMindMapStore();

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mapId }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `Error ${res.status}`);
      }
      const { canvasState } = await res.json();
      setCanvasState(canvasState);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("Gemini API key")) {
        setError("Falta la API key de Gemini. Agrega GEMINI_API_KEY en .env.local y reinicia el servidor.");
      } else {
        setError(msg || "No se pudo generar el mapa. Intenta de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  const charCount = text.length;
  const minChars = 20;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="glass-card-premium w-full max-w-lg p-7"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(99,102,241,0.15))",
                boxShadow: "0 0 20px rgba(168,85,247,0.1)",
              }}
            >
              <Sparkles size={20} className="text-purple-400" />
            </div>
            <div className="mr-auto">
              <h2 className="text-white font-bold text-lg">Generar con IA</h2>
              <p className="text-white/35 text-xs">Pega un texto largo y la IA creará tu mapa</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/30 hover:text-white/70 transition-colors p-1.5 rounded-lg hover:bg-white/5"
            >
              <X size={18} />
            </button>
          </div>

          {/* Textarea */}
          <div className="relative">
            <textarea
              className="input-glass w-full h-44 p-4 text-white text-sm resize-none placeholder:text-white/20"
              placeholder="Pega aquí tu texto (artículo, apunte, capítulo de libro…)"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <span className={`absolute bottom-3 right-3 text-[10px] font-medium ${charCount >= minChars ? "text-emerald-400/50" : "text-white/20"}`}>
              {charCount} caracteres
            </span>
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20"
            >
              <AlertCircle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </motion.div>
          )}

          {/* Generate button */}
          <motion.button
            onClick={handleGenerate}
            disabled={loading || charCount < minChars}
            whileHover={{ scale: loading ? 1 : 1.01 }}
            whileTap={{ scale: loading ? 1 : 0.99 }}
            className="mt-5 w-full py-3.5 rounded-xl font-semibold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #7c3aed, #6366f1)",
              boxShadow: charCount >= minChars
                ? "0 4px 24px rgba(124, 58, 237, 0.3)"
                : "none",
            }}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Generando mapa…
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generar mapa mental
              </>
            )}
          </motion.button>

          {charCount > 0 && charCount < minChars && (
            <p className="text-white/25 text-xs mt-2 text-center">
              Mínimo {minChars} caracteres ({minChars - charCount} más)
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
