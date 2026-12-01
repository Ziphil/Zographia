//

import {createContext} from "react";
import {useMount} from "react-use";
import {ColorDefinitions, DEFAULT_COLOR_DEFINITIONS, DEFAULT_STYLE_DEFINITIONS, Device, StyleDefinitions} from "/source/module";


export type RootOtherContextValue = {
  device: Device,
  colorDefinitions: ColorDefinitions,
  styleDefinitions: StyleDefinitions
};

export const rootOtherContext = createContext<RootOtherContextValue>({
  device: "desktop",
  colorDefinitions: DEFAULT_COLOR_DEFINITIONS,
  styleDefinitions: DEFAULT_STYLE_DEFINITIONS
});
export const RootOtherContextProvider = rootOtherContext["Provider"];

const THEME_STORAGE_KEY = "zp-theme";

export function getTheme(): string {
  return document.documentElement.dataset.theme ?? "";
}

export function applyTheme(theme: string): void {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function useInitializeTheme(initialTheme: string): void {
  useMount(() => {
    const theme = getInitialTheme(initialTheme);
    applyTheme(theme);
  });
}

function getInitialTheme(initialTheme: string): string {
  const storedTheme = (typeof localStorage !== "undefined") ? localStorage.getItem(THEME_STORAGE_KEY) : null;
  return storedTheme ?? initialTheme;
}
