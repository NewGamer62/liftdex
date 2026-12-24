import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import { verifyHevyWebhookSignature } from "@/lib/crypto";
import { syncSingleWorkoutFromWebhook } from "@/lib/hevy/sync";

const webhookPayloadSchema = z.object({
  type: z.string(),
  workoutId: z.string(),
  userId: z.string(),
});

export async function POST(request: NextRequest) {
  const env = getServerEnv();
  const rawBody = await request.text();
  const signature = request.headers.get("hevy-signature");

  if (!verifyHevyWebhookSignature(rawBody, signature, env.HEVY_CLIENT_SECRET)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let parsed: z.infer<typeof webhookPayloadSchema>;
  try {
    parsed = webhookPayloadSchema.parse(JSON.parse(rawBody));
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.type === "workout.created") {
    try {
      await syncSingleWorkoutFromWebhook(parsed.userId, parsed.workoutId);
    } catch (err) {
      console.error("[Webhook sync error]", err);
      // Still return 200 if user doesn't exist or transient issue? Better 500 so Hevy retries up to 3x.
      return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
