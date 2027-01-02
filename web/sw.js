// Yakovia __VERSION__. Keeps the whole game on the device, so it opens fast and works without internet.
// A new version is fetched in the background and only takes over as a complete set, never half old and half new.
const FILES = {/*FILES*/}, STORE = "yakovia";
const key = name => new URL(name + "?" + FILES[name], registration.scope).href;

async function fetchAll() {
  const store = await caches.open(STORE);
  await Promise.all(Object.keys(FILES).map(async name => {
    if (await store.match(key(name))) return; // unchanged since the last version
    const answer = await fetch(new URL(name, registration.scope), { cache: "no-cache" });
    if (!answer.ok) throw new Error(name + " " + answer.status);
    const body = await answer.arrayBuffer(), hash = new Uint8Array(await crypto.subtle.digest("SHA-256", body));
    // Just after an update the server can still hand out an old file. Then this gives up and tries again later.
    if (!Array.from(hash, b => b.toString(16).padStart(2, "0")).join("").startsWith(FILES[name])) throw new Error(name + " is from another version");
    await store.put(key(name), new Response(body, { headers: { "Content-Type": answer.headers.get("Content-Type") || "" } }));
  }));
}
async function tidy() {
  const store = await caches.open(STORE), keep = new Set(Object.keys(FILES).map(key));
  for (const old of await store.keys()) if (!keep.has(old.url)) await store.delete(old);
}
addEventListener("install", e => e.waitUntil(fetchAll()));
addEventListener("activate", e => e.waitUntil(tidy().then(() => clients.claim())));
addEventListener("message", e => { if (e.data === "update") skipWaiting(); });
addEventListener("fetch", e => {
  const url = new URL(e.request.url), scope = registration.scope;
  if (e.request.method !== "GET" || !(url.origin + url.pathname).startsWith(scope)) return;
  const name = (url.origin + url.pathname).slice(scope.length) || "index.html";
  if (!Object.hasOwn(FILES, name)) return;
  e.respondWith(caches.open(STORE).then(s => s.match(key(name))).then(kept => kept || fetch(e.request)));
});

// ---- a new version is out: only for people who asked to be told (web.js and server/src/bell.js) ----
addEventListener("push", e => e.waitUntil((async () => {
  // a test the player asked for a moment ago (web.js leaves the time here)
  let n = {}, test = false;
  try { const c = await caches.open("yakovia-bell"), t = await c.match("test"); if (t) { test = Date.now() - await t.text() < 60000; await c.delete("test"); } } catch {}
  if (test) return registration.showNotification("Yakovia", { body: "It works! This is where you'll hear about new updates.", tag: "test", icon: new URL("icon-180.png", scope_()).href, badge: new URL("icon-180.png", scope_()).href });
  try { n = await (await fetch(new URL("news.json?" + Date.now(), scope_()), { cache: "no-store" })).json(); } catch {}
  await registration.showNotification(n.version ? "Yakovia " + n.version + " is out" : "Yakovia has a new update", {
    body: n.news || "Open the game to get it.", tag: "update", icon: new URL("icon-180.png", scope_()).href, badge: new URL("icon-180.png", scope_()).href });
  await registration.update().catch(() => {}); // so it is ready by the time they open the game
})()));
const scope_ = () => registration.scope;
addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { const open = l.find(c => c.url.startsWith(scope_())); return open ? open.focus() : clients.openWindow(scope_()); }));
});
