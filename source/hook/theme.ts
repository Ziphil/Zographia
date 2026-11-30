//

import {useCallback} from "react";
import {applyTheme, getTheme} from "/source/component/atom/root/root-other-context";


export function useTheme(): string {
  const theme = getTheme();
  return theme;
}

export function useChangeTheme(): (theme: string) => void {
  const changeTheme = useCallback(function (theme: string): void {
    applyTheme(theme);
  }, []);
  return changeTheme;
}
