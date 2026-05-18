"use client";

import { Handle, Position, NodeProps } from "@xyflow/react";
import { motion, AnimatePresence } from "framer-motion";
import { BranchNodeData } from "@/types";
import { useMindMapStore } from "@/store/mindMapStore";
import { useState, useRef, useCallback } from "react";
import { Image as ImageIcon, Plus, Trash2, Mic, Loader2, X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";

/**
 * Resize and compress an image file to a base64 data URL.
 * Max dimension: 480px, JPEG quality: 0.8
 */
function compressImage(file: File, maxSize = 480, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) { height = (height * maxSize) / width; width = maxSize; }
        } else {
          if (height > maxSize) { width = (width * maxSize) / height; height = maxSize; }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) { reject(new Error("Canvas not supported")); return; }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

// ─── Image Lightbox with navigation ──────────────────────────────────────────

function ImageLightbox({
  images,
  startIndex,
  label,
  onClose,
}: {
  images: string[];
  startIndex: number;
  label: string;
  onClose: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const total = images.length;

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((i) => (i - 1 + total) % total);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((i) => (i + 1) % total);
  };

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-xl flex items-center justify-center cursor-zoom-out"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 bg-white/10 hover:bg-white/20 text-white rounded-full p-2.5 transition-all z-10"
      >
        <X size={20} />
      </button>

      {/* Counter */}
      {total > 1 && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md text-white/70 text-sm font-medium px-4 py-1.5 rounded-full z-10">
          {currentIndex + 1} / {total}
        </div>
      )}

      {/* Prev button */}
      {total > 1 && (
        <button
          onClick={goPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all z-10"
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* Image */}
      <motion.div
        key={currentIndex}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="relative max-w-[90vw] max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[currentIndex]}
          alt={`${label} — imagen ${currentIndex + 1}`}
          className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl ring-1 ring-white/10"
        />
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent rounded-b-2xl">
          <p className="text-white/70 text-sm font-medium text-center">{label}</p>
        </div>
      </motion.div>

      {/* Next button */}
      {total > 1 && (
        <button
          onClick={goNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 transition-all z-10"
        >
          <ChevronRight size={24} />
        </button>
      )}
    </motion.div>,
    document.body
  );
}

// ─── Branch Node Component ───────────────────────────────────────────────────

export function BranchNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as BranchNodeData;
  const [editing, setEditing] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { updateNodeLabel, addBranchNode, deleteNode, setSelectedNodeId, addNodeImage, removeNodeImage } =
    useMindMapStore();

  const isMainBranch = nodeData.depth === 1;
  const fontSize = isMainBranch ? 14 : 12;
  const padding = isMainBranch ? "px-5 py-2.5" : "px-3.5 py-2";
  const colorHex = nodeData.color || "#6366f1";

  // Merge legacy imageUrl with new images array
  const allImages: string[] = [
    ...(nodeData.images || []),
    ...(nodeData.imageUrl && !(nodeData.images || []).includes(nodeData.imageUrl) ? [nodeData.imageUrl] : []),
  ];

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast.error(`"${f.name}" no es una imagen`);
        return false;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast.error(`"${f.name}" supera 10MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setUploading(true);
    try {
      for (const file of validFiles) {
        const dataUrl = await compressImage(file);
        addNodeImage(id, dataUrl);
      }
      toast.success(validFiles.length === 1 ? "Imagen añadida" : `${validFiles.length} imágenes añadidas`);
    } catch (err) {
      console.error("Image processing error:", err);
      toast.error("Error al procesar imagen(es)");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [id, addNodeImage]);

  const handleRemoveImage = useCallback((e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    removeNodeImage(id, index);
    toast.success("Imagen eliminada");
  }, [id, removeNodeImage]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Hidden file input — accepts multiple */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* Invisible hover extension */}
      <div className="absolute left-0 right-0" style={{ top: -44, height: 44 }} />

      {/* Hover action buttons */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 flex gap-1.5 z-50"
        style={{ top: -36, pointerEvents: hovered ? "auto" : "none" }}
        initial={false}
        animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 4 }}
        transition={{ duration: 0.15 }}
      >
        <button
          className="bg-white/10 backdrop-blur-md hover:bg-white/25 text-white rounded-full p-1.5 transition-all shadow-lg hover:scale-110"
          title="Añadir sub-rama"
          onClick={(e) => { e.stopPropagation(); addBranchNode(id); }}
        >
          <Plus size={12} />
        </button>
        <button
          className="bg-red-500/70 hover:bg-red-500 text-white rounded-full p-1.5 transition-all shadow-lg hover:scale-110"
          title="Eliminar nodo"
          onClick={(e) => { e.stopPropagation(); deleteNode(id); }}
        >
          <Trash2 size={12} />
        </button>
        <button
          className="bg-white/10 backdrop-blur-md hover:bg-white/25 text-white rounded-full p-1.5 transition-all shadow-lg hover:scale-110"
          title={uploading ? "Procesando…" : "Añadir imagen(es)"}
          onClick={(e) => {
            e.stopPropagation();
            if (!uploading) fileInputRef.current?.click();
          }}
        >
          {uploading ? <Loader2 size={12} className="animate-spin" /> : <ImageIcon size={12} />}
        </button>
      </motion.div>

      {/* Node itself */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className={`relative flex flex-col items-center cursor-pointer select-none
          rounded-2xl ${padding} min-w-[80px] max-w-[200px]
          ${selected ? "ring-2 ring-white/70 ring-offset-2 ring-offset-transparent" : ""}
        `}
        style={{
          background: `linear-gradient(145deg, ${colorHex}DD, ${colorHex}88)`,
          border: `2px solid ${colorHex}AA`,
          boxShadow: `0 4px 24px ${colorHex}33, 0 0 0 1px ${colorHex}22 inset`,
          fontSize,
        }}
        whileHover={{
          scale: 1.05,
          boxShadow: `0 6px 32px ${colorHex}55, 0 0 0 1px ${colorHex}44 inset`,
        }}
        onClick={() => setSelectedNodeId(id)}
        onDoubleClick={() => {
          if (allImages.length === 0) setEditing(true);
        }}
      >
        {/* Image gallery */}
        {allImages.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-1.5 justify-center">
            {allImages.map((src, i) => (
              <div
                key={i}
                className="relative group/img cursor-zoom-in"
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(i);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${nodeData.label} ${i + 1}`}
                  className={`${
                    allImages.length === 1 ? "w-14 h-14" : "w-10 h-10"
                  } rounded-md object-cover ring-1 ring-white/20`}
                />
                {/* Zoom overlay */}
                <div className="absolute inset-0 rounded-md bg-black/30 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                  <ZoomIn size={allImages.length === 1 ? 14 : 10} className="text-white" />
                </div>
                {/* Remove button */}
                <button
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover/img:opacity-100 transition-opacity shadow-lg hover:scale-110"
                  title="Quitar imagen"
                  onClick={(e) => handleRemoveImage(e, i)}
                >
                  <X size={8} />
                </button>
              </div>
            ))}
            {/* Image count badge */}
            {allImages.length > 1 && (
              <div className="absolute top-1 right-1 bg-black/50 text-white/70 text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                {allImages.length}
              </div>
            )}
          </div>
        )}

        {/* Label */}
        {editing ? (
          <input
            autoFocus
            className="bg-transparent text-white text-center font-semibold outline-none w-24"
            defaultValue={nodeData.label}
            onBlur={(e) => {
              updateNodeLabel(id, e.target.value);
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateNodeLabel(id, e.currentTarget.value);
                setEditing(false);
              }
            }}
          />
        ) : (
          <span
            className="text-white font-semibold text-center leading-tight drop-shadow-sm"
            onDoubleClick={(e) => {
              e.stopPropagation();
              setEditing(true);
            }}
          >
            {nodeData.label}
          </span>
        )}

        {/* Emoji */}
        {nodeData.emoji && <span className="text-lg mt-0.5">{nodeData.emoji}</span>}

        {/* Audio indicator */}
        {nodeData.audioUrl && (
          <div className="flex items-center gap-1 mt-1 opacity-70">
            <Mic size={10} className="text-white" />
            <span className="text-[9px] text-white/60">Audio</span>
          </div>
        )}

        {/* Upload spinner overlay */}
        {uploading && (
          <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin text-white" />
          </div>
        )}
      </motion.div>

      {/* React Flow handles */}
      <Handle type="target" position={Position.Left}   style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Right}  style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Top}    style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Left}   style={{ opacity: 0 }} id="sl" />
      <Handle type="source" position={Position.Right}  style={{ opacity: 0 }} id="sr" />
      <Handle type="source" position={Position.Top}    style={{ opacity: 0 }} id="st" />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} id="sb" />

      {/* Image Lightbox */}
      {lightboxIndex !== null && allImages.length > 0 && (
        <ImageLightbox
          images={allImages}
          startIndex={lightboxIndex}
          label={nodeData.label}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
