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
  varCss.push(`--zog-background-image-noise: ${definitions.backgroundImage.noise ? `url("${NOISE_IMAGE_DATA}")` : "none"};`);
  const css = `:root {\n${varCss.join("\n")}\n}`;
  return css;
}

const NOISE_IMAGE_DATA = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACgAAAAoCAYAAACM/rhtAAAAAXNSR0IArs4c6QAAAiJJREFUWEetWEESwkAIqwf//2AvznbcHYpJCNt6qpayEEKgvg7/8z6O4yPM4/1xPT7IPtsNG+r7RQ5ETrLptGHOOwmxvN8sQPpAgaJbjyr45WcE6KDlHsxQHr9XiKMzTgSdbLJN5Ni8npzLgSg+lonfLTFCpdUEIUKYGArQKYWDuip3vIeqszpblRhlFGWjE6ST9Az6QoluiV2y7wSPfNMm6WibY8t4OVFDlTmfcRHsdqJCsJK1Cx3cAKFGhXFWoYgSdGiwJgkydhyUOkZ0Nmonm9mn7zsIRlLHDqwWiijoMThIoygzXcRc+8w5hBjl+O42g8Q1H+wmoGjymMwoHimRLpOYCDqkreRB8bAKhPqOJe52chVwZ7xRGVP7INMupP6zo6VkpCgQj6cCrORiifPNXXF2tBFtOnmftHSwKiPSwp0AqaaiJkFIqnIgNOKb2k6DLHplHaycMXQeaQjwQiZncVUqF9UcfPyeefcHkNMkuZsdlG+J8w+Z81ymg05zqGXBSaKiy+m/s824Qt4NTvK3E+CTklLxe52lXjvRbHVRjAF0Eb0820XQyTwnppIq5WlXB9mcVtu0s+38SZdCsMyO/PGEdM9ZImbSl2XE4SAbZR2ZQYg7PL0tMxUnY2BsokgfziSJ3HFL5XAxVwB2u/PSpDJ0JITN7Mg5+qcUQrAjyB1dVMnk0bqWCDWLnXJWHET3nTm/bFSJnQCdEseKsG6mfr5oRPR0YJGgrgAAAABJRU5ErkJggg==";