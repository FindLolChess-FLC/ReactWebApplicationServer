import getEffectivePrice from "./EffectivePrice";

export function isGradientColor(color: string) {
  return color.startsWith("linear-gradient");
}

export default function ChampionColor(rawPrice: number, name?: string) {
  // 시즌13:사이온, 시즌14:T-43X,R-080T,공허생물, 시즌15:휘감는뿌리,거대메크로봇
  if (name === "휘감는뿌리" || name === "거대메크로봇") {
    return "#0d0d0d";
  }
  const price = getEffectivePrice(rawPrice, name);
  // 7코인: 진주빛 광택 - 밝은 하늘색 위주, 분홍/연보라/연노랑은 얇은 하이라이트
  if (price === 7) {
    return "linear-gradient(135deg, #4cc3f5 0%, #4cc3f5 22%, #ffc4e6 28%, #4cc3f5 34%, #7fd6fb 46%, #c9b6f5 52%, #8fa4f0 55%, #5ccbf8 60%, #5ccbf8 72%, #fff6b8 78%, #5ccbf8 84%, #4cc3f5 100%)";
  }
  // 1코인
  if (price === 1) {
    return "#CBB099";
  }
  // 2코인
  if (price === 2) {
    return "#26CE69";
  }
  // 3코인
  if (price === 3) {
    return "#2D97FF";
  }
  // 4코인
  if (price === 4) {
    return "#C13CEE";
  }
  // 5코인
  if (price === 5) {
    return "#FAD542";
  }
  // 6코인
  if (price === 6) {
    return "#FFBAEE";
  }
  return "#CBB099";
}
