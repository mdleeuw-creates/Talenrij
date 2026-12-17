# Talenrij

Learn related languages side by side. Every word sits next to its relatives, so you spot the patterns and remember three or four words at once.

Installable web app (PWA) that works offline. Live at https://mdleeuw-creates.github.io/talenrij/

- `index.html` – the whole app
- `sw.js` – service worker for offline use (bump `VERSION` on every change)
- `manifest.webmanifest`, `icons/` – install metadata
- `data/<family>.json` – the word lists. Per word: `key`, `en`, `tip`, `ex` (English example sentence) and per language `w` (word), `r` (reading), `i` (IPA), `s` (example sentence), `sr` (reading of the sentence for Cyrillic, Chinese, Japanese and Korean)
