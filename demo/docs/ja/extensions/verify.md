# 拡張が動くことを確認する {#verify}

アプリで拡張を使う前に、コマンド、HTML の保存と読み込み、JSON 出力、取り消しを確認します。

## 確認手順 {#checks}

1. [インライン書式の例](/yurich/extensions/mark/)で **Yurich** を選択して **{{copy:highlight}}** を押し、HTML に `<mark>Yurich</mark>` があることを確認します。
2. `getHTML()` で保存した HTML を同じ拡張構成で読み込み、タグや属性が残ることを確認します。
3. JSON 出力を確認し、取り消しで以前の内容に戻ることを検証します。
