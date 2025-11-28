# AI Sidebar - Chrome Extension

An AI-powered Chrome extension that provides a sidebar for text improvement, summarization, translation, and grammar fixes. Similar to Sider.ai, but with support for multiple AI providers.

## Features

- **Text Selection Detection**: Automatically detects when you select text on any webpage
- **Floating Action Button**: Quick access button appears near your selection
- **AI-Powered Actions**:
  - Improve writing
  - Summarize text
  - Translate content
  - Fix grammar and spelling
- **Multiple AI Providers**:
  - OpenAI (GPT-4o, GPT-4o-mini, GPT-3.5-turbo)
  - Google Gemini (Gemini 1.5 Flash, Pro)
  - Ollama (Local LLMs - Llama, Mistral, etc.)
- **Text Replacement**: Replace selected text with AI-improved version directly on the page
- **Streaming Responses**: Real-time AI response streaming
- **Secure Storage**: API keys stored locally in browser

## Installation

### Development

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd AIChromeSideBar
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Development Mode (Hot Reload)

```bash
npm run dev
```

Then load the `dist` folder in Chrome as described above. The extension will auto-reload on changes.

## Usage

1. **Configure API Keys**: Click the extension icon or open the sidebar and go to Settings to add your API keys.

2. **Select Text**: Highlight any text on a webpage.

3. **Click the Floating Button**: A sparkle button will appear near your selection.

4. **Choose an Action**: Use quick actions (Improve, Summarize, Translate, Fix Grammar) or type a custom prompt.

5. **Replace Text**: Click "Replace" to substitute the original text with the AI-improved version.

## Tech Stack

- React 19
- TypeScript
- Vite + CRXJS
- Tailwind CSS v4
- Zustand (State Management)
- Framer Motion (Animations)
- Lucide React (Icons)

## Project Structure

```
src/
├── background/       # Service worker
├── components/       # React components
│   ├── ChatView.tsx
│   ├── FloatingButton.tsx
│   ├── SettingsView.tsx
│   └── Sidebar.tsx
├── content/          # Content script entry
│   ├── App.tsx
│   └── index.tsx
├── hooks/            # Custom React hooks
├── lib/              # Utility functions
├── services/         # AI service integrations
│   └── ai.ts
├── store/            # Zustand stores
│   ├── chatStore.ts
│   ├── selectionStore.ts
│   ├── settingsStore.ts
│   └── sidebarStore.ts
└── utils/            # Helper utilities
    └── textReplacement.ts
```

## License

MIT
