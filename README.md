# FocusGram

FocusGram is a modern, privacy-focused Web Extension designed to declutter Instagram Web, helping you reclaim your attention by disabling algorithmic content, explore grids, and suggested posts, forcing a pure chronological feed of only accounts you explicitly follow.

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

## 3Privacy Policy (Mandatory)
- **Data Usage Declaration**: **"No Data Collection"**. The extension runs entirely locally in the user's browser, stores settings inside local browser storage (`chrome.storage.sync`), and does not transmit any user data or browsing behavior to external servers.

---

## License

This project is licensed under the MIT License.
