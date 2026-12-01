---
name: deploy
description: この npm パッケージを新しいバージョンとしてリリース (デプロイ) するための手順。develop ブランチでの開発が一段落しており、バージョンを上げて master に反映して npm に公開したいときに使う。「リリースして」「新しいバージョンを出して」「バージョンを上げて公開して」など、リリース・公開・バージョン更新に関する依頼が出たら必ずこの skill を使うこと。git のバージョンインクリメント・master へのマージ・タグ付け・npm への公開という一連の定型作業を、固定のコミットメッセージとタグメッセージで正確に実行する。
---

# デプロイ手順


この npm パッケージを新しいバージョンとしてリリースする。
`develop` で開発した内容のバージョンを上げ、`master` にマージしてタグを付け、npm に公開する。

各コミットメッセージ・マージメッセージ・タグメッセージは**固定の文言**を使う。
勝手に言い換えたり、英語にしたりしないこと。

## バージョン番号の表記
この手順の中では、以下のように 2 種類の表記を使い分ける。
混同しないこと。
- `A.B.C` — **現在**の (インクリメント前の) バージョン番号
- `X.Y.Z` — **インクリメント後**の (これからリリースする) バージョン番号

タグ名やタグメッセージには常にインクリメント後の `X.Y.Z` を使う。

## 全体の流れ
1. 事前確認 (ブランチ・working tree・リモートとの同期)
2. ビルド・lint の確認
3. バージョン番号のインクリメント
4. バージョン変更のコミット
5. 実行前の最終確認 (確認ゲート)
6. `master` へのマージ
7. タグ付け
8. origin への push
9. 公開内容の確認と npm への公開
10. `develop` に戻る

破壊的・外部反映を伴う操作 (マージ・タグ・push・npm 公開) に入る前に、後述の「実行前の最終確認」でユーザーに一度確認してから進めること。

Storybook (コンポーネントカタログ) の GitHub Pages への公開は、この手順では行わない。
`develop` か `master` に push すると GitHub Actions (`.github/workflows/deploy.yml`) が自動でビルドして公開するので、`npm run build:storybook` を手動で実行する必要はない。

## Step 1: 事前確認
現在のブランチと working tree の状態、およびリモートとの同期状況を確認する。
```bash
git status
git fetch origin
git rev-list --left-right --count origin/develop...develop
git rev-list --left-right --count origin/master...master
```

**確認する内容**:
- **`develop` ブランチにいること**を確認する。違うブランチにいる場合は、ここで中断してユーザーに報告する (勝手に `develop` に切り替えない)。
- **working tree が clean であること**を確認する。未コミットの変更がある場合は中断してユーザーに報告する。
- **ローカルがリモートより遅れていないこと**を確認する。`git rev-list --left-right --count` の出力は `<behind> <ahead>` の 2 つの数値で、左側 (behind) が 0 でないブランチがある場合は、後の push が reject されるので中断してユーザーに報告する (勝手に pull やマージをしない)。

全てを満たしている場合のみ次に進む。

## Step 2: ビルド・lint の確認
リリース前に、本番ビルドと lint が通ることを確認する。
```bash
npm run build
npm run lint
```

**注意点**:
- このプロジェクトにはテストランナーがない (`npm test` は存在しない) ので、テストは実行しない。
- いずれかが失敗した場合は、ここで中断してユーザーにエラー内容を報告する。バージョンインクリメント以降の操作には進まない。
- 2 つとも成功した場合のみ次に進む。

## Step 3: バージョン番号のインクリメント
`package.json` の `version` フィールドを読み取る。
これが現在のバージョン `A.B.C` で、値は semver 形式。

`AskUserQuestion` を用いて、major, minor, patch のうちのどの部分をインクリメントするかをユーザーに確認する。
- **major** — `A.B.C` → `(A+1).0.0`
- **minor** — `A.B.C` → `A.(B+1).0`
- **patch** — `A.B.C` → `A.B.(C+1)`

このとき、**選択肢のラベルには実際に計算した結果のバージョン番号を具体的に書く**こと。
「major」「minor」「patch」という語だけのラベルにはしない。
例えば現在のバージョンが `0.5.0` であれば、`major (1.0.0)`・`minor (0.6.0)`・`patch (0.5.1)` のように、選ぶとどのバージョンになるのかがラベルだけで分かるようにする。

インクリメント後のバージョン番号 `X.Y.Z` を確定させ、以下のコマンドでバージョン番号を `X.Y.Z` に更新する。
```bash
npm version X.Y.Z --no-git-tag-version
```

**注意点**:
- このコマンドは `package.json` と `package-lock.json` の両方の `version` を書き換える。手で `package.json` を編集しない。
- `--no-git-tag-version` を必ず付ける。付けないと npm が独自のメッセージでコミットとタグを作ってしまい、この手順の固定メッセージと食い違う。
- このパッケージはソースコード内にバージョン定数を持たないので、これ以外の箇所は変更しない。

## Step 4: バージョン変更のコミット
`package.json` と `package-lock.json` の変更**のみ**をコミットする。
他のファイルを巻き込まないよう、明示的にこの 2 ファイルだけをステージする。
```bash
git add package.json package-lock.json
git commit -m "バージョン番号を変更"
```

コミットメッセージは `バージョン番号を変更` で固定。

ここまでの操作は全てローカルに留まっており、まだ外部には反映されていない。
このコミットを取り消す必要が生じた場合は、`git reset --hard HEAD~1` 等を勝手に実行せず、必ずユーザーに確認を取ってから行う。

## Step 5: 実行前の最終確認 (確認ゲート)
ここから先 (マージ・タグ・push・npm 公開) は取り消しが難しく、push や npm 公開は外部への反映を伴う。
実行前に、これから行う内容を簡潔にユーザーへ提示して一度確認を取る。

確認は `AskUserQuestion` を使い、ワンクリックで進められるようにする。
質問文や選択肢の説明の中で、以下の内容が伝わるようにする。

**伝える内容**:
- インクリメント後のバージョン (`X.Y.Z`)。
- これから `master` に `develop` をマージし、`vX.Y.Z` タグを付け、`develop`・`master`・タグを `origin` に push し、npm への公開を行うこと。

選択肢は「進める」「中止する」のような 2 択にし、ユーザーが「進める」を選んだ場合のみ次に進む。

## Step 6: `master` へのマージ
`master` をチェックアウトし、`develop` を fast-forward なし (`--no-ff`) でマージする。
```bash
git checkout master
git merge --no-ff develop -m "developブランチをマージ"
```

**注意点**:
- `--no-ff` を必ず付け、マージコミットを作る (fast-forward させない)。
- マージコミットメッセージは `developブランチをマージ` で固定。
- 衝突が発生した場合は、**自分で解決しようとしない**。`git merge --abort` でマージを取り消し、`git checkout develop` で `develop` に戻した上で、衝突したファイルをユーザーに報告して中断する。

## Step 7: タグ付け
直前のマージコミットに注釈付きタグを付ける。
```bash
git tag -a vX.Y.Z -m "verX.Y.Zをリリース"
```

**注意点**:
- タグ名は `vX.Y.Z` (例: インクリメント後のバージョンが `1.0.0` なら `v1.0.0`)。インクリメント前の `A.B.C` を使わないよう注意する。
- タグメッセージは `verX.Y.Zをリリース` で固定 (例: `ver1.0.0をリリース`)。

## Step 8: origin への push
`develop` ブランチ・`master` ブランチ・作成したタグを origin に push する。
```bash
git push origin develop master
git push origin vX.Y.Z
```

**注意点**:
- この push によって GitHub Actions が起動し、Storybook が GitHub Pages に自動で公開される。ワークフローの完了を待つ必要はなく、そのまま次に進んで良い。
- push が reject された場合は、**force push を試みない**。エラー内容をユーザーに報告して中断する。この時点ではローカルにマージコミットとタグが残り、npm 未公開の状態になっていることも併せて伝える。

## Step 9: 公開内容の確認と npm への公開
`master` ブランチにいることを確認し、公開する `dist` が `master` の内容と確実に一致するよう再度ビルドを行う。
`dist` は git 管理外なので、この再ビルドは省略しない。
```bash
git checkout master
npm run build
```

続いて、実際には公開せずにパッケージの中身を確認する。
```bash
npm pack --dry-run
```

**確認する内容**:
- パッケージのバージョン (出力の `version`) がインクリメント後の `X.Y.Z` になっていること。
- 含まれるファイルが `package.json`・`README.md`・`dist/` 以下・`source/` 以下だけであること (`package.json` の `files` で `dist` と `source` を指定している)。
  - `source/` は、利用側が `zographia/source/component/function.scss` などの SCSS を直接参照するために公開している。`source/` が含まれていない場合も問題として扱う。
- `.npmrc`・`*.env`・`.claude/`・`CLAUDE.md` など、公開すべきでないファイルが含まれていないこと。

想定外のファイルが含まれている場合やバージョンが違う場合は、**`npm publish` を実行せず**中断し、出力をユーザーに報告する。
この時点では `master`・`develop`・タグは既に origin に push 済みで、npm だけ未公開の状態になっていることも併せて伝える。

問題がなければ npm に公開する。
```bash
npm publish
```

**注意点**:
- Step 6 以降ブランチは `master` のままなので、最初の `git checkout master` は念のための確認であり、通常は何も起こらない。
- 権限の関係で `npm publish` は失敗する可能性がある。`npm publish` を実行してログインエラーや認証エラーが発生した場合は、**再度実行しようとはせず**、ユーザーに手動で npm への公開処理を行うよう促す。この場合は、ユーザーから npm への公開処理が完了した旨を伝えられたら、次に進む。
- 認証以外の理由で失敗した場合も、リトライせずエラー内容をユーザーに報告して判断を仰ぐ。

## Step 10: `develop` に戻る
作業ブランチを `develop` に戻して終了する。
```bash
git checkout develop
```

最後に、リリースしたバージョン (`X.Y.Z`) と付けたタグ (`vX.Y.Z`) をユーザーに報告する。
