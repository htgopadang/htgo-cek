// HTGO Admin: tampilan aplikasi disimpan di HP supaya terbuka instan (juga saat sinyal lemah).
// Data order tetap diambil langsung dari server (tidak disimpan di sini).
const VERSI = 'htgo-admin-v2';
const FILE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x !== VERSI).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // API Google tidak disentuh
  if (url.searchParams.has('cekversi')) return;   // cek versi selalu langsung ke server
  // Tampilkan versi tersimpan langsung, sambil mengambil versi terbaru untuk pembukaan berikutnya.
  e.respondWith(caches.open(VERSI).then(async c => {
    const lama = await c.match(e.request, { ignoreSearch: true });
    const baru = fetch(e.request).then(res => {
      if (res && res.ok) c.put(e.request, res.clone());
      return res;
    }).catch(() => lama);
    return lama || baru;
  }));
});
