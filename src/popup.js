document.addEventListener('DOMContentLoaded', async () => {
  // Elements
  const masterToggle = document.getElementById('focusgramToggle');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  
  const subToggles = {
    blockReels: { el: document.getElementById('toggleReels'), item: document.getElementById('itemReels') },
    blockExplore: { el: document.getElementById('toggleExplore'), item: document.getElementById('itemExplore') },
    blockSuggested: { el: document.getElementById('toggleSuggested'), item: document.getElementById('itemSuggested') },
    forceFollowing: { el: document.getElementById('toggleFollowing'), item: document.getElementById('itemFollowing') },
    monochrome: { el: document.getElementById('toggleMonochrome'), item: document.getElementById('itemMonochrome') }
  };

  const timerInput = document.getElementById('timerInput');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerStartBtn = document.getElementById('timerStartBtn');
  const timerPauseBtn = document.getElementById('timerPauseBtn');
  const timerResetBtn = document.getElementById('timerResetBtn');
  let timerUiInterval = null;

  function formatTime(totalSeconds) {
    const m = Math.floor(Math.max(0, totalSeconds) / 60);
    const s = Math.max(0, totalSeconds) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function refreshTimerDisplay() {
    const data = await chrome.storage.local.get(['timerEnabled', 'timerDeadline']);
    let text = '--:--';
    if (data.timerEnabled && data.timerDeadline) {
      const remaining = Math.ceil((data.timerDeadline - Date.now()) / 1000);
      text = formatTime(remaining > 0 ? remaining : 0);
    }
    timerDisplay.textContent = text;
  }

  function startTimerUi() {
    stopTimerUi();
    timerUiInterval = setInterval(refreshTimerDisplay, 1000);
    refreshTimerDisplay();
  }

  function stopTimerUi() {
    if (timerUiInterval) {
      clearInterval(timerUiInterval);
      timerUiInterval = null;
    }
  }

  // Load current options from storage
  const keys = ['focusgramEnabled', ...Object.keys(subToggles)];
  const result = await chrome.storage.sync.get(keys);
  
  const isMasterEnabled = result.focusgramEnabled !== false;
  masterToggle.checked = isMasterEnabled;
  updateMasterStatusUI(isMasterEnabled);

  // Initialize sub-toggles
  for (const key in subToggles) {
    const isSubEnabled = result[key] !== false;
    subToggles[key].el.checked = isSubEnabled;
    
    subToggles[key].el.addEventListener('change', async () => {
      await chrome.storage.sync.set({ [key]: subToggles[key].el.checked });
    });
  }

  // Handle Master toggle changes
  masterToggle.addEventListener('change', async () => {
    const newState = masterToggle.checked;
    await chrome.storage.sync.set({ focusgramEnabled: newState });
    updateMasterStatusUI(newState);
  });

  // UI state updater
  function updateMasterStatusUI(enabled) {
    if (enabled) {
      statusDot.classList.add('active');
      statusText.textContent = 'Filtering Active';
      statusText.style.color = '#10b981';
      
      for (const key in subToggles) {
        subToggles[key].item.classList.remove('disabled');
        subToggles[key].el.disabled = false;
      }
    } else {
      statusDot.classList.remove('active');
      statusText.textContent = 'Filtering Paused';
      statusText.style.color = '#9ca3af';
      
      for (const key in subToggles) {
        subToggles[key].item.classList.add('disabled');
        subToggles[key].el.disabled = true;
      }
    }
  }

  // Timer initialization
  const initialTimerState = await chrome.storage.local.get(['timerMinutes', 'timerDeadline']);
  if (initialTimerState.timerMinutes) {
    timerInput.value = String(initialTimerState.timerMinutes);
  }

  async function getMinutesInput() {
    let val = parseInt(timerInput.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 480) val = 480;
    timerInput.value = val;
    return val;
  }

  timerStartBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(['timerEnabled', 'timerDeadline']);
    if (data.timerEnabled && data.timerDeadline) {
      return;
    }
    if (!data.timerEnabled && data.timerDeadline) {
      const remaining = Math.ceil((data.timerDeadline - Date.now()) / 1000);
      if (remaining > 0) {
        await chrome.storage.local.set({ timerEnabled: true, timerDeadline: data.timerDeadline });
        startTimerUi();
        return;
      }
    }
    const minutes = await getMinutesInput();
    const deadline = Date.now() + minutes * 60 * 1000;
    await chrome.storage.local.set({ timerEnabled: true, timerMinutes: minutes, timerDeadline: deadline });
    startTimerUi();
  });

  timerPauseBtn.addEventListener('click', async () => {
    const data = await chrome.storage.local.get(['timerEnabled', 'timerDeadline']);
    if (!data.timerEnabled || !data.timerDeadline) return;
    const remaining = Math.ceil((data.timerDeadline - Date.now()) / 1000);
    const newDeadline = Date.now() + Math.max(remaining, 0) * 1000;
    await chrome.storage.local.set({ timerEnabled: false, timerDeadline: newDeadline });
    timerDisplay.textContent = formatTime(Math.max(remaining, 0));
    stopTimerUi();
  });

  timerResetBtn.addEventListener('click', async () => {
    await chrome.storage.local.set({ timerEnabled: false, timerMinutes: null, timerDeadline: null });
    timerDisplay.textContent = '--:--';
    stopTimerUi();
  });

  timerInput.addEventListener('change', getMinutesInput);

  startTimerUi();
});
