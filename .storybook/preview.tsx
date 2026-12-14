//

import {ArgTypes, Description, Stories, Title} from "@storybook/addon-docs/blocks";
import {Preview} from "@storybook/react-webpack5";
import {GLOBALS_UPDATED, SET_GLOBALS} from "storybook/internal/core-events";
import {addons} from "storybook/preview-api";
import React, {Fragment, ReactElement, createElement, useEffect, useState} from "react"
import {Root} from "../source/component"
import {useChangeLocale, useChangeTheme} from "../source/component/atom/root/root-hook";


const channel = addons.getChannel();
channel.on(SET_GLOBALS, ({globals}) => applyTheme(globals.theme));
channel.on(GLOBALS_UPDATED, ({globals}) => applyTheme(globals.theme));

function applyTheme(theme: string | undefined): void {
  const actualTheme = theme ?? "light";
  document.documentElement.dataset.theme = actualTheme;
  localStorage.setItem("zp-theme", actualTheme);
}

export const preview = {
  tags: ["autodocs"],
  parameters: {
    actions: {
      argTypesRegex: "^on[A-Z].*"
    },
    backgrounds: {
      grid: {
        cellSize: 16,
        cellAmount: 4
      },
    },
    docs: {
      page: () => (
        <Fragment>
          <Title/>
          <Description/>
          <ArgTypes/>
          <Stories/>
        </Fragment>
      ),
    }
  },
  initialGlobals: {
    locale: "ja",
    theme: "light"
  },
  globalTypes: {
    locale: {
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          {value: "ja", title: "日本語", right: "ja"},
          {value: "en", title: "English", right: "en"},
          {value: "eo", title: "Esperanto", right: "eo"},
          {value: "isv-Cyrl", title: "Меҗусловјанскы", right: "isv-Cyrl"},
          {value: "isv-Latn", title: "Meǆuslovjansky", right: "isv-Latn"},
          {value: "art-x-zphfn", title: "Лефиннеорашше", right: "art-x-zphfn"}
        ],
        dynamicTitle: true
      },
    },
    theme: {
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [
          {value: "light", title: "Light"},
          {value: "dark", title: "Dark"}
        ],
        dynamicTitle: true
      },
    }
  },
  decorators: [
    (story) => {
      const [ready, setReady] = useState(false);
      useEffect(() => {
        setReady(true);
      }, []);
      return (ready) && (
        <Fragment>
          {createElement(story)}
        </Fragment>
      )
    },
    (story, context) => {
      const changeLocale = useChangeLocale();
      const changeTheme = useChangeTheme();
      useEffect(() => {
        const {locale, theme} = context.globals;
        changeLocale(locale ?? "ja");
        changeTheme(theme ?? "light");
      }, [context.globals]);
      return (
        <Fragment>
          {createElement(story)}
        </Fragment>
      )
    },
    (story) => {
      return (
        <Root>
          {createElement(story)}
        </Root>
      )
    },
  ]
} as Preview

export default preview;