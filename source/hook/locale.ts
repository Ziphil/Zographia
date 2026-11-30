//

import {Dispatch, useContext} from "react";
import {IntlShape} from "react-intl";
import {AsyncOrSync} from "ts-essentials";
import {rootLocaleContext} from "/source/component/atom/root/root-locale-context";


export type Locale = string;
export type Messages = Record<string, string>;
export type MessageInventory = Record<Locale, Messages | (() => AsyncOrSync<Messages>)>;

export function useLocale(): Locale {
  const {locale} = useContext(rootLocaleContext);
  return locale;
}

export function useChangeLocale(): Dispatch<Locale> {
  const {changeLocale} = useContext(rootLocaleContext);
  return changeLocale;
}

export function useMessageInventory(): MessageInventory {
  const {messageInventory} = useContext(rootLocaleContext);
  return messageInventory;
}

export function useIntl(): IntlShape {
  const {intl} = useContext(rootLocaleContext);
  return intl;
}
