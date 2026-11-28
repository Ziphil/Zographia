//

import {ResponsiveValue} from "/source/module/responsive";


export type StyleDefinitions = {
  fontSize: string | ResponsiveValue<string>,
  fontFamily: FontFamilyStyleDefinition,
  pageHorizontalPadding: string | ResponsiveValue<string>
};
export type PartialStyleDefinitions = Partial<StyleDefinitions>;

export type FontFamilyStyleDefinition = {
  main: string,
  monospace: string
};