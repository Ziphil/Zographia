//

import {ResponsiveValue} from "/source/module/responsive";


export type StyleDefinitions = {
  fontSize: string | ResponsiveValue<string>,
  fontFamily: FontFamilyStyleDefinition,
  space: SpaceStyleDefinition
};
export type PartialStyleDefinitions = Partial<StyleDefinitions>;

export type FontFamilyStyleDefinition = {
  main: string,
  monospace: string
};
export type SpaceStyleDefinition = {
  pageHorizontal: string | ResponsiveValue<string>
};