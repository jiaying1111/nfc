let letter = `
“Sleep” – Jorge Luis Borges

If sleep is truce, as it is sometimes said,
a pure time for the mind to rest and heal,
why, when they suddenly wake you, do you feel
that they have stolen everything you had?

Why is it so sad to be awake at dawn?
It strips us of a gift so strange, so deep,
it can be remembered only in half-sleep,
moments of drowsiness that gild and adorn.

The waking mind with dreams, which may well be
but broken images of the night’s treasure,
a timeless world that has no name or measure
and breaks up in the mirrors of the day.

Who will you be tonight, in the dark thrall
of sleep, when you have slipped across its wall?

— Jorge Luis Borges`;

let maskLayer;


let rainX = [];
let rainY = [];
let rainSpeed = [];
let rainCount = 120;

function setup() {
  createCanvas(windowWidth, windowHeight);

  textFont("monospace");
  textSize(16);
  textLeading(28);
  textAlign(LEFT, TOP);

  maskLayer = createGraphics(width, height);
  maskLayer.background(255);


  for (let i = 0; i < rainCount; i++) {
    rainX[i] = random(width);
    rainY[i] = random(height);
    rainSpeed[i] = random(3, 7);
  }
}

function draw() {
  background(255);


  fill(0);
  noStroke();
  text(letter, 60, 80, width - 120, height - 140);

  
  maskLayer.noStroke();
  maskLayer.fill(255, 12); 
  maskLayer.rect(0, 0, width, height);

 
  let r = 70;
  maskLayer.erase();
  maskLayer.ellipse(mouseX, mouseY, r, r);
  maskLayer.noErase();

 
  edgeEffect(mouseX, mouseY, r);

 
  image(maskLayer, 0, 0);

 
  drawRain();

 
}

function edgeEffect(x, y, r) {
  maskLayer.noFill();
  maskLayer.stroke(220, 120);
  maskLayer.strokeWeight(2);
  maskLayer.ellipse(x, y, r * 0.55, r * 0.55);
}

function drawRain() {
  stroke(120, 140);   
  strokeWeight(1.5);

  for (let i = 0; i < rainCount; i++) {
   
    line(rainX[i], rainY[i], rainX[i], rainY[i] + 14);

 
    rainY[i] += rainSpeed[i];

   
    if (rainY[i] > height) {
      rainY[i] = -20;
      rainX[i] = random(width);
      rainSpeed[i] = random(3, 7);
    }
  }
}
