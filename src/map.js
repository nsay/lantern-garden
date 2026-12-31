import { neighbors } from "./visits.js";
import { hollowLane, hollowRegion, moonflowerBed } from "./hollow.js";
import { grove } from "./trail.js";
import { island, market, marketPath, creek, trees, beds, bloom, gardenBridge, workbench, doorway, destinations } from "./island.js";
import { pond } from "./garden.js";
import { mothSpot, pipSpot } from "./quest.js";

export function drawMap(position, pipVisible, profile, open, hollowOpen = false) {
  const map = document.querySelector("#island-map");
  const ctx = map.getContext("2d");
  const regions = "Maple’s Market by Whispering Woods in the west, Lantern Meadow in the middle, Hearth Hill in the east, and Bloom Isle to the south.";
  map.setAttribute("aria-label", regions + (open ? " Waterfall Grove lies up Moonbeam Creek." : "") +
    (hollowOpen ? " Moonflower Hollow is east of Waterfall Grove." : ""));
  // Leave space for the full shoreline of Bloom Isle at the east and south edges.
  const scale = open ? 2.15 : 2.7;
  const originY = open ? 580 : 470;
  ctx.setTransform(scale, 0, 0, scale, 720, originY);
  const bounds = [-720 / scale, -originY / scale, 1560 / scale, 1080 / scale];
  document.querySelector("#map-pins").setAttribute("viewBox", bounds.join(" "));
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
  rect(...bounds, sea);
  for (let i = 0; i < 95; i++) {
    const x = i * 137 % 579 - 267;
    const y = i * 71 % 402 - 175;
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
  for (const { x, z } of marketPath) oval(x*10,z*10,4,4,"#f9dea4");
  ctx.save();
  ctx.translate(market.x * 10, market.z * 10);
  rect(-17,-16,34,22,"#784539");
  rect(-14,-10,28,11,"#ffdc98");
  for (let i = -3; i <= 3; i++) {
    const color = i % 2 ? "#de5448" : "#fff2c6";
    rect(i*6-3,-26,6,13,color);
    oval(i*6,-13,3,3,color);
  }
  oval(0,-3,6,6,"#ffb33d");
  ctx.restore();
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

  const bx = bloom.x * 10, bz = bloom.z * 10;
  oval(bx, bz, bloom.rx * 10 + 5, bloom.rz * 10 + 5, "#ffe3a4");
  oval(bx, bz, bloom.rx * 10, bloom.rz * 10, "#99cf87");
  const bridge = gardenBridge;
  ctx.save();
  ctx.translate(bridge.x * 10, bridge.start * 10);
  ctx.rotate(-Math.atan2(bridge.endX - bridge.x, bridge.end - bridge.start));
  const length = Math.hypot(bridge.endX - bridge.x, bridge.end - bridge.start) * 10;
  rect(-10, 0, 20, length, "#8c5247");
  for (let i = 0; i < 8; i++) rect(-8, i * length / 8, 16, length / 8 - 1, "#ebbb79");
  ctx.restore();
  oval(bridge.endX * 10 + 6, bridge.end * 10 + 13, 18, 17, "#dfc48a");
  rect(workbench.x * 10 - 7, workbench.z * 10 - 4, 14, 8, "#975939");
  rect(workbench.x * 10 - 7, workbench.z * 10 - 5, 14, 3, "#f3c58c");
  for (const { x, z } of beds) {
    rect(x*10-8,z*10-7,16,14,"#995839");
    rect(x*10-6,z*10-5,12,10,"#693f32");
    oval(x*10-3,z*10-2,3,2,"#b8dc69");
    oval(x*10+2,z*10-4,3,3,"#83bf55");
  }
  ctx.textAlign = "center";
  function label(name,x,y,size) {
    ctx.font = "800 " + size + "px 'DM Sans Variable', sans-serif";
    ctx.strokeStyle = "#fff6d9";
    ctx.lineWidth = 5;
    ctx.strokeText(name,x,y);
    ctx.fillStyle = "#243f3d";
    ctx.fillText(name,x,y);
  }
  if (open) {
    oval(grove.x * 10, grove.z * 10, grove.rx * 10 + 3, grove.rz * 10 + 3, "#ffe3a4");
    oval(grove.x * 10, grove.z * 10, grove.rx * 10, grove.rz * 10, "#78b77e");
    rect(54,-168,27,48,"#85bc76");
    rect(84,-196,32,77,"#57bed3");
    oval(100,-204,25,20,"#57bed3");
    for (let i = 0; i < 3; i++) rect(88,-227 + i*7,24,5,"#ddffff");
    rect(80,-175,40,14,"#a96a40");
    for (let i = 0; i < 6; i++) rect(81+i*6.5,-174,5,12,"#f7c287");
    for (let i = 0; i < 13; i++) oval(122.5 + i * 5.3, -167.5 - i + Math.sin(i * 0.5) * 3.8, 2, 1.5, "#f7d2b5");
    label("Waterfall", -13, -209, 21);
    label("Grove", -13, -187, 21);
    if (hollowOpen) {
      const { x, z, rx, rz } = hollowRegion;
      oval(x * 10, z * 10, rx * 10 + 4, rz * 10 + 4, "#ffe3a4");
      oval(x * 10, z * 10, rx * 10, rz * 10, "#9ab98d");
      for (let i = 0; i < 8; i++) {
        oval(hollowLane.left * 10 + i * 4.5, hollowLane.center * 10, 3.5, 7, "#f7d2b5");
      }
      for (let i = 0; i < 7; i++) {
        oval(x * 10 + Math.cos(i * 2.4) * 24, z * 10 + Math.sin(i * 2.4) * 21, 4, 4, "#e2b5ec");
      }
      label("Moonflower", x * 10 + 15, z * 10 - rz * 10 - 13, 21);
      label("Hollow", x * 10 + 15, z * 10 - rz * 10 + 8, 21);
    }
    oval(moonflowerBed.x * 10, moonflowerBed.z * 10, 5, 5, hollowOpen ? "#fff6c6" : "#96667e");
  }
  for (let i = 0; i < (open ? 10 : 6); i++) oval(72, -32 - 15*i, 3, 3, "#ffe095");
  rect(60,-120,10,11,open ? "#ffe095" : "#865337");
  const labels = [[-10,-110],[-188,-43],[58,110],[183,-80],[129,166],[-107,-124]];
  destinations.forEach((place,i) => {
    const [x,y] = labels[i];
    place.name.split(" ").forEach((word,j) => label(word,x,y+j*21,21));
  });
  drawCharacters(position, pipVisible, profile);
}

function drawCharacters(position, pipVisible, profile) {
  const pins = document.querySelector("#map-pins");
  const legend = document.querySelector("#map-legend");
  pins.replaceChildren();
  legend.replaceChildren();
  const namespace = pins.namespaceURI;
  const centers = [{ x: market.x * 10, y: market.z * 10 - 10 }];

  function addPin(id, name, spot, dx, dy) {
    const x = spot.x * 10;
    const y = spot.z * 10;
    centers.push({ x: x + dx, y: y + dy });
    const pin = document.createElementNS(namespace, "g");
    pin.setAttribute("transform", "translate(" + x + " " + y + ")");
    pin.setAttribute("class", id);
    const pointer = document.createElementNS(namespace, "path");
    pointer.setAttribute("d", "M0 0 L-9 -31 H9 Z");
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    pointer.setAttribute("transform", "rotate(" + angle + ")");
    const badge = document.createElementNS(namespace, "svg");
    badge.setAttribute("x", dx - 24);
    badge.setAttribute("y", dy - 24);
    badge.setAttribute("width", 48);
    badge.setAttribute("height", 48);
    badge.setAttribute("viewBox", "0 0 48 48");
    const background = document.createElementNS(namespace, "circle");
    background.setAttribute("cx", 24);
    background.setAttribute("cy", 24);
    background.setAttribute("r", 22);
    const isPlayer = id === "gardener";
    const face = document.createElementNS(namespace, isPlayer ? "image" : "use");
    face.setAttribute("href", isPlayer ? profile.portrait : "#" + id + "-face");
    face.setAttribute("width", 48);
    face.setAttribute("height", 48);
    badge.append(background, face);
    pin.append(pointer, badge);
    pins.append(pin);

    const entry = document.createElement("span");
    entry.className = id;
    const icon = badge.cloneNode(true);
    icon.setAttribute("aria-hidden", "true");
    entry.append(icon, name);
    if (id === "gardener") legend.prepend(entry);
    else legend.append(entry);
  }

  for (const n of neighbors) addPin(n.id, n.name, n, n.id === "fern" ? -28 : 33, 24);
  addPin("moth", "Moth", mothSpot, -25, 28);
  if (pipVisible) addPin("pip", "Pip", pipSpot, 25, 28);

  // Keep the pointer on the player while moving the portrait clear of nearby friends.
  const offsets = [[0,-38], [0,38], [-38,0], [38,0], [-27,-27], [27,-27], [-27,27], [27,27]];
  const offset = offsets.find(([dx, dy]) => {
    const x = position.x * 10 + dx;
    const y = position.z * 10 + dy;
    return Math.abs(x) < 235 && y > -238 && y < 201 &&
      centers.every(center => Math.hypot(x - center.x, y - center.y) >= 49);
  });
  addPin("gardener", profile.name, position, ...(offset ?? [0,-38]));
}
