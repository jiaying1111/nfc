let photos = [];
let drags = [];
let dragIndex = -1;
let ox = 0;
let oy = 0;
let ready = false;

function loadPhotos() {
  photos = [];
  drags = [];
  ready = false;
  let left = 6;

  for (let i = 1; i <= 6; i++) {
    loadImage(`images/${i}.png`, img => {
      photos.push(img);
      left--;
      if (left === 0) {
        ready = true;
        initPhotos();
      }
    });
  }
}

function initPhotos() {
  drags = [];
  for (let img of photos) {
    let s = min(480 / img.width, 280 / img.height, 1);
    let w = img.width * s;
    let h = img.height * s;
    let x = random(40, width - w - 40);
    let y = random(40, height - h - 180);
    drags.push({ img, x, y, w, h });
  }
}

function drawPhotos() {
  if (!ready) return;
  for (let d of drags) image(d.img, d.x, d.y, d.w, d.h);
}

function mousePressed() {
  for (let i = drags.length - 1; i >= 0; i--) {
    let d = drags[i];
    if (mouseX > d.x && mouseX < d.x + d.w && mouseY > d.y && mouseY < d.y + d.h) {
      dragIndex = i;
      ox = mouseX - d.x;
      oy = mouseY - d.y;
      let pick = drags.splice(i, 1)[0];
      drags.push(pick);
      dragIndex = drags.length - 1;
      break;
    }
  }
}

function mouseDragged() {
  if (dragIndex >= 0) {
    let d = drags[dragIndex];
    d.x = mouseX - ox;
    d.y = mouseY - oy;
  }
}

function mouseReleased() {
  dragIndex = -1;
}

function isMouseOnPhoto(x, y) {
  for (let d of drags) {
    if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) return true;
  }
  return false;
}
