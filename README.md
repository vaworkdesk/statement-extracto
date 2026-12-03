# Statement to Excel

Converts scanned bank statements (PDF/JPG/PNG) into Excel. Every row is checked against the running balance, and mismatches are flagged so you can fix them before exporting.

## Files
- `index.html` – the whole website (static, no build step)
- `worker.js` – optional, only for the paid Claude engine (not needed for Gemini)

## Step 1 – Put the site on GitHub Pages
1. Create a GitHub account and a new **public** repository (e.g. `statement-extractor`).
2. **Add file → Upload files**, upload `index.html` (and `README.md`), then **Commit changes**.
3. Repo **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `/ (root)` → Save**.
4. After a minute, open `https://<your-username>.github.io/statement-extractor/`.

## Step 2 – Get a free Gemini API key
1. Go to https://aistudio.google.com and sign in with a Google account.
2. Click **Get API key → Create API key**. Copy it.
3. In AI Studio, check which Flash model is available on the free tier and its limits (rate-limit page in the docs). Use that model name in the site's **Model** box (default `gemini-3.5-flash`; if it errors, try `gemini-2.5-flash`).

## Step 3 – Use it
1. Open your site, keep **Gemini (free tier)** selected, paste the key and model name.
2. Drop in your PDF or images and click **Extract transactions**.
3. Review: green = verified, red = balance mismatch (click the status to see the original page and fix the cell).
4. Click **Download Excel**.

## Notes
- The key is saved only in your own browser. Use the site only for yourself; anyone with access to your browser (or a shared copy of the page with your key typed in) could use your key.
- Free tier: Google may use the pages you send to improve its products, and there are request limits. The site waits between pages and retries automatically. For long statements, do a few pages at a time.
- Offline OCR (no account at all) is also built in, but it is less accurate.
- No scan reader is 100% correct. The balance check is what makes errors visible. Rows without a balance column show "Unchecked".
