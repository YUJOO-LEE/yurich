# Article form with Yurich

This standalone React app installs [`yurich`](https://www.npmjs.com/package/yurich) from npm. It uses a custom Bold button, submits the editor's HTML, and saves and restores one draft in the browser.

From this directory, run the following commands with Node.js 22.12+ or 24+.

```sh
npm install
npm run dev
```

1. Select **Friday** in the editor and click **Bold**.
2. Click **Submit article**. The output should contain `<strong>Friday</strong>`.
3. Click **Save draft**, edit the text, and click **Restore draft**. The editor should return to the saved content. You can reload the page and restore the same draft.

Run `npm run build` to type-check the app and build it for production. See [the React quick start](https://leeyujoo.com/yurich/#quick-start) for the editor setup.
