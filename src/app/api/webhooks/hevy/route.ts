import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerEnv } from "@/lib/env";
import { verifyHevyWebhookSignature } from "@/lib/crypto";
import {
  deleteSingleWorkoutFromWebhook,
  syncSingleWorkoutFromWebhook,
} from "@/lib/hevy/sync";

const MAX_WEBHOOK_BODY_BYTES = 65_536; // 64 KB

const webhookPayloadSchema = z.object({
  type: z.string(),
  workoutId: z.string().min(1),
  userId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_WEBHOOK_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_WEBHOOK_BODY_BYTES) {
    return NextResponse.json({ error: "Payload too large" }, { status: 413 });
  }

  const env = getServerEnv();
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

  if (parsed.type === "workout.created" || parsed.type === "workout.updated") {
    try {
      await syncSingleWorkoutFromWebhook(parsed.userId, parsed.workoutId);
    } catch (err) {
      console.error("[Webhook sync error]", err);
      return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
  } else if (parsed.type === "workout.deleted") {
    try {
      await deleteSingleWorkoutFromWebhook(parsed.userId, parsed.workoutId);
    } catch (err) {
      console.error("[Webhook delete error]", err);
      return NextResponse.json({ error: "Sync failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
