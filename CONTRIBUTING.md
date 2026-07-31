# Contributing to FocusGram

Thank you for your interest in contributing to FocusGram! This document outlines how to set up your development environment and the process for submitting contributions.

## Development Setup

1. Clone your fork of the repository:
   ```bash
   git clone https://github.com/<your-username>/extension.git
   cd extension
   ```

2. Load the extension in Chrome for development:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable **Developer mode** in the top-right toggle
   - Click **Load unpacked** and select the project root directory

3. Any changes to source files (HTML, CSS, JS) are applied live — simply reload the extension from the extensions page.

## Project Structure

```
FocusGram/
├── manifest.json        # Extension manifest (MV3)
├── background.js        # Background service worker
├── privacy_policy.txt   # Privacy policy text
├── CHANGELOG.md         # Version history
├── LICENSE              # MIT License
├── README.md            # Project documentation
├── package.json         # Build and packaging scripts
├── scripts/
│   └── zip.js           # Builds the Chrome Web Store ZIP
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── src/
    ├── content.js       # Content script for Instagram DOM manipulation
    ├── styles.css       # Injected CSS (loaded at document_start)
    ├── popup.html       # Popup markup
    ├── popup.css        # Popup styling
    └── popup.js         # Popup logic
```

## How It Works

- **manifest.json** declares the extension, content scripts, and background service worker.
- **background.js** sets default preferences on install using `chrome.storage.sync`.
- **src/content.js** monitors URL changes on Instagram's SPA, applies DOM cleanup, manages the focus timer, and toggles body classes for CSS-based features.
- **src/styles.css** is injected at `document_start` for flicker-free hiding of algorithmic elements.
- **src/popup.*** provides the dark-theme control panel for toggling features.

## Making Changes

- Follow existing code style (2-space indentation, single quotes, `'use strict'`).
- All preferences use `chrome.storage.sync`; timer state uses `chrome.storage.local`.
- Content script uses `data-focusgram-hidden` attribute to track elements it has hidden, enabling clean restoration.
- Test changes by loading the unpacked extension and visiting `instagram.com`.

## Packaging for Release

```bash
npm install
npm run zip
```

This creates `dist/focusgram.zip` containing all files needed for Chrome Web Store submission.

## Pull Requests

1. Fork the repository and create a feature branch.
2. Make your changes with clear, descriptive commit messages.
3. Ensure no sensitive data or temporary files are included.
4. Open a pull request with a clear description of the changes.

## Reporting Issues

Use the [GitHub issue tracker](https://github.com/focusgram/extension/issues) to report bugs or request features. Include:
- Your Chrome version
- The FocusGram version
- Steps to reproduce
- Expected vs. actual behavior
