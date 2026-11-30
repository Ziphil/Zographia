//

import {ReactElement, ReactNode, useEffect, useMemo} from "react";
import {AlertGlobalProvider} from "/source/component/compound/alert/alert-global-context";
import {ToastGlobalProvider} from "/source/component/compound/toast/toast-global-context";
import {create} from "/source/component/create";
import {Locale, MessageInventory} from "/source/hook/locale";
import {ColorDefinitions, Device, StyleDefinitions} from "/source/module";
import {RootLocaleContextProvider, useInitializeLocale, useRootLocaleContextValue} from "./root-locale-context";
import {RootOtherContextProvider, useInitializeTheme} from "./root-other-context";


export const InnerRoot = create(
  null, "InnerRoot",
  function ({
    messageInventory,
    device,
    colorDefinitions,
    styleDefinitions,
    initialLocale,
    initialTheme,
    children
  }: {
    messageInventory: MessageInventory,
    device: Device,
    colorDefinitions: ColorDefinitions,
    styleDefinitions: StyleDefinitions,
    initialLocale: Locale,
    initialTheme: string,
    children: ReactNode
  }): ReactElement {

    const localeContextValue = useRootLocaleContextValue(initialLocale, messageInventory);
    useInitializeLocale(initialLocale);
    useInitializeTheme(initialTheme);

    useEffect(() => {
      document.documentElement.setAttribute("data-device", device);
    }, [device]);

    return (
      <RootOtherContextProvider value={useMemo(() => ({device, colorDefinitions, styleDefinitions}), [device, colorDefinitions, styleDefinitions])}>
        {(localeContextValue !== null) && (
          <RootLocaleContextProvider value={localeContextValue}>
            <ToastGlobalProvider>
              <AlertGlobalProvider>
                {children}
              </AlertGlobalProvider>
            </ToastGlobalProvider>
          </RootLocaleContextProvider>
        )}
      </RootOtherContextProvider>
    );

  }
);
