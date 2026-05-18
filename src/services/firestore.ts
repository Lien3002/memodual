import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
  Timestamp,
  addDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { MindMapDocument, CanvasState, SpacedRepetitionData } from "@/types";
import { createNewCard, getInitialSchedule } from "@/lib/sm2";
import { v4 as uuidv4 } from "uuid";

// ─── User Profile ─────────────────────────────────────────────────────────────

export async function ensureUserProfile(user: {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      email: user.email ?? "",
      displayName: user.displayName ?? "Usuario",
      photoURL: user.photoURL ?? "",
      createdAt: serverTimestamp(),
      settings: {
        defaultBranchColors: [
          "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7",
        ],
        notificationsEnabled: true,
        preferredLanguage: "es",
      },
      stats: {
        totalMindMaps: 0,
        totalReviewsCompleted: 0,
        currentStreak: 0,
      },
    });
  }
}

// ─── Mind Maps ────────────────────────────────────────────────────────────────

export async function createMindMap(userId: string, title: string): Promise<string> {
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

  await setDoc(doc(db, "mindMaps", mapId), {
    mapId,
    userId,
    title,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    isPublic: false,
    tags: [],
    canvasState: initialCanvas,
    spacedRepetition: srData,
  });

  // Schedule initial reviews in the queue
  const intervals = getInitialSchedule(now);
  for (const reviewDate of intervals) {
    await addDoc(collection(db, "spacedRepetitionQueue"), {
      userId,
      mapId,
      mapTitle: title,
      scheduledFor: Timestamp.fromDate(reviewDate),
      status: "pending",
      notificationSent: false,
      intervalDays: card.intervalDays,
      repetitionCount: card.repetitionCount,
    });
  }

  return mapId;
}

export async function saveMindMap(
  mapId: string,
  canvasState: CanvasState
): Promise<void> {
  await updateDoc(doc(db, "mindMaps", mapId), {
    canvasState,
    updatedAt: serverTimestamp(),
  });
}

export async function getMindMap(mapId: string): Promise<MindMapDocument | null> {
  const snap = await getDoc(doc(db, "mindMaps", mapId));
  if (!snap.exists()) return null;
  return snap.data() as MindMapDocument;
}

export async function getUserMindMaps(userId: string): Promise<MindMapDocument[]> {
  const q = query(
    collection(db, "mindMaps"),
    where("userId", "==", userId),
    orderBy("updatedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as MindMapDocument);
}

export async function deleteMindMap(mapId: string): Promise<void> {
  // Delete the mind map document
  await deleteDoc(doc(db, "mindMaps", mapId));

  // Clean up associated spaced repetition queue entries
  try {
    const queueQuery = query(
      collection(db, "spacedRepetitionQueue"),
      where("mapId", "==", mapId)
    );
    const queueSnap = await getDocs(queueQuery);
    const deletePromises = queueSnap.docs.map((d) => deleteDoc(d.ref));
    await Promise.all(deletePromises);
  } catch (err) {
    console.error("Error cleaning up SR queue:", err);
  }
}

export async function updateMindMapStatus(
  mapId: string,
  status: string
): Promise<void> {
  await updateDoc(doc(db, "mindMaps", mapId), {
    kanbanStatus: status,
    updatedAt: serverTimestamp(),
  });
}

// ─── Spaced Repetition ────────────────────────────────────────────────────────

export async function recordReview(
  mapId: string,
  userId: string,
  quality: number,
  nextReviewAt: Date,
  intervalDays: number,
  easeFactor: number,
  repetitionCount: number
) {
  await updateDoc(doc(db, "mindMaps", mapId), {
    "spacedRepetition.lastReviewedAt": serverTimestamp(),
    "spacedRepetition.nextReviewAt": Timestamp.fromDate(nextReviewAt),
    "spacedRepetition.intervalDays": intervalDays,
    "spacedRepetition.easeFactor": easeFactor,
    "spacedRepetition.repetitionCount": repetitionCount,
    "spacedRepetition.reviewHistory": [
      // Note: in production use arrayUnion for appending
      {
        reviewedAt: Timestamp.fromDate(new Date()),
        quality,
        intervalDays,
      },
    ],
  });

  // Add next review to the queue
  await addDoc(collection(db, "spacedRepetitionQueue"), {
    userId,
    mapId,
    scheduledFor: Timestamp.fromDate(nextReviewAt),
    status: "pending",
    notificationSent: false,
    intervalDays,
    repetitionCount,
  });
}
