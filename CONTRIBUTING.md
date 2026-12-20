# Contributing to SarvisAI

Thanks for helping. This guide covers how to set up, what to work on, and how to submit changes.

## Ways to contribute

- Report bugs and request features through [Issues](https://github.com/sarvisofficial/SarvisAI/issues)
- Improve the documentation
- Fix bugs or build features (see the ideas in the README)
- Test on different browsers and devices

## Development setup

```bash
git clone https://github.com/<your-username>/SarvisAI.git
cd SarvisAI
npm install
npm run dev
```

You need a Sarvam AI API key to test chat. Get one from the [Sarvam dashboard](https://dashboard.sarvam.ai) and paste it into the app when prompted. Never commit a key.

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |

## Workflow

1. Fork the repository and create a branch from `main`:
   `git checkout -b fix/short-description`
2. Make your change. Keep it focused on one thing.
3. Run `npm run lint` and `npm run build`. Both must pass.
4. Test the change in the browser, in light and dark themes.
5. Commit with a clear message, for example `fix: reopen key dialog on 403`.
6. Push and open a pull request against `main`.

## Pull request checklist

- [ ] The change does one thing and the description explains why
- [ ] `npm run lint` and `npm run build` pass
- [ ] Works in light and dark themes
- [ ] Works on a narrow (mobile) viewport
- [ ] No API keys, tokens, or personal data in the diff
- [ ] Docs updated if behavior changed

Include screenshots for UI changes.

## Code guidelines

- Use function components and hooks
- Prefer small, readable components over large ones
- Style with Tailwind utilities. Chat styles live in `src/App.css` and are scoped under `.app`, so do not add global `button`, `body`, or `*` rules
- Wrap `localStorage` access in try/catch. Storage can be blocked
- Do not send the API key anywhere except `api.sarvam.ai`
- Do not add analytics or tracking
- Use the `src/components/ui` shadcn components instead of writing new primitives

## Reporting bugs

Open an issue with:

- What you did and what you expected
- What happened instead
- Browser and OS
- Console errors or screenshots (remove any API key first)

## Security issues

Do not open a public issue for a vulnerability. See [SECURITY.md](./SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE).
