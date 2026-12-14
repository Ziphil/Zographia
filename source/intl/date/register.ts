//

import dayjs from "dayjs";
import defaultDayjsLocaleData from "dayjs/locale/en";
import "./library";


export type DateFormatData = {
  weekday: {
    long: Array<string>,
    short: Array<string> | null,
    minimal: Array<string> | null
  },
  month: {
    long: Array<string>,
    short: Array<string> | null
  }
};

export function registerDateFormat(locale: string, data: DateFormatData): void {
  dayjs.locale({
    ...defaultDayjsLocaleData,
    name: locale,
    weekdays: data.weekday.long,
    weekdaysShort: data.weekday.short ?? undefined,
    weekdaysMin: data.weekday.minimal ?? undefined,
    months: data.month.long,
    monthsShort: data.month.short ?? undefined
  });
}
