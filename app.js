const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const statusEl = document.getElementById("status");
const countEl = document.getElementById("count");
const filterEl = document.getElementById("filter");
const ctx = canvas.getContext("2d");
let model;

async function setupCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "environment" },
    audio: false,
  });
  video.srcObject = stream;
  await video.play();
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
}

function draw(preds) {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 2;
  ctx.font = "15px sans-serif";
  for (const p of preds) {
    const [x, y, w, h] = p.bbox;
    ctx.strokeStyle = "#4cc9f0";
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#4cc9f0";
    ctx.fillText(p.class, x + 4, y + 16);
  }
}

async function loop() {
  let preds = await model.detect(video);
  const f = filterEl.value;
  if (f !== "all") preds = preds.filter((p) => p.class === f);
  draw(preds);
  countEl.textContent = String(preds.length);
  statusEl.textContent = f === "all" ? "counting all classes" : `counting: ${f}`;
  requestAnimationFrame(loop);
}

async function main() {
  try {
    statusEl.textContent = "Loading COCO-SSD…";
    model = await cocoSsd.load({ base: "lite_mobilenet_v2" });
    await setupCamera();
    loop();
  } catch (err) {
    statusEl.textContent = "Failed — localhost/HTTPS + camera needed";
    console.error(err);
  }
}

main();
