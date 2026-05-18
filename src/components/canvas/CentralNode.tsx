"use client";

import { Handle, Position, NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { CentralNodeData } from "@/types";
import { useMindMapStore } from "@/store/mindMapStore";
import { useState } from "react";

export function CentralNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as CentralNodeData;
  const [editing, setEditing] = useState(false);
  const updateNodeLabel = useMindMapStore((s) => s.updateNodeLabel);

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={`relative flex flex-col items-center justify-center rounded-full cursor-pointer select-none
        ${selected ? "ring-4 ring-purple-400/60 ring-offset-4 ring-offset-transparent" : ""}`}
      style={{
        width: 180,
        height: 180,
        background: "radial-gradient(circle at 30% 30%, #6366f1, #3730a3, #1e1b4b)",
        boxShadow: `
          0 0 60px rgba(99, 102, 241, 0.4),
          0 0 120px rgba(99, 102, 241, 0.15),
          0 0 0 1px rgba(99, 102, 241, 0.3) inset
        `,
      }}
      whileHover={{
        scale: 1.05,
        boxShadow: `
          0 0 80px rgba(99, 102, 241, 0.5),
          0 0 160px rgba(99, 102, 241, 0.2),
          0 0 0 1px rgba(99, 102, 241, 0.4) inset
        `,
      }}
      onDoubleClick={() => setEditing(true)}
    >
      {nodeData.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={nodeData.imageUrl}
          alt={nodeData.label}
          className="absolute inset-0 w-full h-full object-cover rounded-full opacity-40"
        />
      ) : null}

      {editing ? (
        <input
          autoFocus
          className="bg-transparent text-white text-center text-sm font-bold outline-none w-28 z-10"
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
        <span className="text-white text-center text-sm font-bold px-3 leading-tight z-10 drop-shadow-lg">
          {nodeData.label}
        </span>
      )}

      {/* Outer pulsing ring */}
      <motion.div
        className="absolute inset-0 rounded-full border-2 border-indigo-400/40"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.05, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Second pulsing ring (delayed) */}
      <motion.div
        className="absolute inset-0 rounded-full border border-purple-400/30"
        animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0.02, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />

      {/* Inner glow dot */}
      <div
        className="absolute w-3 h-3 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,0.6), transparent)",
          top: "25%",
          left: "30%",
          filter: "blur(3px)",
        }}
      />

      {/* React Flow handles (invisible) */}
      <Handle type="source" position={Position.Top}    style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Left}   style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right}  style={{ opacity: 0 }} />
    </motion.div>
  );
}
