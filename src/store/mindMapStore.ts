"use client";

import { create } from "zustand";
import { MindMapNode, MindMapEdge, CanvasState } from "@/types";
import {
  applyNodeChanges,
  applyEdgeChanges,
  NodeChange,
  EdgeChange,
  Connection,
  addEdge,
  Viewport,
} from "@xyflow/react";
import { BRANCH_COLORS } from "@/lib/constants";
import { v4 as uuidv4 } from "uuid";

interface MindMapState {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
  viewport: Viewport;
  isDirty: boolean; // true when there are unsaved changes
  selectedNodeId: string | null;

  // Setters (used when loading from Firestore)
  setCanvasState: (state: CanvasState) => void;
  setIsDirty: (dirty: boolean) => void;

  // Flow event handlers
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  setViewport: (viewport: Viewport) => void;
  setSelectedNodeId: (id: string | null) => void;

  // Node manipulation
  addBranchNode: (parentId: string, label?: string) => void;
  updateNodeLabel: (id: string, label: string) => void;
  updateNodeColor: (id: string, color: string) => void;
  updateNodeAudio: (id: string, audioUrl: string) => void;
  updateNodeImage: (id: string, imageUrl: string) => void;
  addNodeImage: (id: string, imageDataUrl: string) => void;
  removeNodeImage: (id: string, imageIndex: number) => void;
  deleteNode: (id: string) => void;
}

const INITIAL_NODES: MindMapNode[] = [
  {
    id: "central-node",
    type: "centralNode",
    position: { x: 0, y: 0 },
    data: { label: "Tema Principal", backgroundColor: "#1a1a2e" },
    draggable: true,
  },
];

export const useMindMapStore = create<MindMapState>((set, get) => ({
  nodes: INITIAL_NODES,
  edges: [],
  viewport: { x: 0, y: 0, zoom: 0.85 },
  isDirty: false,
  selectedNodeId: null,

  setCanvasState: (state) =>
    set({
      nodes: state.nodes as unknown as MindMapNode[],
      edges: state.edges as unknown as MindMapEdge[],
      viewport: state.viewport,
      isDirty: false,
    }),

  setIsDirty: (dirty) => set({ isDirty: dirty }),

  onNodesChange: (changes) =>
    set((s) => ({
      nodes: applyNodeChanges(changes, s.nodes) as unknown as MindMapNode[],
      isDirty: true,
    })),

  onEdgesChange: (changes) =>
    set((s) => ({
      edges: applyEdgeChanges(changes, s.edges) as MindMapEdge[],
      isDirty: true,
    })),

  onConnect: (connection) =>
    set((s) => ({
      edges: addEdge(
        { ...connection, type: "organicCurve", animated: false },
        s.edges
      ) as MindMapEdge[],
      isDirty: true,
    })),

  setViewport: (viewport) => set({ viewport }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  addBranchNode: (parentId, label = "Nueva Rama") => {
    const { nodes, edges } = get();
    const parent = nodes.find((n) => n.id === parentId);
    if (!parent) return;

    // Count ONLY direct children of THIS parent (by looking at edges)
    const childEdges = edges.filter((e) => e.source === parentId);
    const childCount = childEdges.length;

    // Determine the parent depth
    const parentDepth =
      parent.data && (parent.data as { depth?: number }).depth != null
        ? (parent.data as { depth?: number }).depth!
        : 0;

    const newDepth = parentDepth + 1;
    const isFromCentral = parentId === "central-node";

    // ── Color assignment ──
    // Main branches (from central) get unique colors from the palette
    // Sub-branches inherit the parent's color
    let color: string;
    if (isFromCentral) {
      // Count existing main branches to pick the next color
      const mainBranchCount = edges.filter(
        (e) => e.source === "central-node"
      ).length;
      color = BRANCH_COLORS[mainBranchCount % BRANCH_COLORS.length];
    } else {
      color = (parent.data as { color?: string }).color || BRANCH_COLORS[0];
    }

    // ── Position calculation ──
    // Distribute children evenly around the parent
    let angle: number;
    const radius = isFromCentral ? 280 : 200;

    if (isFromCentral) {
      // Distribute main branches evenly around full 360°
      // Use golden angle (~137.5°) for natural distribution like sunflower seeds
      const goldenAngle = 137.508;
      angle = (childCount * goldenAngle + 30) * (Math.PI / 180);
    } else {
      // Sub-branches: fan out from parent in a 120° arc, centered away from grandparent
      // Find the edge from grandparent to parent to determine the "outgoing" direction
      const parentEdge = edges.find((e) => e.target === parentId);
      let baseAngle = 0; // default: to the right

      if (parentEdge) {
        const grandparent = nodes.find((n) => n.id === parentEdge.source);
        if (grandparent) {
          // Direction from grandparent to parent
          const dx = parent.position.x - grandparent.position.x;
          const dy = parent.position.y - grandparent.position.y;
          baseAngle = Math.atan2(dy, dx);
        }
      }

      // Fan out in a 120° arc centered on the base direction
      const fanSpread = (2 * Math.PI) / 3; // 120 degrees
      const startAngle = baseAngle - fanSpread / 2;
      if (childCount === 0) {
        angle = baseAngle; // first child goes straight ahead
      } else {
        // Distribute evenly within the fan
        const step = fanSpread / (childCount + 1);
        angle = startAngle + step * (childCount);
      }
    }

    const newNode: MindMapNode = {
      id: uuidv4(),
      type: "branchNode",
      position: {
        x: parent.position.x + Math.cos(angle) * radius,
        y: parent.position.y + Math.sin(angle) * radius,
      },
      data: {
        label,
        color,
        depth: newDepth,
      },
    };

    const newEdge: MindMapEdge = {
      id: `e-${parentId}-${newNode.id}`,
      source: parentId,
      target: newNode.id,
      type: "organicCurve",
      style: {
        stroke: color,
        strokeWidth: isFromCentral ? 4 : 2.5,
      },
    };

    set((s) => ({
      nodes: [...s.nodes, newNode],
      edges: [...s.edges, newEdge],
      isDirty: true,
    }));
  },

  updateNodeLabel: (id, label) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, label } } : n
      ),
      isDirty: true,
    })),

  updateNodeColor: (id, color) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, color } } : n
      ),
      edges: s.edges.map((e) =>
        e.source === id || e.target === id
          ? { ...e, style: { ...e.style, stroke: color } }
          : e
      ),
      isDirty: true,
    })),

  updateNodeAudio: (id, audioUrl) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, audioUrl } } : n
      ),
      isDirty: true,
    })),

  updateNodeImage: (id, imageUrl) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, imageUrl } } : n
      ),
      isDirty: true,
    })),

  addNodeImage: (id, imageDataUrl) =>
    set((s) => ({
      nodes: s.nodes.map((n) => {
        if (n.id !== id) return n;
        const existing = (n.data as { images?: string[] }).images || [];
        return { ...n, data: { ...n.data, images: [...existing, imageDataUrl] } };
      }),
      isDirty: true,
    })),

  removeNodeImage: (id, imageIndex) =>
    set((s) => ({
      nodes: s.nodes.map((n) => {
        if (n.id !== id) return n;
        const existing = (n.data as { images?: string[] }).images || [];
        return { ...n, data: { ...n.data, images: existing.filter((_, i) => i !== imageIndex) } };
      }),
      isDirty: true,
    })),

  deleteNode: (id) => {
    if (id === "central-node") return;
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      isDirty: true,
      selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId,
    }));
  },
}));
