//

import merge from "lodash-es/merge";
import {ReactElement, ReactNode, Suspense, useEffect, useMemo} from "react";
import {Helmet, HelmetProvider} from "react-helmet-async";
import {useMedia} from "react-use";
import {AlertGlobalProvider} from "/source/component/compound/alert/alert-global-context";
import {ToastGlobalProvider} from "/source/component/compound/toast/toast-global-context";
import {create} from "/source/component/create";
import {DEFAULT_COLOR_DEFINITIONS, DEFAULT_STYLE_DEFINITIONS, Device} from "/source/module";
import {PartialColorDefinitions} from "/source/module/color";
import {Locale, MessageInventory} from "/source/module/message";
import {PartialStyleDefinitions} from "/source/module/style";
import {getColorDefinitionsVarCss, getStyleDefinitionsVarCss} from "/source/util/css";
import {RootLocaleContextProvider, useInitializeLocale, useRootLocaleContextValue} from "./root-locale-context";
import {RootOtherContextProvider, useInitializeTheme} from "./root-other-context";


require("./reset.scss");
require("./token.scss");
require("./semantic.scss");
require("simplebar-react/dist/simplebar.min.css");

const EMPTY_MESSAGE_INVENTORY = {};
const EMPTY_COLOR_DEFINITIONS = {};
const EMPTY_STYLE_DEFINITIONS = {};


export const Root = create(
  require("./root.scss"), "Root",
  function ({
    messageInventory = EMPTY_MESSAGE_INVENTORY,
    colorDefinitions = EMPTY_COLOR_DEFINITIONS,
    styleDefinitions = EMPTY_STYLE_DEFINITIONS,
    mobileCondition = "(max-width: 767px)",
    initialLocale = "ja",
    initialTheme = "light",
    children
  }: {
    messageInventory?: MessageInventory,
    colorDefinitions?: PartialColorDefinitions,
    styleDefinitions?: PartialStyleDefinitions,
    mobileCondition?: string,
    initialLocale?: Locale,
    initialTheme?: string,
    children: ReactNode
  }): ReactElement {

    const mobile = useMedia(mobileCondition);
    const device = (mobile) ? "mobile" : "desktop" as Device;
    useEffect(() => {
      document.documentElement.setAttribute("data-device", device);
    }, [device]);

    const fullColorDefinitions = useMemo(() => merge({}, DEFAULT_COLOR_DEFINITIONS, colorDefinitions), [colorDefinitions]);
    const fullStyleDefinitions = useMemo(() => merge({}, DEFAULT_STYLE_DEFINITIONS, styleDefinitions), [styleDefinitions]);
    const colorDefinitionsVarCss = useMemo(() => getColorDefinitionsVarCss(fullColorDefinitions), [fullColorDefinitions]);
    const styleDefinitionsVarCss = useMemo(() => getStyleDefinitionsVarCss(fullStyleDefinitions, device), [fullStyleDefinitions, device]);

    const otherContextValue = useMemo(() => ({device, colorDefinitions: fullColorDefinitions, styleDefinitions: fullStyleDefinitions}), [device, fullColorDefinitions, fullStyleDefinitions]);
    const localeContextValue = useRootLocaleContextValue(initialLocale, messageInventory);
    useInitializeTheme(initialTheme);
    useInitializeLocale(initialLocale);

    return (
      <HelmetProvider>
        <Helmet key="var-css">
          <style>{colorDefinitionsVarCss}</style>
          <style>{styleDefinitionsVarCss}</style>
        </Helmet>
        <Suspense fallback={<div/>}>
          <RootOtherContextProvider value={otherContextValue}>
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
        </Suspense>
      </HelmetProvider>
    );

  }
);
