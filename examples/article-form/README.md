# Article form with Yurich

This React app uses the local Yurich package. It connects a custom Bold button with `useToolbarButton`, submits the editor's HTML, and saves and restores one draft in the browser.

Build the package from the repository root, then install the example with Node.js 22.12+ or 24+.

```sh
pnpm install
pnpm build
cd examples/article-form
npm install --install-links
npm run dev
```

1. Select **Friday** in the editor and click **Bold**.
2. Click **Submit article**. The output should contain `<strong>Friday</strong>`.
3. Click **Save draft**, edit the text, and click **Restore draft**. The editor should return to the saved content. You can reload the page and restore the same draft.

Run `npm run build` to type-check the app and build it for production. See [the React quick start](https://leeyujoo.com/yurich/#quick-start) for the editor setup.
