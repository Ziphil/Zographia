//

import Color from "colorjs.io";
import {toKebabCase} from "/source/module/case";
import {ColorDefinitions} from "/source/module/color";
import {Device, resolveResponsiveValue} from "/source/module/responsive";
import {StyleDefinitions} from "/source/module/style";


export function getColorDefinitionsVarCss(definitions: ColorDefinitions): string {
  const varCss = [];
  for (const [scheme, definition] of Object.entries(definitions)) {
    if (definition instanceof Color) {
      const color = definition;
      const colorString = color.to("srgb").toString({format: "hex", collapse: false});
      varCss.push(`--zog-color-${toKebabCase(scheme)}: ${colorString};`);
    } else {
      for (const [level, color] of Object.entries(definition)) {
        const colorString = color.to("srgb").toString({format: "hex", collapse: false});
        varCss.push(`--zog-color-${toKebabCase(scheme)}-${level}: ${colorString};`);
      }
    }
  }
  const css = `:root {\n${varCss.join("\n")}\n}`;
  return css;
};

export function getStyleDefinitionsVarCss(definitions: StyleDefinitions, device: Device): string {
  const varCss = [];
  varCss.push(`--zog-unit: ${resolveResponsiveValue(definitions.unit, device)};`);
  varCss.push(`--zog-font-family-main: ${definitions.fontFamily.main};`);
  varCss.push(`--zog-font-family-monospace: ${definitions.fontFamily.monospace};`);
  varCss.push(`--zog-font-feature-settings-main: ${definitions.fontFeatureSettings.main};`);
  varCss.push(`--zog-font-feature-settings-monospace: ${definitions.fontFeatureSettings.monospace};`);
  varCss.push(`--zog-space-page-horizontal: ${resolveResponsiveValue(definitions.space.pageHorizontal, device)};`);
  const css = `:root {\n${varCss.join("\n")}\n}`;
  return css;
}