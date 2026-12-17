//

import {pluralRuleDatas, validatePluralRuleData} from "./library";


export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";
export type PluralRuleType = "cardinal" | "ordinal";

export type PluralRuleData = {
  categories: Record<PluralRuleType, Array<PluralCategory>>,
  select: (number: number, ordinal: boolean) => PluralCategory
};

/** 標準で対応していないロケールの複数形の規則を登録します。
 * 登録したロケールでは、`Intl.PluralRules` (これを利用するメッセージ内の `{count, plural, ...}` を含む) がこの規則に従うようになります。
 * 登録していないロケールは、ブラウザのネイティブの実装がそのまま使われます。 */
export function registerPluralRule(locale: string, data: PluralRuleData): void {
  validatePluralRuleData(locale, data);
  pluralRuleDatas.set(locale, data);
}
