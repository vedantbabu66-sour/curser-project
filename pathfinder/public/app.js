(() => {
  const statusEl = document.getElementById("status");
  const labEl = document.getElementById("lab");
  const counterEl = document.getElementById("counter");
  const echoInput = document.getElementById("echo-input");
  const echoText = document.getElementById("echo-text");
  const stepLabel = document.getElementById("step-label");
  const steps = Array.from(document.querySelectorAll("#steps li"));
  const themeBtn = document.getElementById("btn-theme");
  const btnBack = document.getElementById("btn-back");
  const btnNext = document.getElementById("btn-next");

  let state = {
    counter: 0,
    echo: "",
    step: 1,
    theme: "forest",
    lastAction: "ready",
  };
  let persistTimer = null;
  let started = false;

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function render() {
    document.body.dataset.theme = state.theme;
    counterEl.textContent = String(state.counter);
    echoInput.value = state.echo;
    echoText.textContent = state.echo || "—";
    stepLabel.textContent = `${state.step} / 3`;
    steps.forEach((el) => {
      const n = Number(el.dataset.step);
      el.classList.toggle("is-active", n === state.step);
      el.classList.toggle("is-done", n < state.step);
    });
    themeBtn.textContent =
      state.theme === "forest" ? "Switch to dusk" : "Switch to forest";
    btnBack.disabled = state.step <= 1;
    btnNext.disabled = state.step >= 3;
    setStatus(state.lastAction || "ready");
  }

  async function api(path, options) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) {
      throw new Error(`request failed (${res.status})`);
    }
    return res.json();
  }

  function queuePersist(partial) {
    state = { ...state, ...partial };
    render();
    clearTimeout(persistTimer);
    persistTimer = setTimeout(async () => {
      try {
        state = await api("/api/session", {
          method: "POST",
          body: JSON.stringify(state),
        });
        render();
      } catch {
        setStatus("persist failed");
      }
    }, 180);
  }

  function revealLab() {
    if (started) return;
    started = true;
    labEl.hidden = false;
    labEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.getElementById("btn-start").addEventListener("click", () => {
    revealLab();
    queuePersist({ lastAction: "trail started" });
  });

  document.getElementById("btn-reset").addEventListener("click", async () => {
    try {
      state = await api("/api/reset", { method: "POST", body: "{}" });
      started = false;
      labEl.hidden = true;
      render();
      setStatus("reset");
    } catch {
      setStatus("reset failed");
    }
  });

  document.getElementById("btn-inc").addEventListener("click", () => {
    revealLab();
    queuePersist({
      counter: state.counter + 1,
      lastAction: "incremented",
    });
  });

  echoInput.addEventListener("input", () => {
    revealLab();
    queuePersist({
      echo: echoInput.value,
      lastAction: "typed",
    });
  });

  btnBack.addEventListener("click", () => {
    if (state.step <= 1) return;
    queuePersist({ step: state.step - 1, lastAction: "step back" });
  });

  btnNext.addEventListener("click", () => {
    if (state.step >= 3) return;
    queuePersist({ step: state.step + 1, lastAction: "step forward" });
  });

  themeBtn.addEventListener("click", () => {
    const theme = state.theme === "forest" ? "dusk" : "forest";
    queuePersist({ theme, lastAction: `theme ${theme}` });
  });

  api("/api/session")
    .then((session) => {
      state = session;
      if (session.counter > 0 || session.echo || session.step > 1) {
        revealLab();
      }
      render();
    })
    .catch(() => {
      render();
      setStatus("offline");
    });
})();
