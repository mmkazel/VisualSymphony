let artBox = document.getElementById("artBox");
let colorDot = document.getElementById("colorDot");
let noteTitle = document.getElementById("noteTitle");
let noteText = document.getElementById("noteText");
let savedGallery = document.getElementById("savedGallery");
let savedMessage = document.getElementById("savedMessage");
let blobCount = document.getElementById("blobCount");
let canvasEmpty = document.getElementById("canvasEmpty");

let notes = {
  C: { sound: 261.63, color: "#ff6f91", title: "C — Coral Start", text: "Bright, warm, and welcoming. A good first color when you do not know where to begin." },
  D: { sound: 293.66, color: "#48cae4", title: "D — Aqua Drift", text: "Light and calm. This one gives your canvas a little breathing room." },
  E: { sound: 329.63, color: "#80ed99", title: "E — Mint Spark", text: "Fresh and playful. Use it when the artwork needs a small surprise." },
  F: { sound: 349.23, color: "#f28482", title: "F — Red Glow", text: "Warm, deep, and emotional. It makes softer colors feel more alive." },
  G: { sound: 392, color: "#9b5de5", title: "G — Violet Twist", text: "Bold and creative. A little dramatic in the best way." },
  A: { sound: 440, color: "#00cdbb", title: "A — Teal Daydream", text: "Cool, dreamy, and expressive. It pairs especially nicely with violet." },
  B: { sound: 493.88, color: "#ffbe0b", title: "B — Gold Accent", text: "Strong and sunny. Add it when you want the colors to pop." },
  C2: { sound: 523.25, color: "#a7c957", title: "High C — Green Lift", text: "Clear and complete. It feels like the final note in a little thought." }
};

let audio;
let currentArtwork = [];

window.onload = function() {
  if (artBox) loadCurrentArtwork();
  if (savedGallery) showSavedGallery();
  updateCanvasStatus();
};

function playNote(noteName) {
  let note = notes[noteName];
  if (!note) return;

  makeSound(note.sound);
  makeBlob(note.color);
  saveCurrentArtwork();

  if (colorDot) {
    colorDot.style.backgroundColor = note.color;
    colorDot.style.transform = "rotate(9deg) scale(1.06)";
    setTimeout(() => colorDot.style.transform = "rotate(-8deg) scale(1)", 180);
  }
  if (noteTitle) noteTitle.textContent = note.title;
  if (noteText) noteText.textContent = note.text;

  let key = document.querySelector(`.${noteName.toLowerCase()}-key`);
  if (noteName === "C2") key = document.querySelector(".c2-key");
  if (key) {
    key.classList.add("playing");
    setTimeout(() => key.classList.remove("playing"), 140);
  }
}

function makeSound(frequency) {
  let AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audio) audio = new AudioContextClass();
  if (audio.state === "suspended") audio.resume();

  let oscillator = audio.createOscillator();
  let volume = audio.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  oscillator.connect(volume);
  volume.connect(audio.destination);
  volume.gain.setValueAtTime(0.20, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.85);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.85);
}

function makeBlob(color) {
  let boxWidth = artBox ? artBox.clientWidth : 820;
  let boxHeight = artBox ? artBox.clientHeight : 350;
  let blobInfo = {
    color: color,
    size: randomNumber(82, 175),
    left: randomNumber(10, Math.max(11, boxWidth - 130)),
    top: randomNumber(12, Math.max(13, boxHeight - 125)),
    radius: randomNumber(35, 55)
  };
  currentArtwork.push(blobInfo);
  drawBlob(blobInfo, artBox);
  updateCanvasStatus();
}

function drawBlob(info, box) {
  if (!box) return;
  let blob = document.createElement("div");
  blob.className = "blob";
  blob.style.backgroundColor = info.color;
  blob.style.width = info.size + "px";
  blob.style.height = info.size + "px";
  blob.style.left = info.left + "px";
  blob.style.top = info.top + "px";
  blob.style.borderRadius = (info.radius || 50) + "% " + (100 - (info.radius || 50)) + "% " + (info.radius || 50) + "% " + (100 - (info.radius || 50)) + "%";
  box.appendChild(blob);
}

function updateCanvasStatus() {
  if (blobCount) blobCount.textContent = currentArtwork.length + (currentArtwork.length === 1 ? " mark" : " marks");
  if (artBox) artBox.classList.toggle("has-art", currentArtwork.length > 0);
}

function saveCurrentArtwork() {
  localStorage.setItem("currentArtwork", JSON.stringify(currentArtwork));
}

function loadCurrentArtwork() {
  let oldArtwork = localStorage.getItem("currentArtwork");
  if (!oldArtwork) return;
  try {
    currentArtwork = JSON.parse(oldArtwork);
    currentArtwork.forEach(item => drawBlob(item, artBox));
  } catch (error) {
    currentArtwork = [];
  }
}

function saveArtwork() {
  if (currentArtwork.length === 0) {
    showMessage("Play a few notes first — your canvas is still waiting for a mark.");
    return;
  }

  let allArtwork = getSavedArtwork();
  let savedCopy = JSON.parse(JSON.stringify(currentArtwork));
  allArtwork.unshift({ blobs: savedCopy, date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }) });
  localStorage.setItem("savedArtwork", JSON.stringify(allArtwork));
  showMessage("Saved! Your artwork is now waiting underneath the piano.");
  showSavedGallery();
}

function getSavedArtwork() {
  let saved = localStorage.getItem("savedArtwork");
  if (!saved) return [];
  try {
    let parsed = JSON.parse(saved);
    return parsed.map(item => Array.isArray(item) ? { blobs: item, date: "saved piece" } : item);
  } catch (error) {
    return [];
  }
}

function clearArt() {
  if (artBox) {
    Array.from(artBox.querySelectorAll(".blob")).forEach(blob => blob.remove());
  }
  currentArtwork = [];
  localStorage.removeItem("currentArtwork");
  if (colorDot) colorDot.style.backgroundColor = "#ff6f91";
  if (noteTitle) noteTitle.textContent = "Press a note";
  if (noteText) noteText.textContent = "Each key has its own color mood. Play a few notes and let the canvas build itself.";
  showMessage("Fresh canvas, fresh start.");
  updateCanvasStatus();
}

function playExample() {
  clearArt();
  showMessage("Playing Ode to Joy — watch the colors stack up.");
  let odeToJoy = ["E", "E", "F", "G", "G", "F", "E", "D", "C", "C", "D", "E", "E", "D", "D"];
  odeToJoy.forEach((note, index) => setTimeout(() => playNote(note), index * 510));
}

function showSavedGallery() {
  if (!savedGallery) return;
  let allArtwork = getSavedArtwork();
  if (allArtwork.length === 0) {
    savedGallery.innerHTML = '<div class="card empty-card"><p>No saved art yet. Make something above, then press <strong>Save Artwork</strong>.</p></div>';
    return;
  }

  savedGallery.innerHTML = "";
  allArtwork.forEach((artwork, index) => {
    let card = document.createElement("article");
    let preview = document.createElement("div");
    let title = document.createElement("h3");
    let meta = document.createElement("p");
    card.className = "card saved-card";
    preview.className = "gallery-preview";
    title.textContent = "Symphony " + (allArtwork.length - index);
    meta.className = "card-meta";
    meta.textContent = artwork.blobs.length + " marks · " + artwork.date;
    card.append(preview, title, meta);
    savedGallery.appendChild(card);
    artwork.blobs.forEach(info => drawSmallBlob(info, preview));
  });
}

function clearSavedGallery() {
  localStorage.removeItem("savedArtwork");
  showSavedGallery();
  showMessage("Your saved gallery is clear.");
}

function drawSmallBlob(info, box) {
  let blob = document.createElement("div");
  blob.className = "blob";
  blob.style.backgroundColor = info.color;
  blob.style.width = Math.max(35, info.size / 2.35) + "px";
  blob.style.height = Math.max(35, info.size / 2.35) + "px";
  blob.style.left = info.left / 3.25 + "px";
  blob.style.top = info.top / 2.3 + "px";
  blob.style.borderRadius = (info.radius || 50) + "% " + (100 - (info.radius || 50)) + "% " + (info.radius || 50) + "% " + (100 - (info.radius || 50)) + "%";
  box.appendChild(blob);
}

function downloadArtwork() {
  if (currentArtwork.length === 0) {
    showMessage("Make a few marks first, then you can download your artwork.");
    return;
  }
  let canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 700;
  let ctx = canvas.getContext("2d");
  let gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#fffdf6");
  gradient.addColorStop(.55, "#fff6f2");
  gradient.addColorStop(1, "#f5f2ff");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  currentArtwork.forEach(info => {
    let x = (info.left / (artBox.clientWidth || 800)) * canvas.width;
    let y = (info.top / (artBox.clientHeight || 350)) * canvas.height;
    let radius = (info.size / (artBox.clientWidth || 800)) * canvas.width / 2;
    let glow = ctx.createRadialGradient(x, y, radius * .2, x, y, radius);
    glow.addColorStop(0, info.color);
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = .73;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.fillStyle = "#25213b";
  ctx.font = "italic 34px Georgia";
  ctx.fillText("Visual Symphony", 52, 62);
  ctx.font = "18px Arial";
  ctx.fillStyle = "#6f6b7d";
  ctx.fillText("a little piece made with sound", 52, 90);

  let link = document.createElement("a");
  link.download = "my-visual-symphony.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
  showMessage("Your PNG is ready to keep.");
}

function showMessage(message) {
  if (savedMessage) savedMessage.textContent = message;
}

function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
