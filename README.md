# StudyBuddy AI Sidebar

Chrome extension that adds an AI sidebar for answering questions about the current page or PDF. Uses an OpenAI-compatible chat completions API.

## Requirements

- Node 18+
- Chrome or Chromium-based browser

## Installation

1. Clone the repo and install dependencies:
   ```
   npm install
   ```

2. Build the extension:
   ```
   npm run build
   ```

3. Load the unpacked extension in Chrome:
   - Open `chrome://extensions`
   - Enable Developer mode
   - Click Load unpacked
   - Select the `dist` folder

4. Configure the API key: right-click the extension icon, choose Options, and enter your API key and model.

## Development

Run `npm run dev` to start Vite in watch mode. Rebuild after changes before testing in Chrome.

## Project structure

- `src/background` - Service worker (API calls, context fetching)
- `src/content` - Injected script (page/PDF text extraction)
- `src/ui/sidebar` - Side panel UI
- `src/options` - Extension options page
