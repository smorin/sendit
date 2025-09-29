document.addEventListener('DOMContentLoaded', async () => {
  const endpointInput = document.getElementById('endpoint');
  const methodSelect = document.getElementById('method');
  const notificationsCheckbox = document.getElementById('notifications');
  const saveBtn = document.getElementById('saveBtn');
  const testBtn = document.getElementById('testBtn');
  const testResult = document.getElementById('testResult');
  const historyList = document.getElementById('historyList');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  const totalSentSpan = document.getElementById('totalSent');
  const successRateSpan = document.getElementById('successRate');

  async function loadSettings() {
    const settings = await chrome.storage.sync.get(['endpoint', 'method', 'notifications']);

    endpointInput.value = settings.endpoint || 'http://localhost:3000/receive';
    methodSelect.value = settings.method || 'POST';
    notificationsCheckbox.checked = settings.notifications !== false;
  }

  async function saveSettings() {
    const settings = {
      endpoint: endpointInput.value,
      method: methodSelect.value,
      notifications: notificationsCheckbox.checked
    };

    await chrome.storage.sync.set(settings);

    saveBtn.textContent = '✓ Saved!';
    saveBtn.classList.add('save-success');

    setTimeout(() => {
      saveBtn.textContent = 'Save Settings';
      saveBtn.classList.remove('save-success');
    }, 2000);
  }

  async function testConnection() {
    const endpoint = endpointInput.value;
    const method = methodSelect.value;

    if (!endpoint) {
      showTestResult('Please enter an endpoint URL', false);
      return;
    }

    testBtn.disabled = true;
    testBtn.textContent = 'Testing...';

    chrome.runtime.sendMessage({
      action: 'testConnection',
      endpoint: endpoint,
      method: method
    }, (response) => {
      testBtn.disabled = false;
      testBtn.textContent = 'Test Connection';

      if (response.success) {
        showTestResult('✓ Connection successful!', true);
      } else {
        showTestResult(`✗ Connection failed: ${response.error || 'Unknown error'}`, false);
      }
    });
  }

  function showTestResult(message, success) {
    testResult.textContent = message;
    testResult.className = `test-result ${success ? 'success' : 'error'}`;
    testResult.style.display = 'block';

    setTimeout(() => {
      testResult.style.display = 'none';
    }, 5000);
  }

  async function loadHistory() {
    const { history = [] } = await chrome.storage.local.get(['history']);

    if (history.length === 0) {
      historyList.innerHTML = '<div class="empty-state">No URLs sent yet</div>';
      totalSentSpan.textContent = '0';
      successRateSpan.textContent = '0%';
      return;
    }

    const successCount = history.filter(item => item.success).length;
    const successRate = Math.round((successCount / history.length) * 100);

    totalSentSpan.textContent = history.length;
    successRateSpan.textContent = `${successRate}%`;

    historyList.innerHTML = history.map(item => {
      const date = new Date(item.sentAt);
      const dateStr = date.toLocaleDateString();
      const timeStr = date.toLocaleTimeString();
      const statusClass = item.success ? 'success' : 'error';
      const statusText = item.success ? 'Sent' : 'Failed';

      return `
        <div class="history-item ${statusClass}">
          <div class="history-item-header">
            <div class="history-domain">${item.domain}</div>
            <span class="history-status ${statusClass}">${statusText}</span>
          </div>
          <div class="history-details">
            ${item.title || 'No title'} • ${dateStr} ${timeStr}
            ${item.error ? `<br>Error: ${item.error}` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  async function clearHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
      await chrome.storage.local.set({ history: [] });
      await loadHistory();
    }
  }

  await loadSettings();
  await loadHistory();

  saveBtn.addEventListener('click', saveSettings);
  testBtn.addEventListener('click', testConnection);
  clearHistoryBtn.addEventListener('click', clearHistory);

  endpointInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveSettings();
    }
  });

  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.history) {
      loadHistory();
    }
  });
});