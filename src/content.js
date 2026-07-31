/* ============================================
    FocusGram — content.js
    Handles: SPA URL monitoring, DOM cleanup,
    MutationObserver, dynamic body classes,
    granular toggle states, focus timer, and
    page wipe overlay.
    ============================================ */

(() => {
  'use strict';

  // Configurable options
  const options = {
    focusgramEnabled: true,
    blockReels: true,
    blockExplore: true,
    blockSuggested: true,
    forceFollowing: true,
    monochrome: false
  };

  const timerKeys = ['timerEnabled', 'timerMinutes', 'timerDeadline'];

  let observer = null;
  let lastUrl = window.location.href;
  let timerInterval = null;
  const DEBOUNCE_MS = 100;

  // ========================
  // STORAGE / STATE LOADER
  // ========================
  async function loadState() {
    const keys = Object.keys(options);
    const result = await chrome.storage.sync.get(keys);
    
    for (const key of keys) {
      options[key] = result[key] !== false;
    }

    updateHtmlClasses();

    if (options.focusgramEnabled) {
      startObserving();
      handleUrlChange();
      cleanup();
    } else {
      stopObserving();
      restoreAll();
    }

    await syncTimerStateFromStorage();
  }

  // Update dynamic classes on the <html> element for CSS scoping
  function updateHtmlClasses() {
    const docEl = document.documentElement;
    if (!docEl) return;
    
    docEl.classList.toggle('focusgram-active', options.focusgramEnabled);
    docEl.classList.toggle('focusgram-block-reels', options.focusgramEnabled && options.blockReels);
    docEl.classList.toggle('focusgram-block-explore', options.focusgramEnabled && options.blockExplore);
    docEl.classList.toggle('focusgram-block-suggested', options.focusgramEnabled && options.blockSuggested);
    docEl.classList.toggle('focusgram-monochrome', options.focusgramEnabled && options.monochrome);
  }

  async function syncTimerStateFromStorage() {
    if (!chrome?.storage?.local) return;
    const data = await chrome.storage.local.get(timerKeys);
    const enabled = data.timerEnabled === true;
    const deadline = data.timerDeadline;
    if (enabled && deadline) {
      const remaining = Math.ceil((deadline - Date.now()) / 1000);
      if (remaining > 0) {
        removeTimerOverlay();
        startTimer();
      } else {
        stopTimer();
        applyTimerExpiredState();
      }
    } else {
      stopTimer();
      removeTimerOverlay();
    }
  }

  chrome.storage.onChanged.addListener((changes) => {
    let changed = false;
    for (const key in changes) {
      if (key in options) {
        options[key] = changes[key].newValue !== false;
        changed = true;
      }
    }
    
    if (changed) {
      updateHtmlClasses();
      if (options.focusgramEnabled) {
        startObserving();
        restoreAll();
        handleUrlChange();
        cleanup();
      } else {
        stopObserving();
        restoreAll();
      }
    }
  });

  if (chrome.storage.local) {
    chrome.storage.local.onChanged.addListener((changes) => {
      let timerChanged = false;
      for (const key in changes) {
        if (timerKeys.indexOf(key) >= 0) {
          timerChanged = true;
        }
      }
      if (timerChanged) {
        syncTimerStateFromStorage();
      }
    });
  }

  // ========================
  // URL MONITORING (SPA REACTION)
  // ========================
  function isHomeFeed() {
    const path = window.location.pathname;
    const search = window.location.search;
    const onHomePath = path === '/' || path === '/home';
    const notFollowing = !search.includes('variant=following');
    return onHomePath && notFollowing;
  }

  function isExploreOrReels() {
    const path = window.location.pathname;
    const onReels = path === '/reels' || path === '/reels/' || path.startsWith('/reels/');
    const onExplore = path === '/explore' || path === '/explore/' || path.startsWith('/explore/');
    return { onReels, onExplore };
  }

  function handleUrlChange() {
    if (!options.focusgramEnabled) return;

    // 1. Force Following Feed redirection
    if (options.forceFollowing && isHomeFeed()) {
      navigateToFollowing();
      return;
    }

    // 2. Block/Redirect Explore and Reels
    const { onReels, onExplore } = isExploreOrReels();
    if ((options.blockReels && onReels) || (options.blockExplore && onExplore)) {
      redirectToHome();
      return;
    }

    cleanup();
  }

  function navigateToFollowing() {
    const url = new URL(window.location.href);
    url.pathname = '/';
    url.search = 'variant=following';
    window.location.href = url.toString();
  }

  function redirectToHome() {
    const url = new URL(window.location.href);
    url.pathname = '/';
    if (options.forceFollowing) {
      url.search = 'variant=following';
    } else {
      url.search = '';
    }
    window.location.href = url.toString();
  }

  // ========================
  // MUTATION OBSERVER
  // ========================
  function startObserving() {
    if (observer) return;
    
    // We observe document.documentElement because document.body is null at document_start
    observer = new MutationObserver(debounce(handleMutations, DEBOUNCE_MS));
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  function stopObserving() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function debounce(fn, wait) {
    let timeout;
    return function (...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function handleMutations() {
    if (!options.focusgramEnabled) return;
    
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      handleUrlChange();
    }
  }

  // ========================
  // DOM CLEANUP
  // ========================
  function cleanup() {
    if (!options.focusgramEnabled) return;

    if (options.blockReels) {
      hideReels();
    }
    if (options.blockExplore) {
      hideExploreLinks();
    }
    if (options.blockSuggested) {
      hideSuggested();
      hideRecommended();
    }
    
    // General popup/overlay cleanup
    hideAlgorithmicPopups();
  }

  // ---- REELS ----
  function hideReels() {
    queryAndHide('a[href="/reels/"], a[href="/reels"]');
    queryAndHide('a[href$="/reels/"], a[href$="/reels"]');
    queryAndHide('a[href*="/explore/reels/"]');
    queryAndHide('[aria-label="Reels"]');
    queryAndHide('svg[aria-label="Reels"]');
    queryAndHide('[data-visualcompletion="media-vc-image"][aria-label*="Reels"]');
    queryAndHide('[role="menuitem"] a[href*="/reel/"]');
  }

  // ---- SUGGESTED ACCOUNTS ----
  function hideSuggested() {
    queryAndHide('[aria-label*="Suggested for you"]');
    queryAndHide('[aria-label*="Suggested accounts"]');
    queryAndHide('[aria-label*="Who to follow"]');
    queryAndHide('[data-testid*="suggested"]');
    queryAndHide('[aria-label*="Discover accounts"]');
    queryAndHide('[aria-label*="You might like"]');
    queryAndHide('aside [aria-label*="Suggested"]');
    queryAndHide('aside [aria-label*="Trending"]');
  }

  // ---- RECOMMENDED POSTS ----
  function hideRecommended() {
    queryAndHide('[aria-label*="Recommended for you"]');
    queryAndHide('[aria-label*="Posts you may like"]');
    queryAndHide('[aria-label*="Explore similar accounts"]');
    queryAndHide('[aria-label*="More like this"]');
    queryAndHide('[data-testid*="recommendations"]');
    queryAndHide('[data-testid*="suggested"]');

    const sidebars = document.querySelectorAll('aside, [role="complementary"]');
    for (let i = 0; i < sidebars.length; i++) {
      const sidebar = sidebars[i];
      const header = sidebar.querySelector('h2, [role="heading"]');
      if (header && /recommended|suggested|you may like|explore|who to follow|discover/i.test(header.textContent || '')) {
        sidebar.style.setProperty('display', 'none', 'important');
      }
    }
  }

  // ---- EXPLORE LINKS ----
  function hideExploreLinks() {
    queryAndHide('a[href*="/explore/"]');
    queryAndHide('[aria-label*="Explore"]');
  }

  // ---- ALGORITHMIC POPUPS ----
  function hideAlgorithmicPopups() {
    queryAndHide('[role="dialog"] [aria-label*="Turn on"]');
    queryAndHide('[role="dialog"] [aria-label*="Notifications"]');
    queryAndHide('dialog [aria-label*="Notifications"]');
    queryAndHide('[role="dialog"] [aria-label*="Add"]');
  }

  // ---- UTILITY ----
  function queryAndHide(selector) {
    try {
      const elements = document.querySelectorAll(selector);
      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        if (el.style && el.style.display !== 'none') {
          el.dataset.focusgramHidden = 'true';
          el.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (e) {
      console.warn('[FocusGram] queryAndHide error:', selector, e);
    }
  }

  function restoreAll() {
    const elements = document.querySelectorAll('[data-focusgram-hidden="true"]');
    for (let i = 0; i < elements.length; i++) {
      elements[i].style.removeProperty('display');
      elements[i].removeAttribute('data-focusgram-hidden');
    }
  }

  // ========================
  // FOCUS TIMER
  // ========================
  let wipeOverlay = null;

  function getWipeOverlay() {
    if (!wipeOverlay) {
      wipeOverlay = document.createElement('div');
      wipeOverlay.id = 'focusgram-timer-overlay';
      wipeOverlay.innerHTML = `
        <div class="timer-expired-content">
          <h1>Time's Up</h1>
          <p class="timer-expired-sub">Focus on your task.</p>
        </div>
      `;
    }
    return wipeOverlay;
  }

  function ensureOverlayInBody(overlay) {
    if (document.body && !document.body.contains(overlay)) {
      document.body.appendChild(overlay);
    }
    if (!document.body && document.documentElement && !document.documentElement.contains(overlay)) {
      document.documentElement.appendChild(overlay);
    }
  }

  async function applyTimerExpiredState() {
    const overlay = getWipeOverlay();
    overlay.style.display = 'flex';
    ensureOverlayInBody(overlay);
    document.documentElement.classList.add('focusgram-timer-active');
  }

  async function removeTimerOverlay() {
    if (wipeOverlay && wipeOverlay.parentNode) {
      wipeOverlay.parentNode.removeChild(wipeOverlay);
    }
    wipeOverlay = null;
    document.documentElement.classList.remove('focusgram-timer-active');
    removeTimerWidget();
  }

  async function tickTimer() {
    if (!chrome?.storage?.local) return;
    const data = await chrome.storage.local.get(timerKeys);
    if (!data.timerEnabled || !data.timerDeadline) {
      stopTimer();
      removeTimerWidget();
      return;
    }
    const remaining = Math.ceil((data.timerDeadline - Date.now()) / 1000);
    if (remaining <= 0) {
      stopTimer();
      removeTimerWidget();
      applyTimerExpiredState();
    }
  }

  function startTimer() {
    stopTimer();
    createTimerWidget();
    updateTimerWidget();
    timerInterval = setInterval(() => {
      tickTimer();
      updateTimerWidget();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  // ========================
  // FLOATING TIMER WIDGET
  // ========================
  let timerWidget = null;
  let widgetDragging = false;
  let widgetDragOffsetX = 0;
  let widgetDragOffsetY = 0;
  let widgetMouseMoveHandler = null;
  let widgetMouseUpHandler = null;

  function createTimerWidget() {
    if (timerWidget) return;
    timerWidget = document.createElement('div');
    timerWidget.id = 'focusgram-timer-widget';
    timerWidget.innerHTML = `
      <div class="timer-widget-header">
        <span class="timer-widget-title">Focus Timer</span>
        <span class="timer-widget-close" id="timerWidgetClose">x</span>
      </div>
      <div class="timer-widget-body">
        <span class="timer-widget-time" id="timerWidgetTime">05:00</span>
      </div>
    `;
    timerWidget.style.position = 'fixed';
    timerWidget.style.top = '20px';
    timerWidget.style.right = '20px';
    timerWidget.style.zIndex = '10000';
    ensureOverlayInBody(timerWidget);

    const header = timerWidget.querySelector('.timer-widget-header');
    header.addEventListener('mousedown', (e) => {
      widgetDragging = true;
      const rect = timerWidget.getBoundingClientRect();
      widgetDragOffsetX = e.clientX - rect.left;
      widgetDragOffsetY = e.clientY - rect.top;
      e.preventDefault();
    });

    widgetMouseMoveHandler = (e) => {
      if (!widgetDragging) return;
      const x = e.clientX - widgetDragOffsetX;
      const y = e.clientY - widgetDragOffsetY;
      timerWidget.style.left = x + 'px';
      timerWidget.style.top = y + 'px';
      timerWidget.style.right = 'auto';
    };

    widgetMouseUpHandler = () => {
      widgetDragging = false;
    };

    document.addEventListener('mousemove', widgetMouseMoveHandler);
    document.addEventListener('mouseup', widgetMouseUpHandler);

    timerWidget.querySelector('#timerWidgetClose').addEventListener('click', async () => {
      await chrome.storage.local.set({ timerEnabled: false, timerDeadline: null });
      removeTimerWidget();
    });
  }

  function updateTimerWidget() {
    if (!timerWidget) return;
    if (!document.body || !document.body.contains(timerWidget)) {
      removeTimerWidget();
      return;
    }
    const timeEl = timerWidget.querySelector('#timerWidgetTime');
    if (!timeEl) return;
    chrome.storage.local.get(timerKeys).then((data) => {
      if (!data.timerEnabled || !data.timerDeadline) {
        timeEl.textContent = '--:--';
        return;
      }
      const remaining = Math.ceil((data.timerDeadline - Date.now()) / 1000);
      if (remaining > 0) {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        timeEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      } else {
        timeEl.textContent = '00:00';
      }
    });
  }

  function removeTimerWidget() {
    if (timerWidget && timerWidget.parentNode) {
      timerWidget.parentNode.removeChild(timerWidget);
    }
    timerWidget = null;
    widgetDragging = false;
    if (widgetMouseMoveHandler) {
      document.removeEventListener('mousemove', widgetMouseMoveHandler);
      widgetMouseMoveHandler = null;
    }
    if (widgetMouseUpHandler) {
      document.removeEventListener('mouseup', widgetMouseUpHandler);
      widgetMouseUpHandler = null;
    }
  }

  // ========================
  // INIT
  // ========================
  loadState();

  // Handle immediate page checks
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    handleUrlChange();
  }
})();
