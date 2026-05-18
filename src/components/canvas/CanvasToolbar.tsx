"use client";

import { useMindMapStore } from "@/store/mindMapStore";
import { BRANCH_COLORS } from "@/lib/constants";
import { Plus, GitBranchPlus, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { AIGenerateModal } from "@/components/ai/AIGenerateModal";

interface CanvasToolbarProps {
  mapId: string;
}

export function CanvasToolbar({ mapId }: CanvasToolbarProps) {
  const { addBranchNode, selectedNodeId, updateNodeColor } = useMindMapStore();
  const [showAIModal, setShowAIModal] = useState(false);

  const isNodeSelected = selectedNodeId !== null && selectedNodeId !== "central-node";

  return (
    <>
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="toolbar-glass flex flex-col gap-2 p-2.5"
      >
        {/* ALWAYS add a main branch from central node */}
        <ToolbarButton
          icon={<Plus size={16} />}
          label="Rama principal"
          onClick={() => addBranchNode("central-node")}
          color="#4ECDC4"
        />

        {/* Add sub-branch to selected node (only when a branch is selected) */}
        <ToolbarButton
          icon={<GitBranchPlus size={16} />}
          label={isNodeSelected ? "Sub-rama" : "Selecciona un nodo"}
          onClick={() => {
            if (isNodeSelected) addBranchNode(selectedNodeId);
          }}
          color="#45B7D1"
          disabled={!isNodeSelected}
        />

        {/* AI Generate */}
        <ToolbarButton
          icon={<Sparkles size={16} />}
          label="Generar con IA"
          onClick={() => setShowAIModal(true)}
          color="#a855f7"
        />

        <div className="w-full h-px bg-white/8 my-1" />

        {/* Color palette for selected node */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] text-white/30 text-center uppercase tracking-wider font-medium">Color</span>
          <div className="grid grid-cols-2 gap-1.5">
            {BRANCH_COLORS.slice(0, 6).map((color) => (
              <button
                key={color}
                className={`w-5 h-5 rounded-full border-2 border-transparent hover:border-white/40 transition-all hover:scale-125 active:scale-95 ${
                  !isNodeSelected ? "opacity-30 cursor-not-allowed" : ""
                }`}
                style={{
                  backgroundColor: color,
                  boxShadow: `0 2px 8px ${color}44`,
                }}
                onClick={() => {
                  if (isNodeSelected) {
                    updateNodeColor(selectedNodeId, color);
                  }
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {showAIModal && (
        <AIGenerateModal mapId={mapId} onClose={() => setShowAIModal(false)} />
      )}
    </>
  );
}

function ToolbarButton({
  icon,
  label,
  onClick,
  color,
  disabled = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color: string;
  disabled?: boolean;
}) {
  return (
    <motion.button
      onClick={disabled ? undefined : onClick}
      title={label}
      whileHover={disabled ? {} : { scale: 1.1 }}
      whileTap={disabled ? {} : { scale: 0.95 }}
      className={`group relative flex items-center justify-center w-9 h-9 rounded-xl transition-all ${
        disabled ? "opacity-30 cursor-not-allowed" : ""
      }`}
      style={{
        background: `${color}15`,
        border: `1px solid ${color}33`,
        color: disabled ? `${color}66` : color,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = `${color}33`;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = `${color}15`;
      }}
    >
      {icon}
      <span className="absolute left-12 whitespace-nowrap text-xs font-medium bg-black/80 backdrop-blur-sm text-white px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg border border-white/10">
        {label}
      </span>
    </motion.button>
  );
}
