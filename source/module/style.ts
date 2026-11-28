//

import {ResponsiveValue} from "/source/module/responsive";


export type StyleDefinitions = {
  unit: string | ResponsiveValue<string>,
  fontFamily: FontFamilyStyleDefinition,
  fontFeatureSettings: FontFeatureSettingsStyleDefinition,
  space: SpaceStyleDefinition
};
export type PartialStyleDefinitions = Partial<StyleDefinitions>;

export type FontFamilyStyleDefinition = {
  main: string,
  monospace: string
};
export type FontFeatureSettingsStyleDefinition = {
  main: string,
  monospace: string
};
export type SpaceStyleDefinition = {
  pageHorizontal: string | ResponsiveValue<string>
};