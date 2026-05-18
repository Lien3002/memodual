"use client";

import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  NodeTypes,
  EdgeTypes,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useMindMapStore } from "@/store/mindMapStore";
import { useAuthStore } from "@/store/authStore";
import { CentralNode } from "./CentralNode";
import { BranchNode } from "./BranchNode";
import { OrganicCurveEdge } from "./OrganicCurveEdge";
import { CanvasToolbar } from "./CanvasToolbar";
import { NodeSearchPanel } from "./NodeSearchPanel";
import { useEffect, useCallback, useRef } from "react";
import { saveMindMap } from "@/services/firestore";
import { saveGuestMindMap } from "@/services/localStorageService";
import { AUTOSAVE_DELAY_MS } from "@/lib/constants";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";

// Register custom node and edge types (defined outside component to avoid re-renders)
const nodeTypes: NodeTypes = {
  centralNode: CentralNode,
  branchNode: BranchNode,
};

const edgeTypes: EdgeTypes = {
  organicCurve: OrganicCurveEdge,
};

interface MindMapCanvasProps {
  mapId: string;
}

export function MindMapCanvas({ mapId }: MindMapCanvasProps) {
  const {
    nodes,
    edges,
    viewport,
    isDirty,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setViewport,
    setIsDirty,
    setSelectedNodeId,
  } = useMindMapStore();

  const { guestMode } = useAuthStore();

  // Auto-save with debounce
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerAutoSave = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      const { nodes, edges, viewport } = useMindMapStore.getState();
      try {
        if (guestMode) {
          saveGuestMindMap(mapId, { nodes, edges, viewport });
        } else {
          await saveMindMap(mapId, { nodes, edges, viewport });
        }
        setIsDirty(false);
      } catch (err) {
        console.error("Auto-save failed:", err);
      }
    }, AUTOSAVE_DELAY_MS);
  }, [mapId, setIsDirty, guestMode]);

  useEffect(() => {
    if (isDirty) triggerAutoSave();
  }, [isDirty, triggerAutoSave]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMoveEnd={(_, vp) => setViewport(vp)}
        onPaneClick={() => setSelectedNodeId(null)}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultViewport={viewport}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.15}
        maxZoom={2.5}
        deleteKeyCode="Delete"
        multiSelectionKeyCode="Shift"
        style={{ background: "transparent" }}
      >
        {/* Dot grid background */}
        <Background
          variant={BackgroundVariant.Dots}
          gap={30}
          size={1}
          color="rgba(99, 102, 241, 0.12)"
          style={{ background: "transparent" }}
        />

        {/* Zoom / fit controls */}
        <Controls
          className="!bg-black/30 !backdrop-blur-xl !border !border-white/8 !rounded-2xl overflow-hidden !shadow-lg"
          showInteractive={false}
        />

        {/* Mini map */}
        <MiniMap
          className="!bg-black/40 !backdrop-blur-xl !border !border-white/8 !rounded-2xl !shadow-lg"
          nodeColor={(node) => {
            if (node.type === "centralNode") return "#6366f1";
            return (node.data as { color?: string })?.color ?? "#4ECDC4";
          }}
          maskColor="rgba(0,0,0,0.6)"
          style={{ width: 140, height: 100 }}
        />

        {/* Top-left toolbar */}
        <Panel position="top-left">
          <CanvasToolbar mapId={mapId} />
        </Panel>

        {/* Top-right search */}
        <Panel position="top-right">
          <NodeSearchPanel />
        </Panel>

        {/* Auto-save indicator */}
        <Panel position="bottom-right">
          <AnimatePresence mode="wait">
            <motion.div
              key={isDirty ? "saving" : "saved"}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="save-indicator flex items-center gap-1.5 text-xs"
            >
              {isDirty ? (
                <>
                  <Loader2 size={12} className="animate-spin text-indigo-400" />
                  <span className="text-white/40">Guardando…</span>
                </>
              ) : (
                <>
                  <Check size={12} className="text-emerald-400" />
                  <span className="text-white/40">{guestMode ? "Guardado local" : "Guardado"}</span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </Panel>
      </ReactFlow>
    </div>
  );
}
