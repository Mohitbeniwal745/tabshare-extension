// Utility: encode JSON to base64
function encodeTabs(tabs) {
  const json = JSON.stringify(tabs);
  return btoa(unescape(encodeURIComponent(json)));
}

// Utility: decode base64 link back to JSON
function decodeTabs(data) {
  try {
    const json = decodeURIComponent(escape(atob(data)));
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const importBox = document.getElementById('importBox');
  const openAllBtn = document.getElementById('openAllBtn');
  const openSelectedBtn = document.getElementById('openSelectedBtn');
  const confirmSelectionBtn = document.getElementById('confirmSelectionBtn');
  const checkboxesDiv = document.getElementById('checkboxes');
  const errorMsg = document.getElementById('errorMsg');

  const shareBtn = document.getElementById('shareBtn');
  const shareResult = document.getElementById('shareResult');
  const shareLink = document.getElementById('shareLink');
  const copyBtn = document.getElementById('copyBtn');
  const copyMsg = document.getElementById('copyMsg');

  // Handle "Generate Share Link"
  shareBtn.addEventListener('click', () => {
    chrome.tabs.query({currentWindow: true}, (tabs) => {
      const urls = tabs.map(t => ({title: t.title, url: t.url}));
      const encoded = encodeTabs(urls);
      const link = `tabshare://open?data=${encoded}`;
      shareLink.value = link;
      shareResult.classList.remove('hidden');
      copyMsg.textContent = '';
    });
  });

  // Copy to clipboard
  copyBtn.addEventListener('click', () => {
    shareLink.select();
    document.execCommand('copy');
    copyMsg.textContent = 'Copied!';
  });

  // Handle "Open All Tabs"
  openAllBtn.addEventListener('click', () => {
    const link = importBox.value.trim();
    if (!link.includes('data=')) {
      errorMsg.textContent = 'Invalid link';
      return;
    }
    errorMsg.textContent = '';
    const data = link.split('data=')[1];
    const tabs = decodeTabs(data);
    if (!tabs) {
      errorMsg.textContent = 'Could not parse tabs from link.';
      return;
    }
    tabs.forEach(tab => chrome.tabs.create({url: tab.url}));
  });

  // Handle "Open Selected Tabs"
  openSelectedBtn.addEventListener('click', () => {
    const link = importBox.value.trim();
    if (!link.includes('data=')) {
      errorMsg.textContent = 'Invalid link';
      return;
    }
    errorMsg.textContent = '';
    const data = link.split('data=')[1];
    const tabs = decodeTabs(data);
    if (!tabs) {
      errorMsg.textContent = 'Could not parse tabs.';
      return;
    }

    checkboxesDiv.innerHTML = '';
    tabs.forEach((tab, idx) => {
      const label = document.createElement('label');
      label.style.display = 'block';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = tab.url;
      label.appendChild(cb);
      label.appendChild(document.createTextNode(' ' + tab.title));
      checkboxesDiv.appendChild(label);
    });
    confirmSelectionBtn.classList.remove('hidden');
  });

  // Confirm selection opening
  confirmSelectionBtn.addEventListener('click', () => {
    const selected = Array.from(checkboxesDiv.querySelectorAll('input[type=checkbox]:checked'));
    selected.forEach(cb => chrome.tabs.create({url: cb.value}));
  });
});