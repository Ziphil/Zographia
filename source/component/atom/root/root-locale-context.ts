//

import {Dispatch, createContext, useCallback, useEffect, useMemo, useState} from "react";
import {IntlShape, createIntl, createIntlCache} from "react-intl";
import {useMount} from "react-use";
import {builtinMessageInventory} from "/source/message";
import type {Locale, MessageInventory} from "/source/module/message";
import {getMessages} from "/source/module/message";


export type RootLocaleContextValue = {
  locale: Locale,
  changeLocale: Dispatch<Locale>,
  messageInventory: MessageInventory,
  intl: IntlShape
};

export const rootLocaleContext = createContext<RootLocaleContextValue>({
  locale: "ja",
  changeLocale: () => null,
  messageInventory: {},
  intl: createIntl({locale: "ja", messages: {}, onError: () => null})
});
export const RootLocaleContextProvider = rootLocaleContext["Provider"];

const LOCALE_STORAGE_KEY = "zp-locale";

export function useRootLocaleContextValue(initialLocale: Locale, messageInventory: MessageInventory): RootLocaleContextValue | null {
  const [locale, setLocale] = useState(() => getInitialLocale(initialLocale));
  const [intl, setIntl] = useState<IntlShape | null>(null);
  const [intlError, setIntlError] = useState<unknown>(null);
  const changeLocale = useCallback(function (locale: Locale): void {
    applyLocale(locale);
    setLocale(locale);
  }, []);
  useEffect(() => {
    let cancelled = false;
    getIntl(locale, messageInventory).then((nextIntl) => {
      if (!cancelled) {
        setIntl(nextIntl);
      }
    }, (error) => {
      if (!cancelled) {
        setIntlError(error);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [locale, messageInventory]);
  if (intlError !== null) {
    throw intlError;
  }
  const value = useMemo(() => (intl !== null) ? {locale, changeLocale, messageInventory, intl} : null, [locale, changeLocale, messageInventory, intl]);
  return value;
}

export function applyLocale(locale: Locale): void {
  document.documentElement.setAttribute("lang", locale);
  localStorage.setItem(LOCALE_STORAGE_KEY, locale);
}

export function useInitializeLocale(initialLocale: Locale): void {
  useMount(() => {
    const locale = getInitialLocale(initialLocale);
    applyLocale(locale);
  });
}

function getInitialLocale(initialLocale: Locale): Locale {
  const storedLocale = (typeof localStorage !== "undefined") ? localStorage.getItem(LOCALE_STORAGE_KEY) : null;
  return storedLocale ?? initialLocale;
}

async function getIntl(locale: Locale, messageInventory: MessageInventory): Promise<IntlShape> {
  const messagesArray = await Promise.all([
    getMessages(builtinMessageInventory, locale),
    getMessages(messageInventory, locale)
  ]);
  const messages = messagesArray.reduce(Object.assign, {});
  const intl = createIntl({locale, messages, onError: () => null}, createIntlCache());
  return intl;
}