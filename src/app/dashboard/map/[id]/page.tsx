"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { getMindMap } from "@/services/firestore";
import { getGuestMindMap } from "@/services/localStorageService";
import { useMindMapStore } from "@/store/mindMapStore";
import { MindMapCanvas } from "@/components/canvas/MindMapCanvas";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Brain, Mic, MicOff } from "lucide-react";
import Link from "next/link";
import { ReactFlowProvider } from "@xyflow/react";
import { AudioRecorder } from "@/components/audio/AudioRecorder";

export default function MindMapPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user, loading, guestMode } = useAuthStore();
  const router = useRouter();
  const { setCanvasState } = useMindMapStore();
  const [title, setTitle] = useState("Cargando…");
  const [loadingMap, setLoadingMap] = useState(true);
  const [showAudio, setShowAudio] = useState(false);

  const isAuthenticated = !!user || guestMode;

  useEffect(() => {
    if (!loading && !isAuthenticated) router.push("/");
  }, [user, loading, guestMode, isAuthenticated, router]);

  useEffect(() => {
    if (!id) return;

    if (guestMode) {
      // Load from localStorage
      const map = getGuestMindMap(id);
      if (map) {
        setTitle(map.title);
        if (map.canvasState?.nodes?.length > 0) {
          setCanvasState(map.canvasState);
        }
      }
      setLoadingMap(false);
    } else {
      // Load from Firestore
      getMindMap(id)
        .then((map) => {
          if (map) {
            setTitle(map.title);
            if (map.canvasState?.nodes?.length > 0) {
              setCanvasState(map.canvasState);
            }
          }
        })
        .catch(console.error)
        .finally(() => setLoadingMap(false));
    }
  }, [id, guestMode, setCanvasState]);

  if (loading || loadingMap) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #060614 0%, #0d0d1f 50%, #060614 100%)" }}>
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-10 h-10 rounded-full border-2 border-indigo-500 border-t-transparent"
          />
          <span className="text-white/30 text-sm">Cargando mapa…</span>
        </div>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, #060614 0%, #0d0d1f 50%, #060614 100%)" }}>
        <p className="text-white/40">Mapa no encontrado</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden"
      style={{ background: "linear-gradient(135deg, #060614 0%, #0d0d1f 50%, #060614 100%)" }}>
      {/* Canvas topbar */}
      <motion.header
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="nav-glass flex-none h-14 flex items-center gap-3 px-5 z-30"
      >
        <Link href="/dashboard"
          className="flex items-center gap-1.5 text-white/35 hover:text-white transition-colors text-sm group">
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>

        <div className="h-5 w-px bg-white/8" />

        <div className="flex items-center gap-2 mr-auto">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)" }}>
            <Brain size={12} className="text-white" />
          </div>
          <span className="font-semibold text-white text-sm">{title}</span>
          {guestMode && (
            <span className="text-[10px] text-amber-400/70 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              Demo
            </span>
          )}
        </div>

        {/* Audio recorder toggle */}
        <motion.button
          id="btn-audio-toggle"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowAudio((v) => !v)}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
            showAudio
              ? "bg-red-500/15 text-red-400 border border-red-500/25"
              : "bg-white/5 text-white/40 border border-white/8 hover:text-white/70 hover:bg-white/8"
          }`}
        >
          {showAudio ? <MicOff size={13} /> : <Mic size={13} />}
          {showAudio ? "Cerrar audio" : "Nota de voz"}
        </motion.button>
      </motion.header>

      {/* Canvas — full remaining height */}
      <div className="flex-1 relative">
        <ReactFlowProvider>
          <MindMapCanvas mapId={id} />
        </ReactFlowProvider>

        {/* Audio recorder panel */}
        <AnimatePresence>
          {showAudio && (
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.95 }}
              className="absolute bottom-5 right-5 z-20"
            >
              <AudioRecorder mapId={id} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
