let m;
let a = [];
let stains = [];

let inpTo, inpFrom, inpLetter, btn;

let c = {
  blue: [190, 228, 248],
  fog: 20,
  mr: 150,

  fs: 13,
  lh: 18,

  mg: 18,
  ui: 140,

  gap: 14,
  col: 280,

  px: 14,
  py: 14,
  maxl: 30,

  gray: 160,

  stainFade: 0.962,
  stainShrink: 0.996,
  stainMinA: 1,

  sMouseA: 60,

  blurSoft: 10,
  blurA: 120,

  max: 180
};

function setup() {
  createCanvas(windowWidth, windowHeight);

  textFont("monospace");
  textSize(c.fs);
  textLeading(c.lh);
  textAlign(LEFT, TOP);

  m = createGraphics(width, height);
  m.background(255);

  inpTo = document.getElementById("toInput");
  inpFrom = document.getElementById("fromInput");
  inpLetter = document.getElementById("letterInput");
  btn = document.getElementById("sendBtn");

  if (btn) btn.onclick = (e) => { e.preventDefault(); add(); };
  if (inpLetter) {
    inpLetter.onkeydown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") add();
    };
  }

  seed();
  layout();

  if (typeof loadPhotos === "function") loadPhotos();
  if (typeof initSnow === "function") initSnow();
}

function draw() {
  background(248);

  drawWater();

  
  for (let B of a) {
    B.v =
      mouseX > B.x && mouseX < B.x + B.w &&
      mouseY > B.y && mouseY < B.y + B.h
        ? 1
        : 0;
  }

  updateStains();
  drawStains();
  drawFog();
  applyPageBlur();

  if (typeof drawPhotos === "function") drawPhotos();
  drawText();
  drawSnow();
}

function drawWater() {
  noStroke();
  for (let y = 0; y < height; y += 2) {
    fill(0, 0, 0, 6 + (16 * y) / height);
    rect(0, y, width, 2);
  }

  noFill();
  stroke(255, 255, 255, 170);
  strokeWeight(1.2);

  let t = frameCount * 0.003;
  for (let i = 0; i < 7; i++) {
    let yy = (i * height) / 7;
    beginShape();
    for (let x = 0; x <= width; x += 24) {
      vertex(x, yy + (noise(x * 0.003, yy * 0.01, t) * 12 - 6));
    }
    endShape();
  }
}

function updateStains() {
  let overPhoto =
    typeof isMouseOnPhoto === "function"
      ? isMouseOnPhoto(mouseX, mouseY)
      : false;

  if (!overPhoto) {
    stains.push({
      x: mouseX,
      y: mouseY,
      r: c.mr,
      a: c.sMouseA,
      k: 0
    });
  }

  for (let i = stains.length - 1; i >= 0; i--) {
    let s = stains[i];
    s.a *= c.stainFade;
    s.r *= c.stainShrink;
    s.k += 1;
    if (s.a < c.stainMinA) stains.splice(i, 1);
  }
}

function drawStains() {
  push();
  blendMode(SOFT_LIGHT);
  noStroke();
  for (let s of stains) {
    let wob = 1 + 0.06 * sin(s.k * 0.18);
    fill(c.blue[0], c.blue[1], c.blue[2], s.a);
    ellipse(s.x, s.y, s.r * wob, s.r * wob);
  }
  pop();
  blendMode(BLEND);
}

function drawFog() {
  m.noStroke();
  m.fill(135, 165, 200, c.fog);
  m.rect(0, 0, width, height);

  m.erase();
  for (let s of stains) {
    m.ellipse(s.x, s.y, s.r, s.r);
  }
  m.noErase();

  image(m, 0, 0);
}

function applyPageBlur() {
  let snap = get();
  push();
  drawingContext.save();
  drawingContext.filter = `blur(${c.blurSoft}px)`;
  tint(255, c.blurA);
  image(snap, 0, 0);
  noTint();
  drawingContext.restore();
  pop();
}

function drawText() {
  noStroke();
  for (let B of a) {
    if (B.v > 0) fill(30, 60, 110, 0.7 * 255);
    else fill(235, 242, 248, 0.15 * 255);

    let tx = B.x + c.px;
    let ty = B.y + c.py;

    for (let i = 0; i < B.l.length; i++) {
      text(B.l[i], tx, ty + i * c.lh);
    }
  }
}

function add() {
  let body = inpLetter?.value.trim();
  if (!body) return;

  let to = inpTo?.value.trim() || "";
  let from = inpFrom?.value.trim() || "";

  let time = new Date().toLocaleString([], {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  a.push({ to, from, body, time, l: [], x: 0, y: 0, w: 0, h: 0, v: 0 });
  if (a.length > c.max) a.shift();

  inpLetter.value = "";
  layout();
}

function buildLines(B) {
  let maxW = B.w - c.px * 2;
  let lines = [];

  lines.push(`To: ${B.to}`.trimEnd());
  lines.push("");

  let words = B.body.split(/\s+/);
  let line = "";

  for (let w of words) {
    let t = line ? line + " " + w : w;
    if (textWidth(t) <= maxW) line = t;
    else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);

  lines.push("");
  lines.push(`From: ${B.from}`.trimEnd());
  lines.push(B.time);

  B.l = lines.slice(0, c.maxl);
  B.h = B.l.length * c.lh + c.py * 2;
}

function layout() {
  for (let B of a) {
    B.w = c.col;
    buildLines(B);
  }

  let tries = 260;

  for (let i = 0; i < a.length; i++) {
    let B = a[i];
    let placed = false;

    for (let k = 0; k < tries; k++) {
      let x = random(c.mg, width - B.w - c.mg);
      let y = random(c.mg, height - B.h - c.mg - c.ui);

      let hit = false;
      for (let j = 0; j < i; j++) {
        let O = a[j];
        if (
          x < O.x + O.w + c.gap &&
          x + B.w + c.gap > O.x &&
          y < O.y + O.h + c.gap &&
          y + B.h + c.gap > O.y
        ) {
          hit = true;
          break;
        }
      }

      if (!hit) {
        B.x = x;
        B.y = y;
        placed = true;
        break;
      }
    }

    if (!placed) {
      B.x = random(c.mg, width - B.w - c.mg);
      B.y = random(c.mg, height - B.h - c.mg - c.ui);
    }
  }

  m = createGraphics(width, height);
  m.background(255);
  stains = [];
}

function seed() {
  let t = new Date().toLocaleString([], {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  let letters = [
    {
      to: "7",
      from: "Jake",
      time: t,
      body: "It rained all afternoon. I sat by the window and just watched it. Finally fixed that wobbly shelf in the hallway. Took three tries to get it right. Made soup for dinner. The kind my mom used to make. It tasted almost right, but not quite. Thought about calling you, but then I just let the evening be quiet instead."
    },
    {
      to: "S",
      from: "J",
      time: t,
      body: "I thought about sending this earlier today but ended up not doing it. I was reminded of you while going through normal parts of the day, like walking home or waiting around, and it felt natural to notice that without needing to react to it."
    },
    {
      to: "my past friend",
      from: "cici",
      time: t,
      body: "We don’t really talk anymore, and I don’t remember a clear moment when that changed."
    },
    {
      to: "",
      from: "",
      time: t,
      body: "I’m not writing this to restart a conversation or expect a response. I don’t feel the need to resolve anything. This is just a way to place these thoughts somewhere outside my head, without turning them into something more."
    }
  ];
  a = letters.map(L => ({ ...L, l: [], x: 0, y: 0, w: 0, h: 0, v: 0 }));

}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  m = createGraphics(width, height);
  m.background(255);
  stains = [];
  layout();
  if (typeof initPhotos === "function") initPhotos();
}
