import { NextRequest, NextResponse } from "next/server";
import { calculateNextReview } from "@/lib/sm2";

/**
 * POST /api/review
 * Records a review result and returns the next review date.
 * Body: { mapId: string, userId: string, quality: 0-5,
 *         currentCard: { repetitionCount, easeFactor, intervalDays } }
 */
export async function POST(req: NextRequest) {
  try {
    const { mapId, userId, quality, currentCard } = await req.json();

    if (quality < 0 || quality > 5) {
      return NextResponse.json({ error: "Quality must be 0-5" }, { status: 400 });
    }

    const result = calculateNextReview(currentCard, quality);

    return NextResponse.json({
      success: true,
      nextReviewAt:     result.nextReviewAt.toISOString(),
      intervalDays:     result.intervalDays,
      easeFactor:       result.easeFactor,
      repetitionCount:  result.repetitionCount,
      message: quality >= 3
        ? `¡Excelente! Próximo repaso en ${result.intervalDays} días.`
        : `Necesitas más práctica. Repaso mañana.`,
    });
  } catch (err) {
    console.error("/api/review error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
