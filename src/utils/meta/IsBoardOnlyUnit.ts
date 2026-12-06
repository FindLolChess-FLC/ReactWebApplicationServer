// These units belong on the detail board, not in champion selection or lists.
export default function isBoardOnlyUnit(name: string) {
  return name === "돌껍질나무" || name === "생명꽃";
}

// Season 19 instruments are hidden everywhere, including the detail board.
const HIDDEN_INSTRUMENTS = [
  "강철드럼",
  "레인스틱",
  "마라카스",
  "봉고",
  "우쿨렐레",
  "팬플루트",
];

export function isHiddenInstrument(name?: string) {
  return !!name && HIDDEN_INSTRUMENTS.includes(name);
}

// Hidden in Fast, deck previews and carousel (the detail board only hides instruments).
export function isHiddenPreviewUnit(name?: string) {
  return !!name && (isBoardOnlyUnit(name) || isHiddenInstrument(name));
}
