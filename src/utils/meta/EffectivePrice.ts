import { isRakanName } from "./QuickChampions";

const SEVEN_COST_NAME = /^(?:내셔\s*남작|소나|스미치)$/;

// Some 7-cost units are reported as 6 by the API; real 7 and normal 6 stay as they are.
export default function getEffectivePrice(price: number, name?: string) {
  const trimmed = name?.trim();
  if (
    trimmed &&
    (price === 6 || price === 7) &&
    (SEVEN_COST_NAME.test(trimmed) || isRakanName(trimmed))
  ) {
    return 7;
  }
  return price;
}
