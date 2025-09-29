document.addEventListener('DOMContentLoaded', async () => {
  const sendBtn = document.getElementById('sendBtn');
  const currentUrlDiv = document.getElementById('currentUrl');
  const historyList = document.getElementById('historyList');
  const optionsLink = document.getElementById('optionsLink');
  const historyLink = document.getElementById('historyLink');

  async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  async function loadHistory() {
    const { history = [] } = await chrome.storage.local.get(['history']);

    if (history.length === 0) {
      historyList.innerHTML = '<div class="empty-state">No URLs sent yet</div>';
      return;
    }

    const recentHistory = history.slice(0, 5);
    historyList.innerHTML = recentHistory.map(item => {
      const time = new Date(item.sentAt).toLocaleTimeString();
      const statusClass = item.success ? 'success' : 'error';

      return `
        <div class="history-item ${statusClass}">
          <div class="history-domain">${item.domain}</div>
          <div class="history-time">${time} - ${item.success ? 'Sent' : 'Failed'}</div>
        </div>
      `;
    }).join('');
  }

  const tab = await getCurrentTab();
  currentUrlDiv.textContent = tab.url;

  await loadHistory();

  sendBtn.addEventListener('click', async () => {
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';

    chrome.runtime.sendMessage({ action: 'sendUrl' }, async (response) => {
      if (response.success) {
        sendBtn.textContent = '✓ Sent!';
        sendBtn.classList.add('success-animation');
        await loadHistory();

        setTimeout(() => {
          sendBtn.innerHTML = '<span class="btn-icon">↗</span> Send Current URL';
          sendBtn.disabled = false;
          sendBtn.classList.remove('success-animation');
        }, 2000);
      } else {
        sendBtn.textContent = '✗ Failed';

        setTimeout(() => {
          sendBtn.innerHTML = '<span class="btn-icon">↗</span> Send Current URL';
          sendBtn.disabled = false;
        }, 2000);
      }
    });
  });

  optionsLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  historyLink.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
});