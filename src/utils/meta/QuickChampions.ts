import { ChampionDataForm } from "../../types/ChampionData";
import { ChampionsForm } from "../../types/List";
import { isHiddenPreviewUnit } from "./IsBoardOnlyUnit";

// 라칸 and its plausible form names: "라칸 (변신)", "라칸2", "라칸 (2)", "라칸 2 (변신)"
const RAKAN_PATTERN = /^라칸(?:\s*(?:\d+|[(（][^)）]+[)）]))*$/;

export function isRakanName(name?: string) {
  return !!name && RAKAN_PATTERN.test(name.trim());
}

// Only the quick selector groups Lux and Rakan forms; original API data stays unchanged.
export function getQuickChampionName(name: string) {
  if (isRakanName(name)) return "라칸";
  return /^럭스(?:\s*[(（][^)）]+[)）])?$/.test(name.trim()) ? "럭스" : name;
}

// Akali portraits with the exact same name are kept apart by portrait URL.
export function getQuickChampionKey(champion: ChampionDataForm) {
  const name = getQuickChampionName(champion.name);
  return name === "아칼리" && champion.name.trim() === name
    ? `${name}|${champion.img.img_src}`
    : name;
}

export function getQuickChampions(champions: ChampionDataForm[]) {
  const grouped = new Map<string, ChampionDataForm>();
  champions
    .filter(champion => !isHiddenPreviewUnit(champion.name))
    .forEach(champion => {
      const name = getQuickChampionName(champion.name);
      const key = getQuickChampionKey(champion);
      if (!grouped.has(key) || champion.name.trim() === name) {
        grouped.set(key, { ...champion, name });
      }
    });
  return Array.from(grouped.values());
}

// Deck previews: hide board-only units and instruments, show 라칸 only once.
// Source records and names are kept as they are.
export function getPreviewChampions(champions: ChampionsForm[]) {
  let hasRakan = false;
  return (champions || []).filter(data => {
    const name = data?.champion?.name;
    if (isHiddenPreviewUnit(name)) return false;
    if (isRakanName(name)) {
      if (hasRakan) return false;
      hasRakan = true;
    }
    return true;
  });
}
