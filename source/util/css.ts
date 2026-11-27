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
      varCss.push(`--glob-color-${toKebabCase(scheme)}: ${colorString};`);
    } else {
      for (const [level, color] of Object.entries(definition)) {
        const colorString = color.to("srgb").toString({format: "hex", collapse: false});
        varCss.push(`--glob-color-${toKebabCase(scheme)}-${level}: ${colorString};`);
      }
    }
  }
  const css = `:root {\n${varCss.join("\n")}\n}`;
  return css;
};

export function getStyleDefinitionsVarCss(definitions: StyleDefinitions, device: Device): string {
  const varCss = [];
  varCss.push(`--glob-font-family-main: ${definitions.fontFamily.main};`);
  varCss.push(`--glob-font-family-monospace: ${definitions.fontFamily.monospace};`);
  varCss.push(`--glob-font-size: ${resolveResponsiveValue(definitions.fontSize, device)};`);
  varCss.push(`--glob-page-horizontal-padding: ${resolveResponsiveValue(definitions.pageHorizontalPadding, device)};`);
  const css = `:root {\n${varCss.join("\n")}\n}`;
  return css;
}