//

import {numberFormatDatas, validateNumberFormatData} from "./library";


export type NumberFormatData = PositionalNumberFormatData | CustomNumberFormatFunction;

export type PositionalNumberFormatData = {
  radix: number,
  numerals: Array<string>,
  symbols: NumberSymbolData,
  grouping: NumberGroupingData | null,
  defaultMaximumFractionLength: number
};
export type NumberSymbolData = {
  decimal: string,
  group: string,
  minus: string,
  plus: string,
  infinity: string,
  nan: string
};
export type NumberGroupingData = {
  primaryLength: number,
  secondaryLength: number,
  minimumLength: number
};

type NativeNumberFormatPart = Intl.NumberFormatPart;
type NativeNumberFormatOptions = Intl.NumberFormatOptions;
export type CustomNumberFormatFunction = (value: number | bigint, options: NativeNumberFormatOptions) => Array<NativeNumberFormatPart>;

/** 標準で対応していないロケールの数値のフォーマット方法を登録します。
 * 登録したロケールでは、`Intl.NumberFormat` (これを利用する `intl.formatNumber` やメッセージ内の `{count, number}` を含む) がこの設定に従ってフォーマットするようになります。
 * 現状、`style` が `"decimal"` で `notation` が `"standard"` の場合にのみ対応しています。 */
export function registerNumberFormat(locale: string, data: NumberFormatData): void {
  validateNumberFormatData(locale, data);
  numberFormatDatas.set(locale, data);
}