let manualCopy;

function showManualCopy(text, onCopy) {
  if (!manualCopy) {
    manualCopy = document.createElement("dialog");
    manualCopy.className = "copy-dialog";
    manualCopy.setAttribute("aria-labelledby", "manual-copy-title");
    manualCopy.innerHTML = `
      <p id="manual-copy-title">Select and copy</p>
      <textarea aria-labelledby="manual-copy-title" readonly rows="8" wrap="off"></textarea>
      <form method="dialog"><button class="copy-button">Done</button></form>
    `;
    document.body.append(manualCopy);
  }
  const field = manualCopy.querySelector("textarea");
  field.value = text;
  field.oncopy = onCopy;
  manualCopy.showModal();
  field.focus();
  field.select();
}

export function bindCopy(button, getText) {
  const status = button.closest(".copy-actions").querySelector(".copy-status");
  function showCopied() {
    status.textContent = button.dataset.copyLink !== undefined ? "Link copied. " : "Text copied. ";
    const star = document.createElement("a");
    star.className = "copy-star";
    star.href = "https://github.com/7se7en72025/glyphstage";
    star.target = "_blank";
    star.rel = "noopener";
    star.textContent = "Star GlyphStage on GitHub";
    status.append(star);
  }

  button.disabled = false;
  button.addEventListener("click", async () => {
    status.textContent = "";
    let text;
    try {
      text = getText();
    } catch {
      status.textContent = "Text is unavailable.";
      return;
    }
    if (!text) {
      status.textContent = "Text is unavailable.";
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showCopied();
    } catch {
      showManualCopy(text, showCopied);
    }
  });
}

for (const button of document.querySelectorAll("[data-copy-link]")) {
  bindCopy(button, () => {
    const url = new URL(location.href);
    const scene = url.searchParams.get("scene");
    url.search = "";
    url.hash = "";
    if (scene && document.querySelector("[data-landscape-page]")) url.searchParams.set("scene", scene);
    return url.href;
  });
}

for (const button of document.querySelectorAll("[data-copy-art]")) {
  fetch(button.dataset.copyArt)
    .then(response => {
      if (!response.ok) throw new Error("Text file unavailable.");
      return response.text();
    })
    .then(text => bindCopy(button, () => text))
    .catch(() => { button.hidden = true; });
}
