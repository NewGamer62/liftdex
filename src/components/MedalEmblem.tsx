"use client";

import { useId } from "react";
import type { BranchId, Tier } from "@/lib/achievements/types";

interface MedalEmblemProps {
  tier: Tier;
  branch: BranchId;
  size?: number;
  className?: string;
}

const TIER_PALETTE: Record<
  Exclude<Tier, "NONE">,
  {
    rimStart: string;
    rimMid: string;
    rimEnd: string;
    wellFill: string;
    wellStroke: string;
    glyph: string;
  }
> = {
  BRONZE: {
    rimStart: "#E6A97A",
    rimMid: "#B86B38",
    rimEnd: "#6F3918",
    wellFill: "#2A1B12",
    wellStroke: "#D99562",
    glyph: "#F5C69C",
  },
  SILVER: {
    rimStart: "#E2E8F0",
    rimMid: "#94A3B8",
    rimEnd: "#525D6E",
    wellFill: "#1F242D",
    wellStroke: "#94A3B8",
    glyph: "#CBD5E1",
  },
  GOLD: {
    rimStart: "#FDE68A",
    rimMid: "#D99A1E",
    rimEnd: "#855209",
    wellFill: "#261E0F",
    wellStroke: "#F5C451",
    glyph: "#FCE397",
  },
  PLATINUM: {
    rimStart: "#F0FDFF",
    rimMid: "#38BDF8",
    rimEnd: "#0369A1",
    wellFill: "#0A2239",
    wellStroke: "#38BDF8",
    glyph: "#BAE6FD",
  },
};

function BranchGlyph({ branch, stroke }: { branch: BranchId; stroke: string }) {
  switch (branch) {
    case "strength":
      return (
        <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="15" y1="24" x2="33" y2="24" />
          <rect x="17" y="19" width="2.5" height="10" rx="0.75" />
          <rect x="28.5" y="19" width="2.5" height="10" rx="0.75" />
          <line x1="14" y1="21" x2="14" y2="27" />
          <line x1="34" y1="21" x2="34" y2="27" />
        </g>
      );
    case "volume":
      return (
        <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <rect x="16" y="27" width="16" height="3.5" rx="1" />
          <rect x="18" y="22.25" width="12" height="3.5" rx="1" />
          <rect x="20.5" y="17.5" width="7" height="3.5" rx="1" />
        </g>
      );
    case "consistency":
      return (
        <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M21 27.5l-2.5 2.5a3.5 3.5 0 0 1-5-5l2.5-2.5a3.5 3.5 0 0 1 5 0" />
          <path d="M27 20.5l2.5-2.5a3.5 3.5 0 0 1 5 5L32 25.5a3.5 3.5 0 0 1-5 0" />
          <line x1="21.5" y1="26.5" x2="26.5" y2="21.5" />
        </g>
      );
    case "mastery":
      return (
        <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polygon points="24,15.5 31.5,24 24,32.5 16.5,24" />
          <circle cx="24" cy="24" r="2.25" />
        </g>
      );
    case "chaos":
      return (
        <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polygon points="25.5,15.5 17.5,25 23.5,25 22.5,32.5 30.5,23 24.5,23" />
        </g>
      );
  }
}

export function MedalEmblem({ tier, branch, size = 40, className }: MedalEmblemProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `medal-rim-${uid}`;

  if (tier === "NONE") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        aria-hidden="true"
        className={className}
      >
        <circle
          cx="24"
          cy="24"
          r="19.5"
          fill="var(--bg-raised)"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeDasharray="3.5 3.5"
        />
        <BranchGlyph branch={branch} stroke="var(--text-muted)" />
      </svg>
    );
  }

  const palette = TIER_PALETTE[tier];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="8" y1="5" x2="40" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.rimStart} />
          <stop offset="50%" stopColor={palette.rimMid} />
          <stop offset="100%" stopColor={palette.rimEnd} />
        </linearGradient>
      </defs>

      {tier === "BRONZE" && (
        <>
          <circle cx="24" cy="24" r="20.5" fill={`url(#${gradId})`} />
          <circle
            cx="24"
            cy="24"
            r="16"
            fill={palette.wellFill}
            stroke={palette.wellStroke}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </>
      )}

      {tier === "SILVER" && (
        <>
          <polygon
            points="24,3.5 41.5,13.75 41.5,34.25 24,44.5 6.5,34.25 6.5,13.75"
            fill={`url(#${gradId})`}
          />
          <polygon
            points="24,8 37.5,16 37.5,32 24,40 10.5,32 10.5,16"
            fill={palette.wellFill}
            stroke={palette.wellStroke}
            strokeOpacity="0.4"
            strokeWidth="1"
          />
        </>
      )}

      {tier === "GOLD" && (
        <>
          <polygon
            points="16,4.5 32,4.5 43.5,16 43.5,32 32,43.5 16,43.5 4.5,32 4.5,16"
            fill={`url(#${gradId})`}
          />
          <polygon
            points="17.75,8.75 30.25,8.75 39.25,17.75 39.25,30.25 30.25,39.25 17.75,39.25 8.75,30.25 8.75,17.75"
            fill={palette.wellFill}
            stroke={palette.wellStroke}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        </>
      )}

      {tier === "PLATINUM" && (
        <>
          {/* Distinct icy-cyan faceted shield */}
          <path
            d="M24 3L41.5 9.25V23.5C41.5 33.6 34 41 24 45C14 41 6.5 33.6 6.5 23.5V9.25L24 3Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M24 7.5L37.5 12.25V23.3C37.5 31.3 31.6 37.2 24 40.4C16.4 37.2 10.5 31.3 10.5 23.3V12.25L24 7.5Z"
            fill={palette.wellFill}
            stroke={palette.wellStroke}
            strokeOpacity="0.85"
            strokeWidth="1.25"
          />
          {/* Top specular facet for instant Platinum recognition */}
          <path
            d="M24 7.5L37.5 12.25L24 16.25L10.5 12.25L24 7.5Z"
            fill="#7DD3FC"
            fillOpacity="0.28"
          />
        </>
      )}

      <BranchGlyph branch={branch} stroke={palette.glyph} />
    </svg>
  );
}
