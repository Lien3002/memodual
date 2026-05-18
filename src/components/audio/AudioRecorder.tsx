"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Play, Pause, Trash2, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import { useMindMapStore } from "@/store/mindMapStore";
import toast from "react-hot-toast";

interface AudioRecorderProps {
  mapId: string;
}

type RecordingState = "idle" | "recording" | "recorded";

export function AudioRecorder({ mapId }: AudioRecorderProps) {
  const [state, setState] = useState<RecordingState>("idle");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [uploading, setUploading] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { selectedNodeId, updateNodeAudio } = useMindMapStore();

  // Timer for recording duration
  useEffect(() => {
    if (state === "recording") {
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        setState("recorded");
        stream.getTracks().forEach((t) => t.stop());
      };

      mr.start();
      setState("recording");
    } catch {
      toast.error("No se pudo acceder al micrófono");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  const togglePlay = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying((v) => !v);
  };

  const uploadAudio = async () => {
    if (!audioUrl || !selectedNodeId) {
      toast.error("Selecciona un nodo para adjuntar el audio");
      return;
    }
    setUploading(true);
    try {
      const blob = await fetch(audioUrl).then((r) => r.blob());
      const storageRef = ref(storage, `audio/${mapId}/${selectedNodeId}_${Date.now()}.webm`);
      await uploadBytes(storageRef, blob);
      const downloadUrl = await getDownloadURL(storageRef);
      updateNodeAudio(selectedNodeId, downloadUrl);
      toast.success("Audio adjuntado al nodo");
      setState("idle");
      setAudioUrl(null);
    } catch {
      toast.error("Error al subir el audio");
    } finally {
      setUploading(false);
    }
  };

  const discard = () => {
    setState("idle");
    setAudioUrl(null);
    setIsPlaying(false);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="glass-card p-4 w-72">
      <div className="flex items-center gap-2 mb-3">
        <Mic size={14} className="text-red-400" />
        <span className="text-white text-sm font-semibold">Nota de voz</span>
        {selectedNodeId && (
          <span className="ml-auto text-xs text-white/30">Nodo seleccionado</span>
        )}
      </div>

      {/* Waveform visualizer (css only) */}
      {state === "recording" && (
        <div className="flex items-center justify-center gap-0.5 h-10 mb-3">
          {Array.from({ length: 20 }).map((_, i) => (
            <motion.div
              key={i}
              className="w-1 rounded-full bg-red-400"
              animate={{ height: ["4px", `${Math.random() * 28 + 4}px`, "4px"] }}
              transition={{ duration: 0.4 + Math.random() * 0.4, repeat: Infinity, delay: i * 0.05 }}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        {state === "idle" && (
          <button
            onClick={startRecording}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm hover:bg-red-500/30 transition-all"
          >
            <Mic size={14} />
            Grabar
          </button>
        )}

        {state === "recording" && (
          <>
            <span className="text-red-400 text-sm font-mono">{formatTime(duration)}</span>
            <button
              onClick={stopRecording}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-red-500/30 border border-red-500/50 text-red-300 text-sm hover:bg-red-500/40 transition-all"
            >
              <Square size={14} />
              Detener
            </button>
          </>
        )}

        {state === "recorded" && audioUrl && (
          <>
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg bg-white/5 text-white/70 hover:text-white hover:bg-white/10 transition-all"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>

            <button
              onClick={uploadAudio}
              disabled={uploading || !selectedNodeId}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff" }}
            >
              {uploading ? (
                <div className="w-3 h-3 border border-white/50 border-t-white rounded-full animate-spin" />
              ) : (
                <Upload size={12} />
              )}
              Adjuntar al nodo
            </button>

            <button
              onClick={discard}
              className="p-2 rounded-lg bg-white/5 text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </>
        )}
      </div>

      {state === "recorded" && !selectedNodeId && (
        <p className="text-xs text-yellow-400/70 mt-2">
          ⚠️ Haz clic en un nodo del mapa para seleccionarlo antes de adjuntar.
        </p>
      )}
    </div>
  );
}
