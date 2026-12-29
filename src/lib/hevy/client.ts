import { getServerEnv } from "@/lib/env";
import { decryptToken, encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import {
  hevyBodyMeasurementsPageSchema,
  hevyExerciseTemplatesPageSchema,
  hevyTokenResponseSchema,
  hevyUserInfoSchema,
  hevyWorkoutEventsPageSchema,
  hevyWorkoutSchema,
  hevyWorkoutsPageSchema,
  type HevyTokenResponse,
} from "./types";
import { z } from "zod";

const HEVY_OAUTH_BASE = "https://hevy.com";
const HEVY_API_BASE = "https://api.hevyapp.com";
const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000;

export class HevyApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "HevyApiError";
  }
}

export function buildHevyAuthorizeUrl(state: string): string {
  const env = getServerEnv();
  const url = new URL(`${HEVY_OAUTH_BASE}/oauth/authorize`);
  url.searchParams.set("client_id", env.HEVY_CLIENT_ID);
  url.searchParams.set("redirect_uri", env.HEVY_REDIRECT_URI);
  url.searchParams.set("state", state);
  return url.toString();
}

export async function exchangeHevyCode(code: string): Promise<HevyTokenResponse> {
  const env = getServerEnv();
  const res = await fetch(`${HEVY_OAUTH_BASE}/api/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      client_id: env.HEVY_CLIENT_ID,
      client_secret: env.HEVY_CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new HevyApiError(res.status, `Hevy token exchange failed (${res.status}): ${text}`);
  }

  return hevyTokenResponseSchema.parse(await res.json());
}

export async function refreshHevyToken(refreshToken: string): Promise<HevyTokenResponse> {
  const env = getServerEnv();
  const res = await fetch(`${HEVY_OAUTH_BASE}/api/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: env.HEVY_CLIENT_ID,
      client_secret: env.HEVY_CLIENT_SECRET,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new HevyApiError(res.status, `Hevy token refresh failed (${res.status}): ${text}`);
  }

  return hevyTokenResponseSchema.parse(await res.json());
}

/**
 * Returns a valid Bearer access token for a user, transparently rotating the
 * single-use refresh token atomically under a per-user PostgreSQL advisory lock
 * if the current access token is near expiry.
 */
export async function getValidAccessToken(userId: string): Promise<string> {
  const env = getServerEnv();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      encryptedAccessToken: true,
      tokenExpiresAt: true,
    },
  });

  if (user.tokenExpiresAt.getTime() - Date.now() > TOKEN_REFRESH_BUFFER_MS) {
    return decryptToken(user.encryptedAccessToken, env.ENCRYPTION_KEY);
  }

  return prisma.$transaction(
    async (tx) => {
      const lockKey = `hevy-token:${userId}`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

      const fresh = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          encryptedAccessToken: true,
          encryptedRefreshToken: true,
          tokenExpiresAt: true,
        },
      });

      // Another concurrent request may have already rotated the token while we waited
      if (fresh.tokenExpiresAt.getTime() - Date.now() > TOKEN_REFRESH_BUFFER_MS) {
        return decryptToken(fresh.encryptedAccessToken, env.ENCRYPTION_KEY);
      }

      const currentRefresh = decryptToken(fresh.encryptedRefreshToken, env.ENCRYPTION_KEY);
      const refreshed = await refreshHevyToken(currentRefresh);

      const newExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000);
      await tx.user.update({
        where: { id: userId },
        data: {
          encryptedAccessToken: encryptToken(refreshed.access_token, env.ENCRYPTION_KEY),
          encryptedRefreshToken: encryptToken(refreshed.refresh_token, env.ENCRYPTION_KEY),
          tokenExpiresAt: newExpiresAt,
        },
      });

      return refreshed.access_token;
    },
    { maxWait: 10_000, timeout: 15_000 }
  );
}

async function hevyGet<T>(accessToken: string, path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch(`${HEVY_API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (res.status === 429) {
    throw new HevyApiError(429, "Hevy API rate limit reached (1000 req / 5 min)");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new HevyApiError(res.status, `Hevy GET ${path} failed (${res.status}): ${text}`);
  }

  const json = await res.json();
  return schema.parse(json);
}

export async function fetchHevyUserInfo(accessToken: string) {
  const parsed = await hevyGet(accessToken, "/v1/user/info", hevyUserInfoSchema);
  return parsed.data;
}

export async function fetchHevyWorkoutCount(accessToken: string): Promise<number> {
  const parsed = await hevyGet(
    accessToken,
    "/v1/workouts/count",
    z.object({ workout_count: z.number() })
  );
  return parsed.workout_count;
}

export async function fetchHevyWorkoutsPage(accessToken: string, page = 1, pageSize = 10) {
  return hevyGet(
    accessToken,
    `/v1/workouts?page=${page}&pageSize=${pageSize}`,
    hevyWorkoutsPageSchema
  );
}

export async function fetchHevyWorkoutById(accessToken: string, workoutId: string) {
  return hevyGet(accessToken, `/v1/workouts/${encodeURIComponent(workoutId)}`, hevyWorkoutSchema);
}

export async function fetchHevyWorkoutEventsPage(
  accessToken: string,
  sinceIso: string,
  page = 1,
  pageSize = 10
) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    since: sinceIso,
  });
  return hevyGet(accessToken, `/v1/workouts/events?${params.toString()}`, hevyWorkoutEventsPageSchema);
}

export async function fetchHevyExerciseTemplatesPage(accessToken: string, page = 1, pageSize = 100) {
  return hevyGet(
    accessToken,
    `/v1/exercise_templates?page=${page}&pageSize=${pageSize}`,
    hevyExerciseTemplatesPageSchema
  );
}

export async function fetchHevyBodyMeasurementsPage(accessToken: string, page = 1, pageSize = 10) {
  return hevyGet(
    accessToken,
    `/v1/body_measurements?page=${page}&pageSize=${pageSize}`,
    hevyBodyMeasurementsPageSchema
  );
}
