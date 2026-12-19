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
  const data = await chrome.storage.sync.get(SETTINGS_KEY);
  const settings = data[SETTINGS_KEY] || {};
  const text = settings.definitionFirst === true ? `${message.text} +definition` : message.text;

  switch (message?.type) {
    case 'google-search':
      await openTab(GOOGLE_SEARCH_URL + encodeURIComponent(text), settings);
      return;
    case 'bing-search':
      await openTab(BING_SEARCH_URL + encodeURIComponent(text) + '&ensearch=1&setlang=en', settings);
      return;
    case 'ask-gemini':
      await openTab(GEMINI_URL + encodeURIComponent(message.text), settings);
      return;
  }
}

async function openTab(url, settings) {
  const openInBackground = settings.openInBackground !== false;
  return chrome.tabs.create({ url, active: !openInBackground });
}

chrome.action.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
