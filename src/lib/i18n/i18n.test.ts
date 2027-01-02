import { describe, expect, it } from "vitest";
import { ACHIEVEMENT_CATALOG, BRANCH_META } from "@/lib/achievements/catalog";
import type { BranchId } from "@/lib/achievements/types";
import {
  ACHIEVEMENT_TRANSLATIONS,
  BRANCH_TRANSLATIONS,
  RPG_CLASS_TRANSLATIONS,
  UNIT_TRANSLATIONS,
} from "./catalog";
import { SUPPORTED_LOCALES } from "./types";

describe("i18n catalog coverage", () => {
  const branches = Object.keys(BRANCH_META) as BranchId[];

  it("translates all 5 branches in every supported locale", () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const branch of branches) {
        const entry = BRANCH_TRANSLATIONS[locale][branch];
        expect(entry, `Missing branch ${branch} for ${locale}`).toBeDefined();
        expect(entry.label.trim().length).toBeGreaterThan(0);
        expect(entry.tagline.trim().length).toBeGreaterThan(0);
        expect(entry.rpgClass.trim().length).toBeGreaterThan(0);
        expect(RPG_CLASS_TRANSLATIONS[locale][BRANCH_META[branch].rpgClass]).toBeDefined();
      }
      expect(RPG_CLASS_TRANSLATIONS[locale]["Iron Initiate"]).toBeDefined();
    }
  });

  it("translates all achievements, secret hints, and units in every supported locale", () => {
    for (const locale of SUPPORTED_LOCALES) {
      for (const ach of ACHIEVEMENT_CATALOG) {
        const entry = ACHIEVEMENT_TRANSLATIONS[locale][ach.id];
        expect(entry, `Missing achievement ${ach.id} for ${locale}`).toBeDefined();
        expect(entry.title.trim().length).toBeGreaterThan(0);
        expect(entry.description.trim().length).toBeGreaterThan(0);
        if (ach.secret && ach.secretHint) {
          expect(
            entry.secretHint && entry.secretHint.trim().length > 0,
            `Missing secretHint for ${ach.id} in ${locale}`
          ).toBe(true);
        }
        expect(
          UNIT_TRANSLATIONS[locale][ach.unit],
          `Missing unit "${ach.unit}" for ${locale}`
        ).toBeDefined();
      }
    }
  });
});
