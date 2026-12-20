# SarvisAI

**An open-source AI engine for Indian languages, powered by Sarvam AI.**

SarvisAI brings chat, tool use, memory and multi-step agents together in one
workspace, in Hindi, Kannada, Tamil, Telugu and more. Bring your own Sarvam API
key. Everything runs in your browser, with no backend and no database.


**Live demo:** https://www.sarvisai.com

## Features

- Chat with Sarvam AI models in English and Indian languages
- Bring your own API key. The app asks for it on first launch
- Your key and chat history are stored only in your browser (`localStorage`)
- Light and dark themes, saved between visits
- Collapsible sidebar with navigation
- Responsive layout for desktop and mobile
- No account, no server, no tracking

## Tech stack

- [React](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)
- [lucide-react](https://lucide.dev) icons
- [Sarvam AI](https://docs.sarvam.ai) chat completions API

## Getting started

### Prerequisites

- Node.js 20 or newer
- A Sarvam AI API key from the [Sarvam dashboard](https://dashboard.sarvam.ai)

### Install and run

```bash
git clone https://github.com/sarvisofficial/SarvisAI.git
cd SarvisAI
npm install
npm run dev
```

Open http://localhost:5173. On first launch a dialog asks for your Sarvam API key. Paste it and start chatting.

### Build for production

```bash
npm run build
npm run preview
```

The output in `dist/` is a static site. Host it anywhere (Vercel, Netlify, GitHub Pages, any static server).

## How the API key works

1. On load, the app looks for a key in `localStorage` under `sarvam_api_key`.
2. If none is found, a dialog asks you to add one. You cannot chat until you do.
3. The key is sent only to `https://api.sarvam.ai`, in the `api-subscription-key` header.
4. Use the **API key** button in the header to change or remove the key.
5. If Sarvam rejects the key (401 or 403), the dialog opens again.

Because the key lives in your browser, anyone with access to your browser profile can read it. See [SECURITY.md](./SECURITY.md).

## Configuration

Defaults are constants at the top of `src/App.jsx`:

| Constant | Default | Purpose |
| --- | --- | --- |
| `MODEL` | `sarvam-105b` | Sarvam model used for chat |
| `API_URL` | `https://api.sarvam.ai/v1/chat/completions` | Chat completions endpoint |
| `SYSTEM_PROMPT` | Reply in the user's language | System message sent with every request |

Browser storage keys:

| Key | Contents |
| --- | --- |
| `sarvam_api_key` | Your API key |
| `sarvam_chat_history` | Current conversation |
| `sarvam_theme` | `light` or `dark` |

To clear everything, remove these keys in your browser's dev tools (Application > Local Storage).

## Project structure

```
SarvisAI/
├── public/              Static assets
├── src/
│   ├── components/
│   │   ├── sidebar/     App sidebar (navigation, team switcher)
│   │   └── ui/          shadcn/ui components
│   ├── App.jsx          Chat UI, API calls, theme, key dialog
│   ├── App.css          Chat styles (scoped to .app)
│   ├── index.css        Tailwind and shadcn theme tokens
│   └── main.jsx         App entry point
├── components.json      shadcn/ui configuration
├── vite.config.js
└── package.json
```

## Troubleshooting

**"Could not reach Sarvam AI"**
Check your connection. If it persists, the browser may be blocking the request with CORS. During development, proxy the API through Vite:

```js
// vite.config.js
server: {
  proxy: {
    '/sarvam': {
      target: 'https://api.sarvam.ai',
      changeOrigin: true,
      rewrite: (p) => p.replace(/^\/sarvam/, ''),
    },
  },
},
```

Then set `API_URL` to `/sarvam/v1/chat/completions`. The proxy only works with `npm run dev`. A production deployment needs its own server-side proxy.

**The key dialog keeps reopening**
The key was rejected. Check that it is active in the Sarvam dashboard and was pasted without extra spaces.

**Model not found or deprecated**
Sarvam retires models over time. Update `MODEL` in `src/App.jsx` to a current model from the [Sarvam docs](https://docs.sarvam.ai).

**Theme or styles look wrong**
Make sure `src/index.css` defines the dark variant: `@custom-variant dark (&:is(.dark *));`

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

Ideas for first contributions:

- Streaming responses
- Markdown and code block rendering
- Multiple saved conversations
- Model picker
- Export chat as Markdown or JSON
- Tests

## License

[MIT](./LICENSE)

## Acknowledgements

- [Sarvam AI](https://www.sarvam.ai) for the models and API
- [shadcn/ui](https://ui.shadcn.com) for the component primitives
