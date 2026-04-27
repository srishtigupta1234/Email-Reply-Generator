console.log("Email Writer Assistant loaded");

function getComposeBox() {
  return document.querySelector('[role="textbox"][g_editable="true"]');
}

function getEmailContent() {
  const selectors = [".a3s.aiL", ".gmail_quote"];
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el) return el.innerText.trim();
  }
  return "";
}


async function generateReply(tone) {
  const emailContent = getEmailContent();

  const res = await fetch("http://localhost:8080/api/email/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailContent, tone }),
  });

  if (!res.ok) throw new Error("API error");

  return await res.text();
}


function createControls() {
  const wrapper = document.createElement("div");
  wrapper.className = "ai-controls";

  wrapper.style.cssText = `
    display:flex;
    align-items:center;
    gap:8px;
    margin-left:auto;
    padding:4px 8px;
    background:#f1f3f4;
    border-radius:8px;
  `;

  const select = document.createElement("select");
  ["professional", "friendly", "formal", "casual"].forEach(t => {
    const opt = document.createElement("option");
    opt.value = t;
    opt.textContent = t.charAt(0).toUpperCase() + t.slice(1);
    select.appendChild(opt);
  });

  select.style.cssText = `
    border:none;
    background:transparent;
    font-size:13px;
    cursor:pointer;
  `;

  const generateBtn = document.createElement("button");
  generateBtn.innerText = " Generate";

  generateBtn.style.cssText = `
    background:#0b57d0;
    color:#fff;
    border:none;
    padding:6px 12px;
    border-radius:18px;
    cursor:pointer;
    font-size:13px;
  `;

  
  const insertBtn = document.createElement("button");
  insertBtn.innerText = "Insert";
  insertBtn.disabled = true;

  insertBtn.style.cssText = `
    background:#e6f4ea;
    color:#137333;
    border:none;
    padding:6px 12px;
    border-radius:18px;
    cursor:pointer;
    font-size:13px;
  `;

  let generatedText = "";



  async function handleGenerate() {
    try {
      generateBtn.innerText = "Generating...";
      generateBtn.disabled = true;

      generatedText = await generateReply(select.value);

      insertBtn.disabled = false;

    
      const box = getComposeBox();
      if (box) box.innerText = generatedText;

    } catch (e) {
      console.error(e);
      alert("Failed to generate reply");
    } finally {
      generateBtn.innerText = " Generate";
      generateBtn.disabled = false;
    }
  }

  generateBtn.onclick = handleGenerate;


  select.onchange = () => {
    if (generatedText) handleGenerate();
  };


  insertBtn.onclick = () => {
    const box = getComposeBox();
    if (box && generatedText) {
      box.innerText = generatedText;
    }
  };

  wrapper.append(select, generateBtn, insertBtn);
  return wrapper;
}


function inject() {
  const toolbar = document.querySelector(".btC");
  if (!toolbar || toolbar.querySelector(".ai-controls")) return;

  toolbar.style.display = "flex";
  toolbar.style.alignItems = "center";

  toolbar.appendChild(createControls());
}

new MutationObserver(() => {
  const dialog = document.querySelector('[role="dialog"]');
  if (dialog) setTimeout(inject, 500);
}).observe(document.body, { childList: true, subtree: true });