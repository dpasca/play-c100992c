// Saves the games on the device for use without Wi-Fi. Only works from a secure (https) address; from the Mac's address it does nothing.
if ('serviceWorker' in navigator && parent === window) {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    const check = () => { if (navigator.onLine && !document.hidden) reg.update().catch(() => {}); };
    addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
    setInterval(check, 10 * 60000);
  }).catch(() => {});
  navigator.serviceWorker.ready.then(() => { const v = document.getElementById('ver'); if (v) v.textContent += ' · saved on this iPad, works without Wi-Fi'; });
}
