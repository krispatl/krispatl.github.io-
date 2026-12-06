(() => {
  const button = document.getElementById('share-button');
  const status = document.getElementById('share-status');
  const url = 'https://www.krispilcher.com/links.html';
  if (!navigator.share && !navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Kris Pilcher — Links & Contact', url });
      else { await navigator.clipboard.writeText(url); status.textContent = 'Link copied.'; }
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Copy this link: ' + url;
    }
  });
})();
