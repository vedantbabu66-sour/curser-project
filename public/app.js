const els = {
  editor: document.getElementById("editor"),
  preview: document.getElementById("preview"),
  status: document.getElementById("status"),
  save: document.getElementById("btn-save"),
  reset: document.getElementById("btn-reset"),
};

const DEFAULT_MARKDOWN = `# Live Markdown Preview

Start typing on the left, and see the **rendered HTML** on the right.

> Blockquotes are supported!

1. First item
2. Second item
`;

let renderTimer = null;
let saveTimer = null;
let lastSaved = "";

function setStatus(text, kind = "") {
  els.status.textContent = text;
  els.status.className = "status" + (kind ? ` ${kind}` : "");
}

async function render(markdown) {
  const res = await fetch("/api/render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ markdown }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "render failed");
  }
  const data = await res.json();
  els.preview.innerHTML = data.html;
  // Retrigger fade so updates feel alive.
  els.preview.style.animation = "none";
  // Force reflow
  void els.preview.offsetWidth;
  els.preview.style.animation = "";
}

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(async () => {
    try {
      await render(els.editor.value);
      if (els.editor.value !== lastSaved) {
        setStatus("unsaved");
      }
    } catch (err) {
      setStatus(err.message, "err");
    }
  }, 120);
}

async function save() {
  const content = els.editor.value;
  const res = await fetch("/api/document", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "save failed");
  }
  lastSaved = content;
  setStatus("saved", "ok");
}

function scheduleAutosave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await save();
    } catch (err) {
      setStatus(err.message, "err");
    }
  }, 900);
}

els.editor.addEventListener("input", () => {
  scheduleRender();
  scheduleAutosave();
});

els.save.addEventListener("click", async () => {
  try {
    await save();
  } catch (err) {
    setStatus(err.message, "err");
  }
});

els.reset.addEventListener("click", async () => {
  els.editor.value = DEFAULT_MARKDOWN;
  scheduleRender();
  try {
    await save();
  } catch (err) {
    setStatus(err.message, "err");
  }
});

async function init() {
  try {
    const health = await fetch("/api/health");
    if (!health.ok) throw new Error("API unavailable");

    const docRes = await fetch("/api/document");
    if (!docRes.ok) throw new Error("failed to load document");
    const doc = await docRes.json();
    els.editor.value = typeof doc.content === "string" ? doc.content : DEFAULT_MARKDOWN;
    lastSaved = els.editor.value;
    await render(els.editor.value);
    setStatus("connected", "ok");
  } catch (err) {
    els.editor.value = DEFAULT_MARKDOWN;
    els.preview.innerHTML = `<p><em>${err.message}</em></p>`;
    setStatus(err.message, "err");
  }
}

init();
