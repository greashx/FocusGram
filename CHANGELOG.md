# Changelog

All notable changes to **FocusGram** will be documented in this file.

## [1.1.0] — 2026-07-31

### Added
- **Monochrome Mode**: Optional grayscale filter overlay for a distraction-free, distraction-reduced browsing experience. Toggle on/off from the popup dashboard.

## [1.0.0] — 2026-07-31

### Added
- Initial release of FocusGram Chrome Extension.
- **Hide Reels & Videos**: Blocks Reels navigation links, video posts, and auto-redirects `/reels/` back to the home feed.
- **Hide Explore Grid**: Removes Explore navigation links and redirects `/explore/` pages to the chronological feed.
- **Hide Suggested Content**: Removes "Suggested for you" rows, sidebar recommendations, trending widgets, and discovery blocks.
- **Force Following Feed**: Automatically redirects the algorithmic home feed to the chronological "Following" tab.
- **Granular Toggle Controls**: Independent on/off switches for each filtering category via the popup dashboard.
- **Master Enable/Disable**: A single master toggle to pause or resume all filtering without losing individual settings.
- **SPA-Aware Navigation**: MutationObserver-based URL change detection handles Instagram's single-page-app navigation.
- **Flicker-Free Hiding**: CSS rules injected at `document_start` prevent content from flashing before being hidden.
- **Premium Dark Theme Popup**: Modern, dark-themed popup UI with animated toggles, status indicator, and glassmorphism accents.
- **Privacy-First Design**: No data collection, no network requests, no tracking — all processing is local.
