// @ts-nocheck

import type {StorybookConfig} from "@storybook/react-webpack5";
import pathUtil from "path";
import {readCsf} from "storybook/internal/csf-tools";
import type {Indexer} from "storybook/internal/types";


const config = {
  stories: [
    "../source/story/document/main/*.@(mdx)",
    "../source/story/atom/*.@(js|jsx|ts|tsx|mdx)",
    "../source/story/compound/*.@(js|jsx|ts|tsx|mdx)",
    "../source/story/test/*.@(js|jsx|ts|tsx|mdx)",
    "../source/story/document/**/*.@(mdx)",
  ],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-links",
  ],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },
  docs: {
    defaultName: "ドキュメント"
  },
  typescript: {
    reactDocgen: "react-docgen-typescript"
  },
  webpackFinal: async (config, options) => {
    const modifiedConfig = {
      ...config,
      module: {
        ...config.module,
        rules: [
          ...config.module?.rules,
          {
            test: /\.tsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "ts-loader",
              options: {transpileOnly: true}
            }
          },
          {
            test: /\.scss$/,
            exclude: /node_modules/,
            use: [
              {
                loader: "style-loader"
              },
              {
                loader: "css-loader",
                options: {modules: {localIdentName: "[name]_[local]_[hash:base64:5]", namedExport: false, exportLocalsConvention: "as-is"}, url: false}
              },
              {
                loader: "./loader/convert-unit.ts"
              },
              {
                loader: "sass-loader"
              }
            ]
          },
          {
            test: /\.yml$/,
            use: [
              {
                loader: "json-loader"
              },
              {
                loader: "yaml-flat-loader"
              }
            ]
          }
        ]
      },
      resolve: {
        ...config.resolve,
        alias: {
          ...config.resolve?.alias,
          "/source": pathUtil.join(process.cwd(), "source"),
        }
      }
    };
    return modifiedConfig;
  },
  "experimental_indexers": async (indexers: Array<Indexer>): Promise<Array<Indexer>> => {
    const indexer = {
      test: /story\/(atom|compound|test)\/(.+)\.tsx?$/,
      createIndex: (fileName, options) => readCsf(fileName, options).then((file) => file.parse().indexInputs),
    } as Indexer;
    return [...indexers, indexer];
  }
} as StorybookConfig;

export default config;
