/* eslint-disable @typescript-eslint/naming-convention */

import {CSSProperties, Fragment, ReactElement, useEffect, useState} from "react";


const DESCRIPTIONS = {
  "background": "ページ全体の背景。1 枚のページのような大きめのパネル (`Alert`, `Dialog` 等) の背景にも使う。",
  "overlay": "モーダルの背後に敷く暗幕。",
  "surface-panel": "小さめのパネル (`Card`, `Menu`, `Popover`, `Toast` 等) の背景。",
  "surface-panel-hover": "",
  "surface-control": "入力コントロール (`Input`, `Checkbox` 等) の背景。",
  "scheme-surface-solid": "solid バリアントの背景。チェック系コントロール (`Checkbox`, `Radio`) の背景などにも使う。",
  "scheme-surface-solid-hover": "",
  "scheme-surface-light": "light バリアントの背景。",
  "scheme-surface-light-hover": "",
  "scheme-surface-soft": "ボタン系以外の塗りつぶしコンポーネント (`Badge`, `Tag` 等) の light バリアントの背景。",
  "scheme-surface-panel-hover": "",
  "scheme-surface-subtle": "スキームの色をうっすら付けた面の背景。",
  "text": "本文の文字。",
  "text-muted": "目立たせない文字。",
  "text-muted-hover": "",
  "text-label": "フォームのラベル。",
  "text-error": "エラーメッセージやエラー時のアイコン。",
  "text-error-hover": "",
  "text-overlay": "暗幕の上に置く文字やアイコン。",
  "text-overlay-hover": "",
  "primary-text-heading": "primary の色相で表示する見出し。",
  "secondary-text-heading": "secondary の色相で表示する見出し。",
  "scheme-text": "スキームの色で表示する文字やアイコン。",
  "scheme-text-solid": "solid バリアント上に置く文字。",
  "scheme-text-light": "light バリアント上に置く文字。白い面の上に置くスキームの色の文字やアイコンにも使う。",
  "scheme-text-light-hover": "",
  "scheme-text-soft": "soft 背景上に置く文字。",
  "border": "汎用の罫線や区切り線。",
  "border-control": "入力コントロールの枠。",
  "border-control-error": "エラー時の入力コントロールの枠。",
  "border-control-focus": "フォーカス時の入力コントロールの枠。",
  "border-control-error-focus": "エラー時かつフォーカス時の入力コントロールの枠。",
  "border-selected": "選択中の項目 (`CheckableCard` 等) の枠。",
  "scheme-border-solid": "solid バリアントの枠。",
  "scheme-border-solid-hover": "",
  "scheme-border-light": "light バリアントの枠。",
  "scheme-border-light-hover": "",
  "scheme-border-subtle": "スキームの色をうっすら付けた枠。",
  "scrollbar": "スクロールバー。",
  "shadow": "パネルや入力コントロールの影。",
  "shadow-error": "エラー時の入力コントロールの影。",
  "scheme-shadow": "背景がスキーム依存の色の場合の影。",
  "scheme-shade-solid": "solid バリアントに重ねる陰影グラデーション。",
  "scheme-shade-light": "light バリアントに重ねる陰影グラデーション。",
  "stain": "背景の縁に付ける背景エフェクト。",
  "ring": "キーボード操作でフォーカスしたとき (`:focus-visible`) のフォーカスリング。コンポーネントやスキームによらず全体でこの色を使う。",
  "ring-overlay": "暗幕の上に置く要素のフォーカスリング。"
} as Record<string, string>;

const CATEGORY_TITLES = {
  background: "全体背景",
  surface: "背景 (surface)",
  text: "テキスト (text)",
  border: "罫線 (border)",
  shadow: "影 (shadow)",
  shade: "陰影 (shade)",
  stain: "背景エフェクト (stain)",
  ring: "フォーカスリング (ring)",
  other: "その他"
} as Record<SemanticColorCategory, string>;

const SEMANTIC_COLOR_CATEGORIES = ["background", "surface", "text", "border", "shadow", "shade", "stain", "ring", "other"] as const;
type SemanticColorCategory = (typeof SEMANTIC_COLOR_CATEGORIES)[number];

const SEMANTIC_COLOR_PARTS = ["background", "overlay", "surface", "text", "border", "scrollbar", "shadow", "shade", "stain", "ring"] as Array<string>;

type SemanticColorSpec = {
  name: string,
  scheme: string | null,
  bareName: string,
  category: SemanticColorCategory
};


export const SemanticColorTable = function ({
}: {
}): ReactElement {

  const [specs, setSpecs] = useState<Array<SemanticColorSpec>>([]);

  useEffect(() => {
    setSpecs(collectSemanticColorSpecs());
  }, []);

  return (
    <div>
      {SEMANTIC_COLOR_CATEGORIES.map((category) => (
        <Fragment key={category}>
          <h2>{CATEGORY_TITLES[category]}</h2>
          <table style={STYLES.table}>
            <thead>
              <tr>
                <th style={{...STYLES.headerCell, width: "72px"}}>見本</th>
                <th style={{...STYLES.headerCell, width: "40%"}}>名前</th>
                <th style={STYLES.headerCell}>意味</th>
              </tr>
            </thead>
            <tbody>
              {specs.filter((spec) => spec.category === category).map((spec) => <SemanticColorRow key={spec.name} spec={spec}/>)}
            </tbody>
          </table>
        </Fragment>
      ))}
    </div>
  );

};


const SemanticColorRow = function ({
  spec
}: {
  spec: SemanticColorSpec
}): ReactElement {

  const call = (spec.scheme !== null) ? `leveled-color("${spec.scheme}", "${spec.bareName}")` : `single-color("${spec.bareName}")`;
  const description = DESCRIPTIONS[spec.name];

  return (
    <tr>
      <td style={STYLES.cell}>
        <div style={STYLES.swatchBackground}>
          <div style={{...STYLES.swatch, backgroundColor: `var(--zog-color-${spec.name})`}}/>
        </div>
      </td>
      <td style={STYLES.cell}>
        <code style={STYLES.name}>{call}</code>
      </td>
      <td style={STYLES.cell}>
        {(description !== undefined) ? renderDescription(description) : <span style={STYLES.missing}>説明なし</span>}
      </td>
    </tr>
  );

};


function collectSemanticColorSpecs(): Array<SemanticColorSpec> {
  const names = new Set<string>();
  for (const rule of getAllStyleRules()) {
    if (rule.selectorText.includes("body")) {
      for (const property of Array.from(rule.style)) {
        if (property.startsWith("--zog-color-") && !/^--zog-color-scheme-\d+$/.test(property)) {
          names.add(property.replace(/^--zog-color-/, ""));
        }
      }
    }
  }
  const specs = Array.from(names).map((name) => {
    const {scheme, bareName} = parseName(name);
    const category = getCategory(bareName);
    return {name, scheme, bareName, category};
  });
  return specs;
}

function parseName(name: string): {scheme: string | null, bareName: string} {
  const [head, ...rest] = name.split("-");
  if (!SEMANTIC_COLOR_PARTS.includes(head) && rest.length > 0) {
    return {scheme: head, bareName: rest.join("-")};
  } else {
    return {scheme: null, bareName: name};
  }
}

function getAllStyleRules(): Array<CSSStyleRule> {
  const rules = Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return Array.from(sheet.cssRules);
    } catch {
      return [];
    }
  });
  const styleRules = rules.filter((rule) => rule instanceof CSSStyleRule) as Array<CSSStyleRule>;
  return styleRules;
}

function getCategory(bareName: string): SemanticColorCategory {
  if (/^(background|overlay)/.test(bareName)) {
    return "background";
  } else if (/^surface/.test(bareName)) {
    return "surface";
  } else if (/^text/.test(bareName)) {
    return "text";
  } else if (/^(border|scrollbar)/.test(bareName)) {
    return "border";
  } else if (/^shadow/.test(bareName)) {
    return "shadow";
  } else if (/^shade/.test(bareName)) {
    return "shade";
  } else if (/^stain/.test(bareName)) {
    return "stain";
  } else if (/^ring/.test(bareName)) {
    return "ring";
  } else {
    return "other";
  }
}

function renderDescription(description: string): ReactElement {
  const fragments = description.split(/(`[^`]+`)/);
  return (
    <Fragment>
      {fragments.map((fragment, index) => (fragment.startsWith("`")) ? <code key={index} style={STYLES.code}>{fragment.slice(1, -1)}</code> : fragment)}
    </Fragment>
  );
}


const STYLES = {
  table: {
    width: "100%",
    marginBlockStart: "25px",
    marginBlockEnd: "40px",
    fontSize: "14px",
    borderCollapse: "collapse"
  },
  headerCell: {
    paddingBlock: "4px",
    paddingInline: "8px",
    fontSize: "12px",
    textAlign: "start"
  },
  cell: {
    paddingBlock: "8px",
    paddingInline: "8px",
    verticalAlign: "top"
  },
  swatchBackground: {
    width: "56px",
    height: "32px",
    borderRadius: "4px",
    border: "solid 1px hsla(203, 50%, 30%, 0.15)",
    backgroundImage: "conic-gradient(#DDD 25%, #FFF 0% 50%, #DDD 0% 75%, #FFF 0%)",
    backgroundSize: "12px 12px",
    backgroundClip: "content-box",
    overflow: "hidden"
  },
  swatch: {
    width: "100%",
    height: "100%"
  },
  name: {
    fontFamily: "ui-monospace, 'Menlo', 'Monaco', 'Roboto Mono', 'Oxygen Mono', 'Ubuntu Monospace', 'Source Code Pro', 'Droid Sans Mono', 'Courier New', monospace",
    fontSize: "12px"
  },
  code: {
    fontFamily: "ui-monospace, 'Menlo', 'Monaco', 'Roboto Mono', 'Oxygen Mono', 'Ubuntu Monospace', 'Source Code Pro', 'Droid Sans Mono', 'Courier New', monospace",
    fontSize: "12px"
  },
  missing: {
    color: "#F00"
  }
} as Record<string, CSSProperties>;
