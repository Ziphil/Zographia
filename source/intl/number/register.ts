//


export type NumberFormatData = {
  radix?: number,
  numerals?: Array<string>,
  symbols?: NumberSymbolData,
  grouping?: NumberGroupingData | null,
  defaultMaximumFractionLength?: number,
  formatToParts?: (value: number | bigint, options: NativeNumberFormatOptions) => Array<NativeNumberFormatPart>
};

export type NumberSymbolData = {
  decimal?: string,
  group?: string,
  minus?: string,
  plus?: string,
  infinity?: string,
  nan?: string
};

export type NumberGroupingData = {
  primaryLength: number,
  secondaryLength?: number,
  minimumLength?: number
};

type ResolvedNumberFormatData = {
  radix: bigint,
  numerals: Array<string>,
  symbols: Required<NumberSymbolData>,
  grouping: Required<NumberGroupingData> | null,
  minimumIntegerLength: number,
  minimumFractionLength: number,
  maximumFractionLength: number,
  signDisplay: NumberSignDisplay
};

type NumberSignDisplay = "auto" | "never" | "always" | "exceptZero" | "negative";
type NativeNumberFormatPart = Intl.NumberFormatPart;
type NativeNumberFormatOptions = Intl.NumberFormatOptions;
type NativeResolvedNumberFormatOptions = Intl.ResolvedNumberFormatOptions;

const DEFAULT_NUMERALS = "0123456789".split("");
const DEFAULT_SYMBOLS = {decimal: ".", group: ",", minus: "-", plus: "+", infinity: "∞", nan: "NaN"} as Required<NumberSymbolData>;
const DEFAULT_GROUPING = {primaryLength: 3} as NumberGroupingData;
const DEFAULT_MAXIMUM_FRACTION_LENGTH = 3;
const UNSUPPORTED_OPTION_NAMES = ["currency", "unit", "minimumSignificantDigits", "maximumSignificantDigits"] as const;

/** 標準で対応していないロケールの数値のフォーマット方法を登録します。
 * 登録したロケールでは、`Intl.NumberFormat` (と、それを利用する `intl.formatNumber` やメッセージ内の `{count, number}`) がこの設定に従ってフォーマットするようになります。
 * 現状、`style` が `"decimal"` で `notation` が `"standard"` の場合にのみ対応しています。 */
export function registerNumberFormat(locale: string, data: NumberFormatData): void {
  validateNumberFormatData(locale, data);
  numberFormatDatas.set(locale, data);
}

type NumberFormatGlobalState = [
  typeof Intl.NumberFormat,
  numberFormatDatas: Map<string, NumberFormatData>
];

const GLOBAL_STATE_KEY = Symbol.for("zographia.intl.numberFormat");

const globalState = getGlobalState();
const numberFormatDatas = globalState[1];
const NativeNumberFormat = globalState[0];

/** `Intl.NumberFormat` を重ねてラップしないように、差し替える前のネイティブの `Intl.NumberFormat` と登録データは `globalThis` に 1 度だけ保存して共有します。
 * HMR などでこのモジュールが再実行されたり、ライブラリが複数読み込まれたりしても、問題ないようにする目的です。 */
function getGlobalState(): NumberFormatGlobalState {
  const globalObject = globalThis as unknown as Record<symbol, NumberFormatGlobalState | undefined>;
  const existingState = globalObject[GLOBAL_STATE_KEY];
  if (existingState !== undefined) {
    return existingState;
  } else {
    const state = [Intl.NumberFormat, new Map()] as NumberFormatGlobalState;
    globalObject[GLOBAL_STATE_KEY] = state;
    return state;
  }
}


class RegisteredNumberFormat extends NativeNumberFormat {

  readonly #locale: string | undefined;
  readonly #options: NativeNumberFormatOptions;
  readonly #data: NumberFormatData | undefined;
  readonly #resolvedData: ResolvedNumberFormatData | undefined;

  public constructor(locales?: string | Array<string>, options?: NativeNumberFormatOptions) {
    const locale = findRegisteredLocale(locales);
    const data = (locale !== undefined) ? numberFormatDatas.get(locale) : undefined;
    super((data !== undefined) ? "en" : locales, options);
    this.#locale = locale;
    this.#options = {...options};
    this.#data = data;
    this.#resolvedData = (locale !== undefined && data !== undefined && data.formatToParts === undefined) ? resolveNumberFormatData(locale, data, this.#options) : undefined;
    this.format = this.format.bind(this);
  }

  public override format(value: number | bigint): string {
    if (this.#data !== undefined) {
      return this.formatToParts(value).map((part) => part.value).join("");
    } else {
      return super.format(value);
    }
  }

  public override formatToParts(value: number | bigint): Array<NativeNumberFormatPart> {
    if (this.#data !== undefined) {
      if (this.#data.formatToParts !== undefined) {
        return this.#data.formatToParts(value, this.#options);
      } else {
        return formatToPartsByData(value, this.#resolvedData!);
      }
    } else {
      return super.formatToParts(value);
    }
  }

  public override resolvedOptions(): NativeResolvedNumberFormatOptions {
    const nativeOptions = super.resolvedOptions();
    if (this.#locale !== undefined && this.#resolvedData !== undefined) {
      return {
        ...nativeOptions,
        locale: this.#locale,
        minimumIntegerDigits: this.#resolvedData.minimumIntegerLength,
        minimumFractionDigits: this.#resolvedData.minimumFractionLength,
        maximumFractionDigits: this.#resolvedData.maximumFractionLength
      };
    } else if (this.#locale !== undefined) {
      return {...nativeOptions, locale: this.#locale};
    } else {
      return nativeOptions;
    }
  }

  public static override supportedLocalesOf(locales: string | Array<string>, options?: NativeNumberFormatOptions): Array<string> {
    const requestedLocales = (typeof locales === "string") ? [locales] : locales;
    const supportedLocales = requestedLocales.filter((locale) => findRegisteredLocale(locale) !== undefined || NativeNumberFormat.supportedLocalesOf(locale, options).length > 0);
    return supportedLocales;
  }

}


function validateNumberFormatData(locale: string, data: NumberFormatData): void {
  const radix = data.radix ?? 10;
  if (!Number.isInteger(radix) || radix < 2) {
    throw new RangeError(`Invalid radix for locale "${locale}": ${radix}`);
  }
  if (data.numerals !== undefined ? data.numerals.length !== radix : radix !== 10) {
    throw new RangeError(`Number of numerals for locale "${locale}" must be equal to the radix ${radix}`);
  }
  if (data.grouping !== undefined && data.grouping !== null) {
    const lengths = [data.grouping.primaryLength, data.grouping.secondaryLength ?? 1, data.grouping.minimumLength ?? 1];
    if (lengths.some((length) => !Number.isInteger(length) || length < 1)) {
      throw new RangeError(`Invalid grouping for locale "${locale}"`);
    }
  }
}

function findRegisteredLocale(locales: string | Array<string> | undefined): string | undefined {
  const requestedLocales = (locales === undefined) ? [] : (typeof locales === "string") ? [locales] : locales;
  const matches = requestedLocales.map((requestedLocale) => ({
    registeredLocale: getCandidateLocales(requestedLocale).find((candidateLocale) => numberFormatDatas.has(candidateLocale)),
    nativeSupported: NativeNumberFormat.supportedLocalesOf(requestedLocale).length > 0
  }));
  const firstMatch = matches.find((match) => match.registeredLocale !== undefined || match.nativeSupported);
  return firstMatch?.registeredLocale;
}

/** `"isv-Latn-XX"` に対して `["isv-Latn-XX", "isv-Latn", "isv"]` のように、サブタグを末尾から順に削ったロケールの一覧を返します。 */
function getCandidateLocales(locale: string): Array<string> {
  const subtags = locale.split("-");
  const candidateLocales = subtags.map((subtag, index) => subtags.slice(0, subtags.length - index).join("-"));
  return candidateLocales;
}

function resolveNumberFormatData(locale: string, data: NumberFormatData, options: NativeNumberFormatOptions): ResolvedNumberFormatData {
  const style = options.style ?? "decimal";
  const notation = options.notation ?? "standard";
  const unsupportedOptionName = UNSUPPORTED_OPTION_NAMES.find((name) => options[name] !== undefined);
  if (style === "decimal" && notation === "standard" && unsupportedOptionName === undefined) {
    const minimumFractionLength = options.minimumFractionDigits ?? 0;
    const maximumFractionLength = options.maximumFractionDigits ?? Math.max(minimumFractionLength, data.defaultMaximumFractionLength ?? DEFAULT_MAXIMUM_FRACTION_LENGTH);
    const grouping = resolveGrouping(data.grouping, options.useGrouping as boolean | string | undefined);
    return {
      radix: BigInt(data.radix ?? 10),
      numerals: data.numerals ?? DEFAULT_NUMERALS,
      symbols: {...DEFAULT_SYMBOLS, ...data.symbols},
      grouping,
      minimumIntegerLength: options.minimumIntegerDigits ?? 1,
      minimumFractionLength,
      maximumFractionLength,
      signDisplay: (options.signDisplay ?? "auto") as NumberSignDisplay
    };
  } else {
    const description = (style !== "decimal") ? `style "${style}"` : (notation !== "standard") ? `notation "${notation}"` : `option "${unsupportedOptionName}"`;
    throw new RangeError(`Unsupported ${description} for registered locale "${locale}"`);
  }
}

function resolveGrouping(grouping: NumberGroupingData | null | undefined, useGrouping: boolean | string | undefined): Required<NumberGroupingData> | null {
  const baseGrouping = (grouping === undefined) ? DEFAULT_GROUPING : grouping;
  if (baseGrouping !== null && useGrouping !== false) {
    const minimumLength = (useGrouping === "always") ? 1 : (useGrouping === "min2") ? Math.max(2, baseGrouping.minimumLength ?? 1) : (baseGrouping.minimumLength ?? 1);
    return {
      primaryLength: baseGrouping.primaryLength,
      secondaryLength: baseGrouping.secondaryLength ?? baseGrouping.primaryLength,
      minimumLength
    };
  } else {
    return null;
  }
}

function formatToPartsByData(value: number | bigint, data: ResolvedNumberFormatData): Array<NativeNumberFormatPart> {
  const isNegative = (typeof value === "bigint") ? value < 0n : (value < 0 || Object.is(value, -0));
  if (typeof value === "number" && Number.isNaN(value)) {
    return [{type: "nan", value: data.symbols.nan}];
  } else if (typeof value === "number" && !Number.isFinite(value)) {
    return [...getSignParts(isNegative, false, data), {type: "infinity", value: data.symbols.infinity}];
  } else {
    const {integerDigits, fractionDigits} = convertToDigits(value, data);
    const isZero = integerDigits.every((digit) => digit === 0) && fractionDigits.every((digit) => digit === 0);
    const parts = [
      ...getSignParts(isNegative, isZero, data),
      ...getIntegerParts(integerDigits, data),
      ...((fractionDigits.length > 0) ? [
        {type: "decimal", value: data.symbols.decimal},
        {type: "fraction", value: fractionDigits.map((digit) => data.numerals[digit]).join("")}
      ] satisfies Array<NativeNumberFormatPart> : [])
    ];
    return parts;
  }
}

function getSignParts(isNegative: boolean, isZero: boolean, data: ResolvedNumberFormatData): Array<NativeNumberFormatPart> {
  const signDisplay = data.signDisplay;
  const showsMinus = isNegative && (signDisplay === "auto" || signDisplay === "always" || (!isZero && (signDisplay === "exceptZero" || signDisplay === "negative")));
  const showsPlus = !isNegative && (signDisplay === "always" || (!isZero && signDisplay === "exceptZero"));
  if (showsMinus) {
    return [{type: "minusSign", value: data.symbols.minus}];
  } else if (showsPlus) {
    return [{type: "plusSign", value: data.symbols.plus}];
  } else {
    return [];
  }
}

function getIntegerParts(integerDigits: Array<number>, data: ResolvedNumberFormatData): Array<NativeNumberFormatPart> {
  const numerals = integerDigits.map((digit) => data.numerals[digit]);
  const grouping = data.grouping;
  if (grouping !== null && numerals.length >= grouping.primaryLength + grouping.minimumLength) {
    const groups = [numerals.slice(-grouping.primaryLength)];
    let restNumerals = numerals.slice(0, -grouping.primaryLength);
    while (restNumerals.length > 0) {
      groups.unshift(restNumerals.slice(-grouping.secondaryLength));
      restNumerals = restNumerals.slice(0, -grouping.secondaryLength);
    }
    const parts = groups.flatMap((group, index) => [
      ...((index > 0) ? [{type: "group", value: data.symbols.group}] satisfies Array<NativeNumberFormatPart> : []),
      {type: "integer", value: group.join("")} satisfies NativeNumberFormatPart
    ]);
    return parts;
  } else {
    return [{type: "integer", value: numerals.join("")}];
  }
}

/** 数値を基数 `data.radix` で各桁の数字の列に変換します。
 * 浮動小数点数の誤差の影響を受けないよう、数値の最短の 10 進表記を BigInt の有理数として扱って計算します。
 * 丸めは四捨五入 (0 から遠い方に丸める) で行います。 */
function convertToDigits(value: number | bigint, data: ResolvedNumberFormatData): {integerDigits: Array<number>, fractionDigits: Array<number>} {
  const {mantissa, exponent} = decomposeDecimal(value);
  const scale = data.radix ** BigInt(data.maximumFractionLength);
  const scaled = (exponent >= 0) ? mantissa * 10n ** BigInt(exponent) * scale : divideAndRound(mantissa * scale, 10n ** BigInt(-exponent));
  const integerDigits = padDigits(convertBigintToDigits(scaled / scale, data.radix), data.minimumIntegerLength);
  const rawFractionDigits = padDigits(convertBigintToDigits(scaled % scale, data.radix), data.maximumFractionLength);
  const fractionDigits = trimTrailingZeros(rawFractionDigits, data.minimumFractionLength);
  return {integerDigits, fractionDigits};
}

/** 数値の絶対値を `mantissa` × 10^`exponent` の形に分解します。 */
function decomposeDecimal(value: number | bigint): {mantissa: bigint, exponent: number} {
  if (typeof value === "bigint") {
    return {mantissa: (value < 0n) ? -value : value, exponent: 0};
  } else {
    const [mantissaString, exponentString] = Math.abs(value).toExponential().split("e");
    const [integerString, fractionString = ""] = mantissaString.split(".");
    return {mantissa: BigInt(integerString + fractionString), exponent: +exponentString - fractionString.length};
  }
}

function divideAndRound(dividend: bigint, divisor: bigint): bigint {
  const quotient = dividend / divisor;
  const remainder = dividend % divisor;
  return (remainder * 2n >= divisor) ? quotient + 1n : quotient;
}

function convertBigintToDigits(value: bigint, radix: bigint): Array<number> {
  const digits = [] as Array<number>;
  let restValue = value;
  while (restValue > 0n) {
    digits.unshift(Number(restValue % radix));
    restValue /= radix;
  }
  return digits;
}

function padDigits(digits: Array<number>, length: number): Array<number> {
  const paddedDigits = [...Array(Math.max(length - digits.length, 0)).fill(0), ...digits];
  return paddedDigits;
}

function trimTrailingZeros(digits: Array<number>, minimumLength: number): Array<number> {
  let length = digits.length;
  while (length > minimumLength && digits[length - 1] === 0) {
    length -= 1;
  }
  return digits.slice(0, length);
}

Intl.NumberFormat = new Proxy(RegisteredNumberFormat, {
  apply: (target, thisArgument, argumentArray) => new target(...argumentArray)
}) as unknown as typeof Intl.NumberFormat;
