//

import Color from "colorjs.io";
import {Dispatch, useCallback, useContext} from "react";
import {IntlShape} from "react-intl";
import {
  ColorDefinitions,
  ColorLevel,
  LeveledColorScheme,
  SingleColorScheme,
  StyleDefinitions,
  getLeveledColor,
  getSingleColor
} from "/source/module";
import {Locale, MessageInventory} from "/source/module/message";
import {Device, ResponsiveValue, resolveResponsiveValue} from "/source/module/responsive";
import {rootLocaleContext} from "./root-locale-context";
import {applyTheme, getTheme, rootOtherContext} from "./root-other-context";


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

export function useTheme(): string {
  const theme = getTheme();
  return theme;
}

export function useChangeTheme(): Dispatch<string> {
  const changeTheme = useCallback(function (theme: string): void {
    applyTheme(theme);
  }, []);
  return changeTheme;
}

export function useResponsiveDevice(): Device {
  const {device} = useContext(rootOtherContext);
  return device;
};

export function useResponsiveValue<T extends {}>(value: T | ResponsiveValue<T>): T {
  const device = useResponsiveDevice();
  const resolvedValue = resolveResponsiveValue(value, device);
  return resolvedValue;
};

export function useColorDefinitions(): ColorDefinitions {
  const {colorDefinitions} = useContext(rootOtherContext);
  return colorDefinitions;
}

export function useLeveledColor(scheme: LeveledColorScheme, level: ColorLevel, alpha?: number): Color {
  const {colorDefinitions} = useContext(rootOtherContext);
  const color = getLeveledColor(colorDefinitions, scheme, level, alpha);
  return color;
}

export function useSingleColor(scheme: SingleColorScheme, alpha?: number): Color {
  const {colorDefinitions} = useContext(rootOtherContext);
  const color = getSingleColor(colorDefinitions, scheme, alpha);
  return color;
}

export function useStyleDefinitions(): StyleDefinitions {
  const {styleDefinitions} = useContext(rootOtherContext);
  return styleDefinitions;
}