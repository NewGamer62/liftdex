export type CardFormat = "og" | "square" | "story";

export interface CardDimensions {
  format: CardFormat;
  width: number;
  height: number;
}

export function parseCardFormat(raw: string | null | undefined): CardDimensions {
  if (raw === "story") {
    return { format: "story", width: 1080, height: 1920 };
  }
  if (raw === "square") {
    return { format: "square", width: 1080, height: 1080 };
  }
  return { format: "og", width: 1200, height: 630 };
}
