chrome.runtime.onInstalled.addListener(async () => {
  const defaults = {
    focusgramEnabled: true,
    blockReels: true,
    blockExplore: true,
    blockSuggested: true,
    forceFollowing: true,
    monochrome: false,
    timerEnabled: false,
    timerMinutes: 5,
    timerDeadline: null
  };
  
  const result = await chrome.storage.sync.get(Object.keys(defaults));
  const updates = {};
  for (const key in defaults) {
    if (result[key] === undefined) {
      updates[key] = defaults[key];
    }
  }
  if (Object.keys(updates).length > 0) {
    await chrome.storage.sync.set(updates);
  }
});
