//

import {findRegisteredLocale} from "/source/util/locale";
import type {PluralCategory, PluralRuleData, PluralRuleType} from "./register";


type NativePluralRulesOptions = Intl.PluralRulesOptions;
type NativeResolvedPluralRulesOptions = Intl.ResolvedPluralRulesOptions;
type NativeSelectRange = (start: number, end: number) => PluralCategory;

type PluralRuleGlobalState = [
  typeof Intl.PluralRules,
  Map<string, PluralRuleData>
];

const GLOBAL_STATE_KEY = Symbol.for("zographia.intl.pluralRule.v1");

const globalState = getGlobalState();
const NativePluralRules = globalState[0];
export const pluralRuleDatas = globalState[1];

/** `Intl.PluralRules` を重ねてラップしないように、差し替える前のネイティブの `Intl.PluralRules` と登録データは `globalThis` に 1 度だけ保存して共有します。
 * HMR などでこのモジュールが再実行されたり、ライブラリが複数読み込まれたりしても、問題ないようにする目的です。 */
function getGlobalState(): PluralRuleGlobalState {
  const globalObject = globalThis as unknown as Record<symbol, PluralRuleGlobalState | undefined>;
  const existingState = globalObject[GLOBAL_STATE_KEY];
  if (existingState !== undefined) {
    return existingState;
  } else {
    const state = [Intl.PluralRules, new Map()] as PluralRuleGlobalState;
    globalObject[GLOBAL_STATE_KEY] = state;
    return state;
  }
}


class RegisteredPluralRules extends NativePluralRules {

  readonly #locale: string | undefined;
  readonly #type: PluralRuleType;
  readonly #data: PluralRuleData | undefined;

  public constructor(locales?: string | Array<string>, options?: NativePluralRulesOptions) {
    const locale = findRegisteredLocale(locales, pluralRuleDatas, NativePluralRules);
    const data = (locale !== undefined) ? pluralRuleDatas.get(locale) : undefined;
    super((data !== undefined) ? "en" : locales, options);
    this.#locale = locale;
    this.#type = options?.type ?? "cardinal";
    this.#data = data;
  }

  public override select(number: number): PluralCategory {
    if (this.#data !== undefined) {
      return this.#data.select(Number(number), this.#type === "ordinal");
    } else {
      return super.select(number);
    }
  }

  /** 登録したロケールでは、範囲に対する複数形の規則までは持っていないので、終わりの値に対する複数形を返します。 */
  public selectRange(start: number, end: number): PluralCategory {
    if (this.#data !== undefined) {
      return this.#data.select(Number(end), this.#type === "ordinal");
    } else {
      const nativeSelectRange = (NativePluralRules.prototype as {selectRange?: NativeSelectRange}).selectRange;
      return (nativeSelectRange !== undefined) ? nativeSelectRange.call(this, start, end) : super.select(end);
    }
  }

  public override resolvedOptions(): NativeResolvedPluralRulesOptions {
    const nativeOptions = super.resolvedOptions();
    if (this.#locale !== undefined && this.#data !== undefined) {
      return {...nativeOptions, locale: this.#locale, pluralCategories: this.#data.categories[this.#type]};
    } else {
      return nativeOptions;
    }
  }

  public static override supportedLocalesOf(locales: string | Array<string>, options?: NativePluralRulesOptions): Array<string> {
    const requestedLocales = (typeof locales === "string") ? [locales] : locales;
    const supportedLocales = requestedLocales.filter((locale) => findRegisteredLocale(locale, pluralRuleDatas, NativePluralRules) !== undefined || NativePluralRules.supportedLocalesOf(locale, options).length > 0);
    return supportedLocales;
  }

}


export function validatePluralRuleData(locale: string, data: PluralRuleData): void {
  const types = ["cardinal", "ordinal"] as const;
  if (types.some((type) => !data.categories[type].includes("other"))) {
    throw new RangeError(`Plural categories for locale "${locale}" must include "other"`);
  }
}

(Intl as any).PluralRules = RegisteredPluralRules;
