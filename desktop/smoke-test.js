// Checks that a running copy of the app, started with --remote-debugging-port=9222, reached the
// game and shows the expected version. Usage: node smoke-test.js 0.2.4
const wanted = "v" + process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function shownVersion() {
  const pages = await (await fetch("http://127.0.0.1:9222/json")).json();
  const page = pages.find((p) => p.url === "game://yakovia/");
  if (!page) return null;
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const reply = new Promise((ok) => { ws.onmessage = (m) => ok(JSON.parse(m.data)); });
  ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression: 'document.getElementById("tver")?.textContent' } }));
  const { result } = await Promise.race([reply, sleep(5000).then(() => ({}))]);
  ws.close();
  return result?.result?.value;
}

(async () => {
  let shown;
  for (let i = 0; i < 45 && shown !== wanted; i++) {
    shown = await shownVersion().catch(() => null);
    await sleep(1000);
  }
  console.log(`Expected ${wanted}, the app shows ${shown}`);
  process.exit(shown === wanted ? 0 : 1);
})();
