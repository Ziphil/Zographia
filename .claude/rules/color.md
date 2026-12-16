# 色の指定の規約


## セマンティックカラー
### 基本
コンポーネントの SCSS では、カラースキームの色 (`leveled-color("primary", 5)`, `single-color("white")` など) を直接参照せず、用途ごとに名前を付けたセマンティックカラーを参照してください。
セマンティックカラーは `source/component/atom/root/semantic.scss` で定義されています。

- **スキームに依存しない色** — `single-color("名前")` で参照
  - 例: `single-color("surface-panel")`, `single-color("text-muted")`
- **スキームに依存する色** — `leveled-color("scheme", "名前")` で参照
  - 例: `leveled-color("scheme", "surface-solid")`
  - `data-scheme` 属性が付いた要素の中ではそのスキームに応じた色になる。
  - 同じ名前で特定のスキームの色も定義されていて、`leveled-color("primary", "名前")` などで参照できる。
    - 例: `leveled-color("primary", "text-heading")`, `leveled-color("red", "surface-solid")`
    - `data-scheme` 属性を書かずに、特定のスキームの色を直接使いたいときに使える。
    - 使えるスキームは `semantic.scss` の `$schemes` に挙げたもの (`primary`, `secondary`, `red`, `gray`) だけで、それ以外 (`leveled-color("blue", "surface-solid")` 等) は存在しない変数になるので使わない。

CSS 変数名 (`--zog-color-…`, `--zog-color-scheme-…`) は内部表現なので、コンポーネントから直接書かないでください。
また、セマンティックカラーはテーマに応じて値が切り替わるので、コンポーネント側で `@include theme("light")` などを使って色を出し分ける必要はありません。

一覧は Storybook の「Design/セマンティックカラー」で確認できます。

### 色を追加するとき
既存のセマンティックカラーで表せない用途が出てきたら、新しい名前を追加します。

1. `semantic.scss` の該当するカテゴリーのコメントの下に定義を追加する。
   - ライトテーマとダークテーマの両方のブロックに追加する。
   - CSS 変数を直接書かず、`define-single-color`, `define-leveled-color` mixin を使う。
   - スキームに依存する色は、そのカテゴリーの `@each $scheme in $schemes` のループの中に追加し、スキームの指定には `"scheme"` ではなく `$scheme` を使う。
     これで `scheme` スキームと `$schemes` に挙げた各スキームの色がまとめて定義される。
     ```scss
       // スキームに依存しない色 (single-color("surface-panel") で参照)
       @include define-single-color("surface-panel", single-color("white"));
       // スキームに依存する色 (leveled-color("scheme", "surface-solid") や leveled-color("primary", "surface-solid") などで参照)
       @each $scheme in $schemes {
         @include define-leveled-color($scheme, "surface-solid", leveled-color($scheme, 5));
       }
     ```
2. `source/story/document/design/semantic.tsx` の `DESCRIPTIONS` に意味を追記する。
   - キーは CSS 変数名から `--zog-color-` を除いたもの (例: `surface-panel`, `scheme-surface-solid`)。
   - スキームに依存する色は `scheme-` で始まるキーだけを書けばよい。Storybook の一覧では、各スキームの色が `scheme` の行にまとめて表示される。
   - 書き忘れると、Storybook の一覧に「説明なし」と表示される。
   - 新しい部位やカテゴリーを作った場合は、同ファイルの `SEMANTIC_COLOR_PARTS` と `getCategory` も更新する。

## 命名のルール
### 用途で名前を付ける
実際の色ではなく用途で名前を付けてください。
今は値が同じでも、用途が違えば別の名前にします。

- 例: `surface-panel`, `surface-control` — 現状どちらも白だが別の名前

### 部位を先頭に置く
`surface` (背景), `text` (文字やアイコン), `border` (罫線), `shadow` (影), `shade` (陰影), `ring` (フォーカスリング) などの部位を先頭に置いてください。

### バリアントがあるコンポーネント
`(部位)-(バリアント)` の形にしてください。

- 例: `surface-solid`, `text-light`, `border-solid-hover`

実際の値がスキームに依存しなくても、スキームに依存する色として定義します。

- 例: `text-solid` — スキームによらず常に白だがスキーム依存として定義している

`Button` の underline バリアントと simple バリアントは、light バリアントと同じ色を使います。
`Badge` と `Tag` の light バリアントは、`Button` の light バリアントと色の構成が違うので、`soft` という別の系統にしています。

### 文字の色
文字の色は、「それ自体がどんな色か」ではなく「どこに置くか」で名前を付けることもあります。
`-on-` のような前置詞は付けません。

- 例: `text-solid` — solid の背景の上に置く文字
- 例: `text-overlay` — 暗幕の上に置く文字

### 色相が固定された色
`scheme` を使わず `primary` や `secondary` などを直接指定している色は、原則としてスキームに依存しない色として扱い、`single-color` で参照します。
色相が用途に付いてくるだけの場合です。

- 例: `border-control-focus` — `primary-5`
- 例: `text-error` — `red-5`

ただし、同じ用途で色相だけが違う版があるときは、スキームに依存する色として定義し、使う側で `leveled-color("primary", "名前")` などのようにスキームを指定して参照します。
これは「primary スキームの "名前" という用途の色」という意味になります。
この場合も `-secondary` のような接尾辞で色相を表すことはしません。

- 例: `leveled-color("primary", "text-heading")`, `leveled-color("secondary", "text-heading")` — 色相だけが違う見出しの色

### 接尾辞
エラー時の色は、末尾に `-error` を付けた別名にしてください。

- 例: `border-control-error`

ホバーやフォーカスなどの一時的な状態の色は、末尾に `-hover` や `-focus` を付けた別名にしてください。
`-error` と重ねるときも、状態を最後に置きます。

- 例: `text-muted-hover`, `border-control-error-focus`

`ring` はリングそのものの色なので、`-focus` は付けません。

## 透明度
影, stain, 暗幕, フォーカスリングのように、透明度込みでその色という意味のものは、定義側で透明度まで含めてください。
エフェクトのために使う側が意図して薄くするものは、使う側で `alpha()` を掛けてください。

- 例: `Badge` や `Indicator` の点滅の輪 — `alpha(leveled-color("scheme", "surface-solid"), 0.75)` など
- 例: `CheckableCard` の背景 — `alpha(var(--background-color), 0.5)`
- 例: `Card` の stain — `alpha(single-color("stain"), 0.5)`

## フォーカスリング
キーボード操作でフォーカスしたとき (`:focus-visible`) のリングは、コンポーネントやスキームによらず `single-color("ring")` の 1 色を使い、要素から `1zx` 離して表示してください。
アプリ全体で色が固定なので、`.root` で `--focus-color` のような変数に定義せず、使う箇所で直接指定します。
```scss
  &:focus-visible {
    outline: solid 2zx single-color("ring");
    outline-offset: 1zx;
  }
```

暗幕の上に置く要素 (`Alert` や `Dialog` の閉じるボタンなど) では、代わりに `single-color("ring-overlay")` を使います。

入力欄のように、フォーカス時に (キーボード操作かどうかによらず) 常に表示するリングには `ring` を使わないでください。
`ring` では濃すぎるので、代わりにフォーカス時の枠の色を `alpha(…, 0.5)` で薄くして使います。
```scss
  &:focus-within {
    border-color: var(--focus-border-color);
    outline: solid 2zx alpha(var(--focus-border-color), 0.5);
  }
```

## 例外
以下の色は特殊なので、セマンティックカラーにせずコンポーネント内で定義しています。
- `Tag` の閉じるボタンの色 — `tag.scss` の `.root` で `--close-color` として定義
- `Avatar` の縁取り — `avatar.scss` で `mix-blend-mode: multiply` と組み合わせて直書き
