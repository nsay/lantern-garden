import { island, creek, trees, doorway, destinations } from "./island.js";
import { pond } from "./garden.js";
import { mothSpot, pipSpot } from "./quest.js";

export function drawMap(position, pipVisible) {
  const ctx = document.querySelector("#island-map").getContext("2d");
  // One garden unit is ten map pixels. The canvas is rendered at triple resolution.
  ctx.setTransform(3, 0, 0, 3, 780, 540);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  function oval(x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function stroke(color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  const sea = ctx.createLinearGradient(0, -180, 0, 180);
  sea.addColorStop(0, "#70bbc0");
  sea.addColorStop(1, "#41869e");
  rect(-260, -180, 520, 360, sea);
  for (let i = 0; i < 95; i++) {
    const x = i * 137 % 520 - 260;
    const y = i * 71 % 360 - 180;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x+5,y+4,x+10,y);
    ctx.quadraticCurveTo(x+15,y+4,x+20,y);
    stroke("#d9fff766", 2);
  }
  const w = island.x * 10, h = island.z * 10;
  oval(0, 3, w+11, h+11, "#b0e6d9");
  oval(0, 2, w+7, h+7, "#edbf84");
  oval(0, 0, w+6, h+6, "#ffe3a4");
  ctx.save();
  oval(0, 0, w, h, "#b1d785");
  ctx.clip();
  oval(-164, -4, 99, 112, "#79b68a");
  oval(212, 0, 87, 110, "#dfd484");
  for (let i = 0; i < 320; i++) {
    oval(i*127%457-229, i*79%277-138, 2, 1.6, i%6 ? "#477d5440" : "#fff4ba");
  }
  for (let i = -34; i <= 34; i++) {
    const x = i * 0.52;
    if (Math.abs(x) < 5.6 || x < 0 && x > pond.x - pond.width) continue;
    const z = x < 0 ? Math.sin(x * 0.72) * 1.67 : Math.sin(x * 0.86) * 0.38;
    oval(x*10,z*10,4,5,"#f9dea4");
  }
  const cx = creek.x*10, bank = creek.width*5;
  rect(cx-bank-3,-150,bank*2+6,300,"#ffe2a2");
  rect(cx-bank,-150,bank*2,300,"#55b1c8");
  for (let y=-130; y<130; y+=19) oval(cx+Math.sin(y)*7,y,5,1,"#a4ebe9");
  for (let i=-2; i<=2; i++) oval(cx+i*7,creek.stones*10,3.3,5,"#fff0ce");
  rect(cx-22,-12,44,24,"#865243");
  for (let i=-4; i<=4; i++) rect(cx+i*4.6-2,-9,4,18,"#ffbd75");
  oval(pond.x*10,pond.z*10,pond.width*10,pond.depth*10,"#509fae");
  stroke("#f8dba0",3);
  for (const [x,z] of trees) {
    const green = x < -7;
    rect(x*10-2,z*10-5,4,10,"#845649");
    oval(x*10,z*10-7,10,10,green ? "#316864" : "#c17279");
    oval(x*10,z*10-12,9,10,green ? "#499073" : "#f8998e");
    oval(x*10-2,z*10-16,5,5,green ? "#8ac784" : "#ffd0a3");
  }
  const house = doorway.x*10, door = doorway.z*10;
  rect(house-17,door-22,34,23,"#fff3cd");
  rect(house-5,door-13,10,14,"#885041");
  ctx.beginPath();
  ctx.moveTo(house-22,door-19);
  ctx.lineTo(house,door-39);
  ctx.lineTo(house+22,door-19);
  ctx.closePath();
  ctx.fillStyle = "#da6045";
  ctx.fill();
  stroke("#914236",3);
  ctx.restore();

  ctx.textAlign = "center";
  function label(name,x,y,size) {
    ctx.font = "800 " + size + "px 'DM Sans Variable', sans-serif";
    ctx.strokeStyle = "#fff6d9";
    ctx.lineWidth = 5;
    ctx.strokeText(name,x,y);
    ctx.fillStyle = "#243f3d";
    ctx.fillText(name,x,y);
  }
  const labels = [[-10,-110],[-168,-80],[95,123],[183,-80]];
  destinations.forEach((place,i) => {
    const [x,y] = labels[i];
    place.name.split(" ").forEach((word,j) => label(word,x,y+j*21,21));
  });
  for (const [spot,name,color] of [[mothSpot,"Moth","#a463a3"],[pipSpot,"Pip","#427756"]]) {
    if (spot === pipSpot && !pipVisible) continue;
    oval(spot.x*10,spot.z*10,6,6,color);
    stroke("#fff5da",2);
    label(name,spot.x*19,spot.z*10+23,17);
  }
  const x = position.x*10, y = position.z*10;
  oval(x,y,16,16,"#93213e50");
  oval(x,y,10,10,"#de355c");
  stroke("white",4);
}
