const GOOGLE_SEARCH_URL = 'https://www.google.com/search?q=';
const BING_SEARCH_URL = 'https://cn.bing.com/search?q=';
const GEMINI_URL = 'https://gemini.google.com/app?q=';
const SETTINGS_KEY = 'settings';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message)
    .then(() => sendResponse({ ok: true }))
    .catch((error) => {
      console.warn('[Google Quick Search]', error);
      sendResponse({ ok: false, error: String(error?.message || error) });
    });
  return true;
});

async function handleMessage(message) {
  switch (message?.type) {
    case 'google-search':
      await openTab(GOOGLE_SEARCH_URL + encodeURIComponent(message.text));
      return;
    case 'bing-search':
      await openTab(BING_SEARCH_URL + encodeURIComponent(message.text) + '&ensearch=1&setlang=en');
      return;
    case 'ask-gemini':
      await openTab(GEMINI_URL + encodeURIComponent(message.text));
      return;
  }
}

async function openTab(url) {
  const data = await chrome.storage.sync.get(SETTINGS_KEY);
  const openInBackground = data[SETTINGS_KEY]?.openInBackground !== false;
  return chrome.tabs.create({ url, active: !openInBackground });
}

chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
