# FocusGram

FocusGram is a modern, privacy-focused Chrome Extension designed to declutter Instagram Web, helping you reclaim your attention by disabling algorithmic content, explore grids, and suggested posts, forcing a pure chronological feed of only accounts you explicitly follow.

---

## Features

- **Remove Reels & Infinite Video**: Hides all Reels elements from the navigation bar, stories tray, profiles, and feeds. Auto-redirects `/reels/` URL loops back home.
- **Hide Explore Grid**: Blocks addictive recommendations by hiding the Explore navigation links and redirecting direct requests to `/explore/` back to the chronological feed.
- **Mute Suggested Accounts & Posts**: Hides "Suggested for you" cards, trending widgets, profile discovery blocks, and sponsored recommendation rows.
- **Force Chronological Following Feed**: Automatically switches your main home feed from "For You" (algorithmic) to "Following" (chronological).
- **Monochrome Mode**: Applies a grayscale filter to the entire page for a distraction-free, minimal viewing experience.
- **Sleek Popup Dashboard**: A modern, dark-theme control panel allowing you to toggle each feature independently.

---

## Local Installation (Unpacked)

1. Clone or download this repository.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** using the toggle in the top-right corner.
4. Click **Load unpacked** in the top-left corner.
5. Select the root folder of this project (containing `manifest.json`).
6. FocusGram will appear in your extensions list. Pin it to your toolbar for easy access!

---

## Chrome Web Store Submission Guide

To publish FocusGram on the Chrome Web Store, package the files into a ZIP archive and fill out the Developer Dashboard fields as follows:

### 1. Store Metadata
- **Product Name**: `FocusGram — Instagram Feed & Reels Filter`
- **Detailed Description**:
  ```text
Take control of your social media experience. FocusGram is a clean, minimal utility that filters out algorithmic noise, reels doomscrolling, and recommended distractions on Instagram Web.

Choose exactly what you want to block using the popup dashboard:
- Block Reels navigation, stories, and feed posts
- Redirect Explore pages to prevent endless scrolling
- Remove "Suggested accounts" and recommended grid items
- Automatically load the chronological "Following" feed instead of the algorithmic home feed
- Optional grayscale monochrome overlay for a distraction-free feed

Enjoy a simple, productive interface showing only content from creators you actively choose to follow. No ads/reels tracking, zero bloat, and highly performant.
  ```
- **Category**: `Productivity` or `Social & Communication`

### 2. Graphic Assets Checklist
- **Icon**: `icons/icon128.png` (provided in the repository)
- **Store Screenshots**: At least 1 screenshot showing the clean feed or the popup. Recommended size: `1280x800` or `640x400`.
- **Promo Tile**: 1 image size `440x280` representing the brand.

### 3. Privacy Policy (Mandatory)
Since FocusGram interacts with `instagram.com` DOM content, Google requires a Privacy Policy link and a Single Purpose Description.
- **Single Purpose Description**: `FocusGram filters algorithmic recommendations, Reels, and suggested feeds on Instagram Web to enhance user focus and productivity.`
- **Data Usage Declaration**: Check **"No Data Collection"**. The extension runs entirely locally in the user's browser, stores settings inside local browser storage (`chrome.storage.sync`), and does not transmit any user data or browsing behavior to external servers.

---

## License

This project is licensed under the MIT License.
