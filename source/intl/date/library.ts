/* eslint-disable quote-props */

import dayjs, {Dayjs} from "dayjs";
import updateLocale from "dayjs/plugin/updateLocale";
import {isNumberFormatRegistered} from "/source/intl/number/library";


type NumericTokenSpec = {
  getValue: (date: Dayjs) => number,
  length: number
};
const NUMERIC_TOKEN_SPECS = {
  "YYYY": {getValue: (date) => date.year(), length: 4},
  "M": {getValue: (date) => date.month() + 1, length: 1},
  "MM": {getValue: (date) => date.month() + 1, length: 2},
  "D": {getValue: (date) => date.date(), length: 1},
  "DD": {getValue: (date) => date.date(), length: 2},
  "d": {getValue: (date) => date.day(), length: 1},
  "H": {getValue: (date) => date.hour(), length: 1},
  "HH": {getValue: (date) => date.hour(), length: 2},
  "h": {getValue: (date) => date.hour() % 12 || 12, length: 1},
  "hh": {getValue: (date) => date.hour() % 12 || 12, length: 2},
  "m": {getValue: (date) => date.minute(), length: 1},
  "mm": {getValue: (date) => date.minute(), length: 2},
  "s": {getValue: (date) => date.second(), length: 1},
  "ss": {getValue: (date) => date.second(), length: 2},
  "SSS": {getValue: (date) => date.millisecond(), length: 3}
} as Record<string, NumericTokenSpec | undefined>;

const DAYJS_TOKEN_REGEXP = /\[([^\]]+)]|YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g;
const ORIGINAL_FORMAT_KEY = Symbol.for("zographia.intl.date.originalFormat.v1");

/** `registerNumberFormat` で数値フォーマットが登録されているロケールでは、日付に含まれる数値もその設定に従ってフォーマットするようにする dayjs プラグインです。
 * フォーマット文字列内の数値のトークンを、数値フォーマットで変換した文字列リテラル (`[...]`) に置き換えてから、元の `format` に渡します。
 * フォーマット文字列が省略された場合は、機械向けの既定のフォーマットになるので変換しません。 */
function applyRegisteredNumberFormatToDate(option: unknown, dayjsClass: typeof Dayjs): void {
  const prototype = dayjsClass.prototype as Dayjs & Record<symbol, Dayjs["format"] | undefined>;
  const originalFormat = prototype[ORIGINAL_FORMAT_KEY] ?? prototype.format;
  prototype[ORIGINAL_FORMAT_KEY] = originalFormat;
  prototype.format = function (this: Dayjs, template?: string): string {
    const locale = this.locale();
    const convertedTemplate = (template !== undefined && isNumberFormatRegistered(locale)) ? convertTemplate(this, template, locale) : template;
    return originalFormat.call(this, convertedTemplate);
  };
}

function convertTemplate(date: Dayjs, template: string, locale: string): string {
  const convertedTemplate = template.replace(DAYJS_TOKEN_REGEXP, (token) => {
    const spec = NUMERIC_TOKEN_SPECS[token];
    if (spec !== undefined) {
      return `[${formatPaddedNumber(spec.getValue(date), spec.length, locale)}]`;
    } else if (token === "YY") {
      return `[${Array.from(formatPaddedNumber(date.year(), 2, locale)).slice(-2).join("")}]`;
    } else {
      return token;
    }
  });
  return convertedTemplate;
}

function formatPaddedNumber(value: number, length: number, locale: string): string {
  const numberFormat = new Intl.NumberFormat(locale, {useGrouping: false, minimumIntegerDigits: length});
  return numberFormat.format(value);
}

dayjs.extend(updateLocale);
dayjs.extend(applyRegisteredNumberFormatToDate);
