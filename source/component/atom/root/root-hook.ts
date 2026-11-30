//

import Color from "colorjs.io";
import {useContext} from "react";
import {
  ColorDefinitions,
  ColorLevel,
  LeveledColorScheme,
  SingleColorScheme,
  StyleDefinitions,
  getLeveledColor,
  getSingleColor
} from "/source/module";
import {Device, ResponsiveValue, resolveResponsiveValue} from "/source/module/responsive";
import {rootOtherContext} from "./root-other-context";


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