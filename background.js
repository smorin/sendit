const DEFAULT_SETTINGS = {
  endpoint: 'http://localhost:3000/receive',
  method: 'POST',
  notifications: true
};

async function getSettings() {
  const result = await chrome.storage.sync.get(['endpoint', 'method', 'notifications']);
  return { ...DEFAULT_SETTINGS, ...result };
}

async function logToHistory(data, success, error = null) {
  const { history = [] } = await chrome.storage.local.get(['history']);
  const entry = {
    ...data,
    success,
    error: error ? error.toString() : null,
    sentAt: new Date().toISOString()
  };

  history.unshift(entry);
  if (history.length > 100) history.pop();

  await chrome.storage.local.set({ history });
}

function extractBaseDomain(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    const parts = hostname.split('.');

    if (parts.length >= 2) {
      return parts.slice(-2).join('.');
    }
    return hostname;
  } catch {
    return '';
  }
}

async function sendUrlToEndpoint(tab) {
  const settings = await getSettings();

  const data = {
    url: tab.url,
    title: tab.title || '',
    domain: new URL(tab.url).hostname,
    baseDomain: extractBaseDomain(tab.url),
    timestamp: new Date().toISOString()
  };

  try {
    let response;

    if (settings.method === 'GET') {
      const params = new URLSearchParams();
      Object.entries(data).forEach(([key, value]) => {
        params.append(key, value);
      });
      const urlWithParams = `${settings.endpoint}?${params.toString()}`;
      response = await fetch(urlWithParams);
    } else {
      response = await fetch(settings.endpoint, {
        method: settings.method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
    }

    const success = response.ok;
    await logToHistory(data, success, !success ? `HTTP ${response.status}` : null);

    if (settings.notifications) {
      if (success) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon48.png',
          title: 'URL Sent Successfully',
          message: `Sent: ${data.domain}`
        });
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    }

    return { success, data };
  } catch (error) {
    await logToHistory(data, false, error.message);

    if (settings.notifications) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icons/icon48.png',
        title: 'Failed to Send URL',
        message: error.message || 'Unknown error occurred'
      });
    }

    return { success: false, error: error.message };
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['endpoint', 'method', 'notifications'], (result) => {
    if (!result.endpoint) {
      chrome.storage.sync.set(DEFAULT_SETTINGS);
    }
  });

  chrome.contextMenus.create({
    id: 'send-url',
    title: 'Send URL to Endpoint',
    contexts: ['page', 'link']
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'send-url') {
    if (info.linkUrl) {
      const linkTab = { url: info.linkUrl, title: 'Link' };
      await sendUrlToEndpoint(linkTab);
    } else {
      await sendUrlToEndpoint(tab);
    }
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'send-url') {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab) {
      await sendUrlToEndpoint(tab);
    }
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'sendUrl') {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        const result = await sendUrlToEndpoint(tabs[0]);
        sendResponse(result);
      } else {
        sendResponse({ success: false, error: 'No active tab found' });
      }
    });
    return true;
  }

  if (request.action === 'testConnection') {
    fetch(request.endpoint, {
      method: request.method === 'GET' ? 'GET' : 'OPTIONS'
    })
    .then(response => {
      sendResponse({ success: response.ok, status: response.status });
    })
    .catch(error => {
      sendResponse({ success: false, error: error.message });
    });
    return true;
  }
});