import { Node, Edge } from "@xyflow/react";

// ─── Node Data Types ──────────────────────────────────────────────────────────
// Note: index signature required by React Flow's NodeBase constraint

export interface CentralNodeData extends Record<string, unknown> {
  label: string;
  imageUrl?: string;
  backgroundColor?: string;
}

export interface BranchNodeData extends Record<string, unknown> {
  label: string;
  color: string;
  imageUrl?: string;       // legacy single image (backward compat)
  images?: string[];       // multiple images
  audioUrl?: string;
  emoji?: string;
  note?: string;
  depth: number; // 1 = main branch, 2 = sub-branch, etc.
}

// ─── Map Types ────────────────────────────────────────────────────────────────

export type MindMapNode = Node<CentralNodeData | BranchNodeData>;
export type MindMapEdge = Edge;

export interface CanvasState {
  viewport: { x: number; y: number; zoom: number };
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

// ─── Firestore Document Types ────────────────────────────────────────────────

export interface SpacedRepetitionData {
  status: "active" | "paused" | "mastered";
  firstStudiedAt: Date | null;
  lastReviewedAt: Date | null;
  nextReviewAt: Date | null;
  intervalDays: number;
  easeFactor: number;
  repetitionCount: number;
  reviewHistory: ReviewHistoryEntry[];
}

export interface ReviewHistoryEntry {
  reviewedAt: Date;
  quality: number;
  intervalDays: number;
}

export interface MindMapDocument {
  mapId: string;
  userId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  thumbnail?: string;
  isPublic: boolean;
  tags: string[];
  canvasState: CanvasState;
  spacedRepetition: SpacedRepetitionData;
}

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  settings: {
    defaultBranchColors: string[];
    notificationsEnabled: boolean;
  };
  stats: {
    totalMindMaps: number;
    totalReviewsCompleted: number;
    currentStreak: number;
  };
}

// ─── Mnemonic System ─────────────────────────────────────────────────────────

export interface Mnemonic {
  mnemonicId: string;
  mapId: string;
  nodeId: string;
  concept: string;
  number: number;
  rhymeWord: string;
  vividImageDescription: string;
  imageUrl?: string;
  createdAt: Date;
  masteryLevel: number; // 0-5
}
