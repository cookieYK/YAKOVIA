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
