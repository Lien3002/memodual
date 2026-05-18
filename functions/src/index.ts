import * as admin from "firebase-admin";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { onDocumentUpdated } from "firebase-functions/v2/firestore";

admin.initializeApp();
const db = admin.firestore();

// ─── CRON: Check spaced repetition queue every morning at 8 AM ───────────────
export const spacedRepetitionNotifier = onSchedule(
  {
    schedule: "every day 08:00",
    timeZone: "America/Lima",
  },
  async () => {
    const now = admin.firestore.Timestamp.now();

    const pendingReviews = await db
      .collection("spacedRepetitionQueue")
      .where("scheduledFor", "<=", now)
      .where("status", "==", "pending")
      .where("notificationSent", "==", false)
      .limit(500) // Process in batches
      .get();

    if (pendingReviews.empty) {
      console.log("No pending reviews.");
      return;
    }

    const batch = db.batch();
    const userReviews: Record<string, { mapTitle: string; mapId: string }[]> = {};

    pendingReviews.docs.forEach((docSnap) => {
      const data = docSnap.data();

      // Group by userId for a single notification per user
      if (!userReviews[data.userId]) userReviews[data.userId] = [];
      userReviews[data.userId].push({
        mapTitle: data.mapTitle,
        mapId: data.mapId,
      });

      // Mark as notification sent
      batch.update(docSnap.ref, { notificationSent: true });
    });

    await batch.commit();

    // TODO: Send push notification or email per user
    // This is where you'd integrate Firebase Cloud Messaging (FCM)
    // or a transactional email service (SendGrid, Resend, etc.)
    for (const [userId, reviews] of Object.entries(userReviews)) {
      console.log(
        `User ${userId} has ${reviews.length} review(s) due:`,
        reviews.map((r) => r.mapTitle).join(", ")
      );

      // Example: write a notification document (frontend can listen in realtime)
      await db.collection("users").doc(userId).collection("notifications").add({
        type: "spaced_repetition_reminder",
        message: `Tienes ${reviews.length} mapa(s) para repasar hoy.`,
        reviews,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        read: false,
      });
    }

    console.log(`Processed ${pendingReviews.size} reviews for ${Object.keys(userReviews).length} users.`);
  }
);

// ─── TRIGGER: When a map's spacedRepetition data changes, update the queue ───
export const onMapReviewed = onDocumentUpdated(
  "mindMaps/{mapId}",
  async (event) => {
    const before = event.data?.before?.data();
    const after  = event.data?.after?.data();

    if (!before || !after) return;

    // Only act if nextReviewAt actually changed
    const beforeNext = before.spacedRepetition?.nextReviewAt?.toMillis?.() ?? 0;
    const afterNext  = after.spacedRepetition?.nextReviewAt?.toMillis?.() ?? 0;

    if (beforeNext === afterNext) return;

    const mapId  = event.params.mapId;
    const userId = after.userId;

    console.log(`Map ${mapId} reviewed. Next review: ${after.spacedRepetition.nextReviewAt.toDate()}`);

    // The new queue entry is already created by the frontend service (recordReview),
    // so here we just log analytics or trigger additional actions.
    // Example: update user streak
    const userRef = db.collection("users").doc(userId);
    await db.runTransaction(async (t) => {
      const userDoc = await t.get(userRef);
      if (!userDoc.exists) return;
      const stats = userDoc.data()?.stats ?? {};
      t.update(userRef, {
        "stats.totalReviewsCompleted": (stats.totalReviewsCompleted ?? 0) + 1,
      });
    });
  }
);
