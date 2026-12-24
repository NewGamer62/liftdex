import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { loadPublicProfileByUsername } from "@/lib/profile/load-profile";
import type { Tier } from "@/lib/achievements/types";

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

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username } = await context.params;
  const profile = await loadPublicProfileByUsername(username);

  if (!profile) {
    return new Response("Profile not found or private", { status: 404 });
  }

  const { evaluation } = profile;
  const xpPct = Math.min(
    100,
    Math.round((evaluation.currentLevelXp / Math.max(1, evaluation.nextLevelXp)) * 100)
  );

  const featured = evaluation.achievements
    .filter((a) => a.tier !== "NONE")
    .sort((a, b) => {
      const rankDiff = TIER_RANK[b.tier] - TIER_RANK[a.tier];
      if (rankDiff !== 0) return rankDiff;
      return (a.rarityPercent ?? 100) - (b.rarityPercent ?? 100);
    })
    .slice(0, 3);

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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                backgroundColor: "#1780EA",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontSize: "18px",
                fontWeight: 700,
              }}
            >
              L
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <span style={{ fontSize: "24px", fontWeight: 600, color: "#F3F4F6" }}>LiftDex</span>
              <span style={{ fontSize: "16px", color: "#6B7280" }}>for Hevy</span>
            </div>
          </div>

          <div
            style={{
              fontSize: "18px",
              color: "#9CA3AF",
              backgroundColor: "#171A21",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "8px",
              padding: "8px 16px",
              display: "flex",
            }}
          >
            @{profile.username}
          </div>
        </div>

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
                {evaluation.xp.toLocaleString()} XP total
              </span>
            </div>
          </div>

          {/* 4 Medal Counters */}
          <div style={{ display: "flex", gap: "14px" }}>
            {(["PLATINUM", "GOLD", "SILVER", "BRONZE"] as const).map((tier) => {
              const palette = TIER_COLORS[tier];
              return (
                <div
                  key={tier}
                  style={{
                    width: "112px",
                    padding: "18px 12px",
                    borderRadius: "12px",
                    backgroundColor: "#171A21",
                    border: `1px solid ${palette.border}`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span style={{ fontSize: "34px", fontWeight: 600, color: palette.text, lineHeight: 1 }}>
                    {evaluation.tierCounts[tier]}
                  </span>
                  <span style={{ fontSize: "13px", color: "#9CA3AF" }}>
                    {tier.charAt(0) + tier.slice(1).toLowerCase()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Row: Top 3 Featured Trophies */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ fontSize: "15px", color: "#6B7280" }}>Top unlocked trophies</span>
          <div style={{ display: "flex", gap: "16px" }}>
            {featured.length > 0 ? (
              featured.map((ach) => {
                const palette = TIER_COLORS[ach.tier as Exclude<Tier, "NONE">];
                return (
                  <div
                    key={ach.id}
                    style={{
                      flex: 1,
                      padding: "16px 20px",
                      borderRadius: "12px",
                      backgroundColor: "#171A21",
                      border: "1px solid rgba(255,255,255,0.08)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "10px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "19px", fontWeight: 600, color: "#F3F4F6" }}>
                        {ach.title}
                      </span>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          color: palette.text,
                          backgroundColor: palette.bg,
                          border: `1px solid ${palette.border}`,
                          borderRadius: "6px",
                          padding: "3px 8px",
                        }}
                      >
                        {ach.tier.charAt(0) + ach.tier.slice(1).toLowerCase()}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", color: "#9CA3AF" }}>
                      <span>
                        {ach.currentValue.toLocaleString()} {ach.unit}
                      </span>
                      <span>
                        {ach.rarityPercent !== undefined ? `${ach.rarityPercent}% of lifters` : `+${ach.xpEarned} XP`}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div
                style={{
                  flex: 1,
                  padding: "18px 20px",
                  borderRadius: "12px",
                  backgroundColor: "#171A21",
                  border: "1px solid rgba(255,255,255,0.08)",
                  fontSize: "16px",
                  color: "#9CA3AF",
                  display: "flex",
                }}
              >
                Sync workouts on LiftDex to start unlocking Bronze-to-Platinum trophies.
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
