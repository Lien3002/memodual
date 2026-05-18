/**
 * Local Storage service for Guest Mode.
 * Mirrors the Firestore API so the app works without authentication.
 */

import { MindMapDocument, CanvasState, SpacedRepetitionData } from "@/types";
import { createNewCard } from "@/lib/sm2";
import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "memodual_guest_maps";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getAllMaps(): MindMapDocument[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MindMapDocument[];
  } catch {
    return [];
  }
}

function saveAllMaps(maps: MindMapDocument[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(maps));
}

// ─── Public API (mirrors firestore.ts) ───────────────────────────────────────

export function createGuestMindMap(title: string): string {
  const mapId = uuidv4();
  const card = createNewCard();
  const now = new Date();

  const initialCanvas: CanvasState = {
    viewport: { x: 0, y: 0, zoom: 0.85 },
    nodes: [
      {
        id: "central-node",
        type: "centralNode",
        position: { x: 0, y: 0 },
        data: { label: title, backgroundColor: "#1a1a2e" },
      },
    ],
    edges: [],
  };

  const srData: SpacedRepetitionData = {
    status: "active",
    firstStudiedAt: null,
    lastReviewedAt: null,
    nextReviewAt: null,
    intervalDays: card.intervalDays,
    easeFactor: card.easeFactor,
    repetitionCount: card.repetitionCount,
    reviewHistory: [],
  };

  const newMap: MindMapDocument = {
    mapId,
    userId: "guest",
    title,
    createdAt: now,
    updatedAt: now,
    isPublic: false,
    tags: [],
    canvasState: initialCanvas,
    spacedRepetition: srData,
  };

  const maps = getAllMaps();
  maps.unshift(newMap);
  saveAllMaps(maps);

  return mapId;
}

export function getGuestMindMaps(): MindMapDocument[] {
  return getAllMaps().sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getGuestMindMap(mapId: string): MindMapDocument | null {
  const maps = getAllMaps();
  return maps.find((m) => m.mapId === mapId) || null;
}

export function saveGuestMindMap(mapId: string, canvasState: CanvasState) {
  const maps = getAllMaps();
  const idx = maps.findIndex((m) => m.mapId === mapId);
  if (idx === -1) return;
  maps[idx] = {
    ...maps[idx],
    canvasState,
    updatedAt: new Date(),
  };
  saveAllMaps(maps);
}

export function deleteGuestMindMap(mapId: string) {
  const maps = getAllMaps().filter((m) => m.mapId !== mapId);
  saveAllMaps(maps);
}

export function updateGuestMindMapStatus(mapId: string, status: string) {
  const maps = getAllMaps();
  const idx = maps.findIndex((m) => m.mapId === mapId);
  if (idx === -1) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (maps[idx] as any).kanbanStatus = status;
  maps[idx].updatedAt = new Date();
  saveAllMaps(maps);
}
