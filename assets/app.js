for (const box of document.querySelectorAll('[data-key]')) {
  const key = 'skyblock-knowledge-base.v1.' + box.dataset.key;
  try { box.checked = localStorage.getItem(key) === '1'; } catch {}
  box.addEventListener('change', () => {
    try { localStorage.setItem(key, box.checked ? '1' : '0'); } catch {}
  });
}
const query = document.querySelector('#query');
query?.addEventListener('input', () => {
  const term = query.value.trim().toLowerCase();
  const results = document.querySelector('#results');
  results.replaceChildren();
  if (!term) return;
  for (const item of entries.filter(item => (item.title+' '+item.terms).toLowerCase().includes(term))) {
    const link = document.createElement('a');
    link.className = 'row';
    link.href = item.url;
    link.textContent = item.title;
    results.append(link);
  }
  if (!results.childElementCount) results.textContent = 'No matching guides.';
});
