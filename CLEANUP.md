# Code Cleanup Notes

## Build Blockers

### Missing options/App.tsx

The options page imports `./App` but `src/options/App.tsx` does not exist. The build fails as a result.

**Fix:** Create `src/options/App.tsx` with a form that reads/writes `apiKey`, `apiBaseUrl`, and `model` via `chrome.storage.sync`. The compiled `dist/options.js` shows the intended UI: API Key (password input), API Base URL, Model, and a Save button. Recreate that component and wire it to storage.

---

## Code Quality

### Inconsistent tailwind import paths

- `src/ui/sidebar/index.tsx` imports `../styles/tailwind.css`
- `src/options/index.tsx` imports `../ui/styles/tailwind.css`

Both resolve to `src/ui/styles/tailwind.css` but use different relative paths. Consider a shared alias (e.g. `@/styles/tailwind.css`) in Vite so both use the same path.

### Unused exports in chunking.ts

`chunkText` and `normalizeText` are exported but only `truncateText` is used (in background). Either remove the unused exports or document planned usage.

### Duplicated entry bootstrap

`src/ui/sidebar/index.tsx` and `src/options/index.tsx` both contain nearly identical bootstrap logic (getElementById, createRoot, render). This could be extracted to a small shared helper.

### package.json metadata

`description`, `keywords`, and `author` are empty. Filling these helps discovery and tooling.

### Version mismatch

`package.json` uses version `1.0.0`; `public/manifest.json` uses `0.1.0`. Decide on a single source of truth (e.g. read manifest version from package.json at build time).

---

## Potential Improvements

- Add error boundaries for the sidebar and options React trees.
- Consider streaming responses from the chat API instead of waiting for the full answer.
- The background message handler does not call `sendResponse` when the message type is unknown. Add a default branch that sends an error response to avoid hanging ports.
