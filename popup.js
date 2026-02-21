const urlsEl = document.getElementById("urls");
const openBtn = document.getElementById("openBtn");
const clearBtn = document.getElementById("clearBtn");
const statusEl = document.getElementById("status");
const dedupeEl = document.getElementById("dedupe");
const sanitizeEl = document.getElementById("sanitize");

function setStatus(msg) {
  statusEl.textContent = msg || "";
}

function normalizeUrl(raw, autoHttps) {
  let s = (raw || "").trim();
  if (!s) return null;

  s = s.replace(/^[<("'`]+|[>")'`,]+$/g, "").trim();

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(s);
  if (!hasScheme && autoHttps) s = "https://" + s;

  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

function parseUrls(text) {
  const lines = (text || "").split(/\r?\n/);
  const out = [];
  const bad = [];

  for (const line of lines) {
    const u = normalizeUrl(line, sanitizeEl.checked);
    if (u) out.push(u);
    else if (line.trim()) bad.push(line.trim());
  }

  let finalList = out;
  if (dedupeEl.checked) finalList = [...new Set(out)];

  return { finalList, badCount: bad.length };
}

openBtn.addEventListener("click", async () => {
  const { finalList, badCount } = parseUrls(urlsEl.value);

  if (!finalList.length) {
    setStatus("No valid URLs found.");
    return;
  }

  for (const url of finalList) {
    await chrome.tabs.create({ url, active: false });
  }

  const opened = finalList.length;
  const badMsg = badCount ? `, ignored ${badCount} invalid line(s)` : "";
  setStatus(`Opened ${opened} tab(s)${badMsg}.`);
});

clearBtn.addEventListener("click", () => {
  urlsEl.value = "";
  setStatus("");
  urlsEl.focus();
});

urlsEl.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") openBtn.click();
});

urlsEl.focus();
