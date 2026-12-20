# Security Policy

## How SarvisAI handles your data

SarvisAI is a client-side app with no backend.

- Your Sarvam API key and chat history are stored in your browser's `localStorage`
- Messages and your key are sent only to `https://api.sarvam.ai`
- The project does not collect, store, or transmit your data anywhere else

## Known limitations

- **Browser storage is not encrypted.** Anyone with access to your browser profile or dev tools can read your key. Do not use SarvisAI on shared or public computers.
- **Cross-site scripting (XSS) would expose the key.** Any script running on the page can read `localStorage`. Keep dependencies updated and avoid rendering untrusted HTML.
- **Use a restricted key** if Sarvam lets you, and rotate it if you suspect exposure.

## Reporting a vulnerability

Please do not open a public issue. Instead, use GitHub's private reporting:

1. Go to the **Security** tab of the repository
2. Choose **Report a vulnerability**
3. Describe the issue, steps to reproduce, and its impact

Expect an initial response within a few days. Please give us reasonable time to fix the issue before disclosing it publicly.

## Supported versions

Only the latest version on `main` is supported.
