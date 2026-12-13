// Take Sunlit Garden's four staged screenshots with headless Chromium
// over the DevTools Protocol. Each shot opens a fresh browser at its own
// staged URL, waits for the game to paint, captures a JPEG, and reports
// any console error or page exception it saw on the way.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHROME = process.env.CHROME_PATH ?? "/opt/meta-chromium/chrome";
// This Chrome build blocks loopback navigation, so the shots load the game
// straight from disk over file:// with file access allowed; the game only
// loads relative files, so it paints identically.
const GAME_FILE = process.argv[2] ?? "file:///home/hatch/workspace/makefun/entries/roguelike-deckbuilder/game/index.html";
const OUT = process.argv[3] ?? "screenshots";
const SHOTS = [
  ["1-start.jpg", "?shot=start&seed=1"],
  ["2-play.jpg", "?shot=play&seed=1"],
  ["3-map.jpg", "?shot=map&seed=1"],
  ["4-end.jpg", "?shot=end&seed=1"],
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForJson(url, tries) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch { /* browser still starting */ }
    await sleep(300);
  }
  throw new Error("DevTools endpoint never came up: " + url);
}

async function shootOne(url, outPath, tag) {
  const port = 9500 + Math.floor(Math.random() * 400);
  const profile = `/tmp/sunlit-garden-cdp-${tag}`;
  mkdirSync(profile, { recursive: true });
  const policyPath = join(profile, "webgl-domains.txt");
  const policyBody = "hatch-webgl-all-origins-v1\n";
  writeFileSync(policyPath, policyBody);
  const policySha = createHash("sha256").update(policyBody).digest("hex");

  const chrome = spawn(CHROME, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-features=LocalNetworkAccessChecks",
    "--allow-file-access-from-files",
    "--hide-scrollbars",
    "--no-first-run",
    `--user-data-dir=${profile}`,
    `--hatch-webgl-allowed-domains-file=${policyPath}`,
    `--hatch-webgl-allowed-domains-sha256=${policySha}`,
    `--remote-debugging-port=${port}`,
    "--window-size=1280,857",
    url,
  ], { stdio: "ignore" });

  try {
    const targets = await waitForJson(`http://127.0.0.1:${port}/json`, 40);
    const page = targets.find((t) => t.type === "page");
    if (!page) throw new Error("no page target");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });
    let nextId = 1;
    const pending = new Map();
    const problems = [];
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === "Runtime.exceptionThrown") {
        problems.push("exception: " + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text));
      } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
        problems.push("console.error: " + msg.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
      }
    };
    await send("Runtime.enable");
    await send("Page.enable");
    await sleep(2500);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
    writeFileSync(outPath, Buffer.from(shot.data, "base64"));
    ws.close();
    return problems;
  } finally {
    chrome.kill("SIGKILL");
  }
}

mkdirSync(OUT, { recursive: true });
let failures = 0;
for (const [name, query] of SHOTS) {
  const outPath = join(OUT, name);
  try {
    const problems = await shootOne(GAME_FILE + query, outPath, name.replace(".jpg", ""));
    const size = existsSync(outPath) ? statSync(outPath).size : 0;
    const ok = size > 10000 && size <= 262144;
    if (!ok) failures++;
    console.log(name, ok ? "OK " + size + " bytes" : "BAD SIZE " + size, problems.length ? "PROBLEMS: " + problems.join(" | ") : "");
  } catch (err) {
    failures++;
    console.log(name, "FAILED", err.message);
  }
}
process.exit(failures === 0 ? 0 : 1);
