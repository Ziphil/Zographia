//

import {DeepPartial} from "ts-essentials";
import {ResponsiveValue} from "/source/module/responsive";


export type StyleDefinitions = {
  unit: string | ResponsiveValue<string>,
  space: SpaceStyleDefinition,
  fontFamily: FontFamilyStyleDefinition,
  fontFeatureSettings: FontFeatureSettingsStyleDefinition,
  backgroundImage: BackgroundImageStyleDefinition
};
export type PartialStyleDefinitions = DeepPartial<StyleDefinitions>;

export type SpaceStyleDefinition = {
  pageHorizontal: string | ResponsiveValue<string>
};
export type FontFamilyStyleDefinition = {
  main: string,
  monospace: string
};
export type FontFeatureSettingsStyleDefinition = {
  main: string,
  monospace: string
};
export type BackgroundImageStyleDefinition = {
  noise: boolean
};