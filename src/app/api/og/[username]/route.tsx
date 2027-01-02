import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getSessionUserId } from "@/lib/auth/session";
import { BRANCH_META } from "@/lib/achievements/catalog";
import type { BranchId, EvaluatedAchievement, Tier } from "@/lib/achievements/types";
import { parseCardFormat } from "@/lib/profile/card-format";
import { loadProfileForCard } from "@/lib/profile/load-profile";

const BRANCH_ORDER: BranchId[] = ["strength", "volume", "consistency", "mastery", "chaos"];

const OG_RATE_LIMIT_WINDOW_MS = 60_000;
const OG_RATE_LIMIT_MAX_REQUESTS = 30;
const ogRateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkOgRateLimit(ip: string, now = Date.now()): { allowed: boolean; retryAfterSec: number } {
  if (ogRateLimitStore.size > 2000) {
    for (const [key, entry] of ogRateLimitStore.entries()) {
      if (entry.resetAt <= now) ogRateLimitStore.delete(key);
    }
  }
  const existing = ogRateLimitStore.get(ip);
  if (!existing || existing.resetAt <= now) {
    ogRateLimitStore.set(ip, { count: 1, resetAt: now + OG_RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= OG_RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count++;
  return { allowed: true, retryAfterSec: 0 };
}

const TIER_RANK: Record<Tier, number> = {
  PLATINUM: 4,
  GOLD: 3,
  SILVER: 2,
  BRONZE: 1,
  NONE: 0,
};

const TIER_COLORS: Record<Exclude<Tier, "NONE">, { bg: string; border: string; text: string }> = {
  PLATINUM: { bg: "#0A2239", border: "#38BDF8", text: "#7DE2FF" },
  GOLD: { bg: "#2B210B", border: "#EAB308", text: "#FDE047" },
  SILVER: { bg: "#1E242E", border: "#94A3B8", text: "#E2E8F0" },
  BRONZE: { bg: "#29180D", border: "#C87A42", text: "#FDBA74" },
};

function sanitizeFilenameSegment(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "athlete";
}

function tierLabel(tier: Tier): string {
  return tier.charAt(0) + tier.slice(1).toLowerCase();
}

function buildBranchBars(branchXp: Record<BranchId, number>) {
  const maxXp = Math.max(1, ...BRANCH_ORDER.map((b) => branchXp[b] ?? 0));
  return BRANCH_ORDER.map((branch) => {
    const xp = branchXp[branch] ?? 0;
    const pct = xp === 0 ? 0 : Math.max(4, Math.min(100, Math.round((xp / maxXp) * 100)));
    return {
      branch,
      label: BRANCH_META[branch].label,
      accent: BRANCH_META[branch].accent,
      xp,
      pct,
    };
  });
}

function renderHeader(username: string, compact = false) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: compact ? "12px" : "14px" }}>
        <svg
          width={compact ? 38 : 46}
          height={compact ? 38 : 46}
          viewBox="0 0 32 32"
          fill="none"
        >
          <path
            d="M14.5 2.4a3 3 0 0 1 3 0l9.3 5.4a3 3 0 0 1 1.5 2.6v11.2a3 3 0 0 1-1.5 2.6l-9.3 5.4a3 3 0 0 1-3 0l-9.3-5.4a3 3 0 0 1-1.5-2.6V10.4a3 3 0 0 1 1.5-2.6l9.3-5.4Z"
            fill="#1370D2"
          />
          <path
            d="M5.5 16h6.3M20.2 16h6.3"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="16" cy="16" r="4.2" stroke="#FFFFFF" strokeWidth="2.4" />
          <circle cx="16" cy="16" r="1.4" fill="#FFFFFF" />
        </svg>
        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <span style={{ fontSize: compact ? "24px" : "30px", fontWeight: 600, color: "#F3F4F6" }}>
            LiftDex
          </span>
          <span style={{ fontSize: compact ? "16px" : "20px", color: "#6B7280" }}>for Hevy</span>
        </div>
      </div>

      <div
        style={{
          fontSize: compact ? "18px" : "22px",
          color: "#9CA3AF",
          backgroundColor: "#171A21",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "10px",
          padding: compact ? "8px 16px" : "10px 20px",
          display: "flex",
        }}
      >
        @{username}
      </div>
    </div>
  );
}

function renderMedalCounters(
  tierCounts: { PLATINUM: number; GOLD: number; SILVER: number; BRONZE: number },
  size: "sm" | "md" | "lg"
) {
  const cardPadding = size === "sm" ? "18px 12px" : size === "md" ? "20px 14px" : "26px 18px";
  const numberSize = size === "sm" ? "34px" : size === "md" ? "40px" : "50px";
  const labelSize = size === "sm" ? "13px" : size === "md" ? "16px" : "20px";

  return (
    <div style={{ display: "flex", gap: size === "sm" ? "14px" : "16px", width: size === "sm" ? "auto" : "100%" }}>
      {(["PLATINUM", "GOLD", "SILVER", "BRONZE"] as const).map((tier) => {
        const palette = TIER_COLORS[tier];
        return (
          <div
            key={tier}
            style={{
              ...(size === "sm" ? { width: "112px" } : { flex: 1 }),
              padding: cardPadding,
              borderRadius: "14px",
              backgroundColor: "#171A21",
              border: `1px solid ${palette.border}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span style={{ fontSize: numberSize, fontWeight: 600, color: palette.text, lineHeight: 1 }}>
              {tierCounts[tier]}
            </span>
            <span style={{ fontSize: labelSize, color: "#9CA3AF" }}>{tierLabel(tier)}</span>
          </div>
        );
      })}
    </div>
  );
}

function renderFeaturedTrophies(
  featured: EvaluatedAchievement[],
  direction: "row" | "column",
  titleSize: number,
  metaSize: number,
  pad: string
) {
  if (featured.length === 0) {
    return (
      <div
        style={{
          width: "100%",
          padding: pad,
          borderRadius: "12px",
          backgroundColor: "#171A21",
          border: "1px solid rgba(255,255,255,0.08)",
          fontSize: `${metaSize + 2}px`,
          color: "#9CA3AF",
          display: "flex",
        }}
      >
        Sync workouts on LiftDex to start unlocking Bronze-to-Platinum trophies.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: direction, gap: direction === "row" ? "16px" : "14px", width: "100%" }}>
      {featured.map((ach) => {
        const palette = TIER_COLORS[ach.tier as Exclude<Tier, "NONE">];
        return (
          <div
            key={ach.id}
            style={{
              ...(direction === "row" ? { flex: 1 } : { width: "100%" }),
              padding: pad,
              borderRadius: "14px",
              backgroundColor: "#171A21",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: `${titleSize}px`, fontWeight: 600, color: "#F3F4F6" }}>
                {ach.title}
              </span>
              <span
                style={{
                  fontSize: `${Math.max(13, metaSize - 2)}px`,
                  fontWeight: 600,
                  color: palette.text,
                  backgroundColor: palette.bg,
                  border: `1px solid ${palette.border}`,
                  borderRadius: "8px",
                  padding: "4px 10px",
                  display: "flex",
                }}
              >
                {tierLabel(ach.tier)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: `${metaSize}px`,
                color: "#9CA3AF",
              }}
            >
              <span>
                {ach.currentValue.toLocaleString("en-US")} {ach.unit}
              </span>
              <span>
                {ach.rarityPercent !== undefined
                  ? `${ach.rarityPercent}% of lifters`
                  : `+${ach.xpEarned.toLocaleString("en-US")} XP`}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const rate = checkOgRateLimit(getClientIp(request));
  if (!rate.allowed) {
    return new Response("Too many requests", {
      status: 429,
      headers: { "Retry-After": String(rate.retryAfterSec) },
    });
  }

  const { username } = await context.params;
  let sessionUserId: string | null = null;
  try {
    sessionUserId = await getSessionUserId();
  } catch {
    sessionUserId = null;
  }

  const profile = await loadProfileForCard(username, sessionUserId);
  if (!profile) {
    return new Response("Profile not found or private", { status: 404 });
  }

  const { format, width, height } = parseCardFormat(request.nextUrl.searchParams.get("format"));
  const download = request.nextUrl.searchParams.get("download") === "1";

  const headers = new Headers();
  if (download) {
    const safeName = sanitizeFilenameSegment(profile.username);
    headers.set("Content-Disposition", `attachment; filename="liftdex-${safeName}-${format}.png"`);
  }
  if (!profile.isPublic) {
    headers.set("Cache-Control", "private, no-store");
  } else {
    headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=600");
  }

  const { evaluation } = profile;
  const xpPct = Math.min(
    100,
    Math.round((evaluation.currentLevelXp / Math.max(1, evaluation.nextLevelXp)) * 100)
  );
  const branchBars = buildBranchBars(evaluation.branchXp);

  const featured = evaluation.achievements
    .filter((a) => a.tier !== "NONE")
    .sort((a, b) => {
      const rankDiff = TIER_RANK[b.tier] - TIER_RANK[a.tier];
      if (rankDiff !== 0) return rankDiff;
      return (a.rarityPercent ?? 100) - (b.rarityPercent ?? 100);
    })
    .slice(0, 3);

  if (format === "story") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1080px",
            height: "1920px",
            backgroundColor: "#0F1115",
            color: "#F3F4F6",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "140px 64px 160px 64px",
            fontFamily: "sans-serif",
          }}
        >
          {/* Top Brand + Handle */}
          {renderHeader(profile.username, false)}

          {/* Hero Identity */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <span style={{ fontSize: "20px", color: "#60B4FF", fontWeight: 600 }}>
              TROPHY &amp; MASTERY DEX
            </span>
            <span style={{ fontSize: "68px", fontWeight: 600, color: "#F3F4F6", lineHeight: 1.05 }}>
              {profile.displayName}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 600,
                  color: "#60B4FF",
                  backgroundColor: "rgba(23,128,234,0.16)",
                  border: "1px solid rgba(23,128,234,0.35)",
                  borderRadius: "10px",
                  padding: "10px 20px",
                  display: "flex",
                }}
              >
                Level {evaluation.level} · {evaluation.rpgClass}
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "20px", marginTop: "8px" }}>
              <span style={{ fontSize: "24px", color: "#E5E7EB", fontWeight: 600 }}>
                {evaluation.unlockedCount}/{evaluation.totalCount} trophies
              </span>
              <span style={{ fontSize: "24px", color: "#6B7280" }}>·</span>
              <span style={{ fontSize: "24px", color: "#9CA3AF" }}>
                {profile.workoutCount} workouts synced
              </span>
            </div>

            {/* XP Progress Bar */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
              <div
                style={{
                  width: "100%",
                  height: "14px",
                  borderRadius: "999px",
                  backgroundColor: "#1F242E",
                  overflow: "hidden",
                  display: "flex",
                }}
              >
                <div
                  style={{
                    width: `${xpPct}%`,
                    height: "100%",
                    backgroundColor: "#1780EA",
                    borderRadius: "999px",
                  }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "20px", color: "#9CA3AF" }}>
                <span>{evaluation.xp.toLocaleString("en-US")} XP total</span>
                <span>
                  {evaluation.currentLevelXp.toLocaleString("en-US")} /{" "}
                  {evaluation.nextLevelXp.toLocaleString("en-US")} to Lv. {evaluation.level + 1}
                </span>
              </div>
            </div>
          </div>

          {/* 4 Medal Counters */}
          {renderMedalCounters(evaluation.tierCounts, "lg")}

          {/* 5 Mastery Branch XP Bars */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              padding: "32px",
              borderRadius: "18px",
              backgroundColor: "#171A21",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <span style={{ fontSize: "22px", fontWeight: 600, color: "#E5E7EB" }}>
              Mastery branch XP
            </span>
            {branchBars.map((b) => (
              <div key={b.branch} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "20px" }}>
                  <span style={{ color: "#D1D5DB" }}>{b.label}</span>
                  <span style={{ color: "#9CA3AF" }}>{b.xp.toLocaleString("en-US")} XP</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    borderRadius: "999px",
                    backgroundColor: "#252B36",
                    overflow: "hidden",
                    display: "flex",
                  }}
                >
                  <div
                    style={{
                      width: `${b.pct}%`,
                      height: "100%",
                      backgroundColor: b.accent,
                      borderRadius: "999px",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Top 3 Rarest Unlocked Trophies */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <span style={{ fontSize: "22px", color: "#9CA3AF", fontWeight: 600 }}>
              Top unlocked trophies
            </span>
            {renderFeaturedTrophies(featured, "column", 28, 20, "24px 28px")}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "24px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              fontSize: "20px",
              color: "#6B7280",
            }}
          >
            <span style={{ color: "#E5E7EB", fontWeight: 600 }}>liftdex.vercel.app</span>
            <span>Independent Hevy companion</span>
          </div>
        </div>
      ),
      { width, height, headers }
    );
  }

  if (format === "square") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1080px",
            height: "1080px",
            backgroundColor: "#0F1115",
            color: "#F3F4F6",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "56px 56px 48px 56px",
            fontFamily: "sans-serif",
          }}
        >
          {/* Header */}
          {renderHeader(profile.username, false)}

          {/* Identity + Medals */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "20px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", flex: 1 }}>
                <span style={{ fontSize: "48px", fontWeight: 600, color: "#F3F4F6", lineHeight: 1.08 }}>
                  {profile.displayName}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <span
                    style={{
                      fontSize: "20px",
                      fontWeight: 600,
                      color: "#60B4FF",
                      backgroundColor: "rgba(23,128,234,0.16)",
                      border: "1px solid rgba(23,128,234,0.35)",
                      borderRadius: "8px",
                      padding: "6px 14px",
                      display: "flex",
                    }}
                  >
                    Level {evaluation.level} · {evaluation.rpgClass}
                  </span>
                  <span style={{ fontSize: "18px", color: "#9CA3AF" }}>
                    {profile.workoutCount} workouts · {evaluation.unlockedCount}/{evaluation.totalCount} trophies
                  </span>
                </div>
              </div>
              <span style={{ fontSize: "20px", color: "#9CA3AF", fontWeight: 600 }}>
                {evaluation.xp.toLocaleString("en-US")} XP
              </span>
            </div>

            <div
              style={{
                width: "100%",
                height: "10px",
                borderRadius: "999px",
                backgroundColor: "#1F242E",
                overflow: "hidden",
                display: "flex",
              }}
            >
              <div
                style={{
                  width: `${xpPct}%`,
                  height: "100%",
                  backgroundColor: "#1780EA",
                  borderRadius: "999px",
                }}
              />
            </div>

            {renderMedalCounters(evaluation.tierCounts, "md")}
          </div>

          {/* 5 Mastery Branches */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              padding: "22px 26px",
              borderRadius: "14px",
              backgroundColor: "#171A21",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {branchBars.map((b) => (
              <div key={b.branch} style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <span style={{ width: "250px", fontSize: "17px", color: "#D1D5DB" }}>{b.label}</span>
                <div
                  style={{
                    flex: 1,
                    height: "8px",
                    borderRadius: "999px",
                    backgroundColor: "#252B36",
                    overflow: "hidden",
                    display: "flex",
                  }}
                >
                  <div
                    style={{
                      width: `${b.pct}%`,
                      height: "100%",
                      backgroundColor: b.accent,
                      borderRadius: "999px",
                    }}
                  />
                </div>
                <span style={{ width: "92px", textAlign: "right", fontSize: "16px", color: "#9CA3AF" }}>
                  {b.xp.toLocaleString("en-US")} XP
                </span>
              </div>
            ))}
          </div>

          {/* Top 3 Featured Trophies */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <span style={{ fontSize: "16px", color: "#6B7280" }}>Top unlocked trophies</span>
            {renderFeaturedTrophies(featured, "row", 18, 15, "18px 18px")}
          </div>

          {/* Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "16px",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              fontSize: "16px",
              color: "#6B7280",
            }}
          >
            <span style={{ color: "#E5E7EB", fontWeight: 600 }}>liftdex.vercel.app</span>
            <span>Independent Hevy companion</span>
          </div>
        </div>
      ),
      { width, height, headers }
    );
  }

  // Default: Landscape OG (1200x630)
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          backgroundColor: "#0F1115",
          color: "#F3F4F6",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "48px 56px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row: Brand & Handle */}
        {renderHeader(profile.username, true)}

        {/* Middle Row: Identity + Medals */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "40px" }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <span style={{ fontSize: "48px", fontWeight: 600, color: "#F3F4F6", lineHeight: 1.1 }}>
                {profile.displayName}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "14px" }}>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 600,
                  color: "#60B4FF",
                  backgroundColor: "rgba(23,128,234,0.16)",
                  border: "1px solid rgba(23,128,234,0.35)",
                  borderRadius: "8px",
                  padding: "6px 14px",
                  display: "flex",
                }}
              >
                Level {evaluation.level} · {evaluation.rpgClass}
              </span>
              <span style={{ fontSize: "18px", color: "#9CA3AF" }}>
                {profile.workoutCount} workouts · {evaluation.unlockedCount}/{evaluation.totalCount} trophies
              </span>
            </div>

            {/* XP Bar */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginTop: "22px" }}>
              <div
                style={{
                  width: "420px",
                  height: "10px",
                  borderRadius: "999px",
                  backgroundColor: "#1F242E",
                  overflow: "hidden",
                  display: "flex",
                }}
              >
                <div
                  style={{
                    width: `${xpPct}%`,
                    height: "100%",
                    backgroundColor: "#1780EA",
                    borderRadius: "999px",
                  }}
                />
              </div>
              <span style={{ fontSize: "16px", color: "#9CA3AF" }}>
                {evaluation.xp.toLocaleString("en-US")} XP total
              </span>
            </div>
          </div>

          {/* 4 Medal Counters */}
          {renderMedalCounters(evaluation.tierCounts, "sm")}
        </div>

        {/* Bottom Row: Top 3 Featured Trophies */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ fontSize: "15px", color: "#6B7280" }}>Top unlocked trophies</span>
          {renderFeaturedTrophies(featured, "row", 19, 15, "16px 20px")}
        </div>
      </div>
    ),
    { width, height, headers }
  );
}
