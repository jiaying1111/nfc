let flakes = [];

function initSnow() {
  flakes = [];
  for (let i = 0; i < 30; i++) {
    flakes.push({
      x: random(width),
      y: random(height),
      v: 0.6
    });
  }
}

function drawSnow() {
  push();
  textAlign(CENTER, CENTER);
  noStroke();
  fill(255, 220);
  textSize(14);

  for (let f of flakes) {
    text("❄️", f.x, f.y);
    f.y += f.v;

    if (f.y > height + 20) {
      f.y = -20;
      f.x = random(width);
    }
  }
  pop();
}