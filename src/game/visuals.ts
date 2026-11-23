import Phaser from "phaser";
import type { Place } from "../data/case";
// Original vector blockout, deliberately replaceable by rendered environment layers.
export function environment(scene: Phaser.Scene, place: Place) {
  const g = scene.add.graphics();
  const rect = (x: number, y: number, w: number, h: number, c: number, a = 1) =>
    g.fillStyle(c, a).fillRect(x, y, w, h);
  const line = (
    x: number,
    y: number,
    x2: number,
    y2: number,
    c = 0x9d9175,
    w = 2,
  ) => g.lineStyle(w, c).lineBetween(x, y, x2, y2);
  const ellipse = (x: number, y: number, w: number, h: number, c: number) =>
    g.fillStyle(c).fillEllipse(x, y, w, h);
  rect(0, 0, 1920, 1080, 0x263337);
  rect(0, 650, 1920, 430, 0x393b32);
  if (place === "exterior") {
    rect(0, 0, 1920, 720, 0x9da99c);
    g.fillStyle(0xd9cba4).fillCircle(1460, 180, 110);
    for (let i = 0; i < 15; i++) {
      const x = i * 147;
      rect(x, 260, 22, 500, 0x3b4e43);
      ellipse(x + 10, 280, 210, 340, 0x516455);
    }
    rect(390, 290, 1160, 490, 0xc2b18e);
    rect(360, 270, 1220, 35, 0x6b6252);
    rect(460, 210, 1040, 60, 0xb3a282);
    for (let i = 0; i < 6; i++) {
      rect(470 + i * 170, 370, 95, 185, 0x424f4c);
      rect(480 + i * 170, 380, 75, 165, 0x9aa394);
      line(517 + i * 170, 380, 517 + i * 170, 545);
      line(480 + i * 170, 465, 555 + i * 170, 465);
    }
    rect(880, 550, 170, 230, 0x5a5140);
    rect(860, 535, 210, 22, 0xe0d2af);
    rect(330, 780, 1290, 35, 0x8c876f);
    g.fillStyle(0xaca68b)
      .fillTriangle(880, 815, 1050, 815, 1390, 1080)
      .fillTriangle(880, 815, 1390, 1080, 590, 1080);
    ellipse(180, 820, 580, 220, 0x526447);
    ellipse(1730, 840, 550, 230, 0x435841);
    rect(125, 785, 230, 9, 0xc7ad62);
  } else {
    rect(0, 0, 1920, 690, place === "interview" ? 0x65716b : 0xa79e83);
    for (let i = 0; i < 12; i++)
      line(i * 180, 690, 960 + (i * 180 - 960) * 1.8, 1080, 0x5b5949);
    for (let i = 0; i < 4; i++)
      line(0, 700 + i * i * 30, 1920, 700 + i * i * 30, 0x514f41);
    rect(0, 600, 1920, 90, 0x4b5045);
    rect(0, 605, 1920, 9, 0x8b8065);
    if (place === "study") {
      rect(70, 100, 450, 500, 0x4d4b3b);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 19; col++) {
          const h = 50 + ((col * 17 + row * 11) % 52);
          rect(
            85 + col * 22,
            212 + row * 116 - h,
            15,
            h,
            [0x777052, 0x5c6357, 0x8c765a, 0x4c5e63][(col + row) % 4],
          );
        }
        rect(75, 215 + row * 116, 440, 12, 0x353e36);
      }
      rect(1210, 90, 440, 505, 0x4f574b);
      rect(1224, 104, 412, 478, 0xbac7ad);
      for (let i = 0; i < 6; i++)
        ellipse(1240 + i * 77, 360, 110, 300, 0x819276);
      rect(1417, 100, 14, 490, 0x746e55);
      rect(1220, 350, 425, 14, 0x746e55);
      g.fillStyle(0xeee1b0, 0.12).fillTriangle(1225, 590, 1640, 590, 700, 920);
      rect(967, 110, 170, 210, 0x534e3e);
      g.fillStyle(0xbcb28f).fillCircle(1052, 193, 61);
      line(1052, 193, 1052, 148, 0x4d5143, 5);
      line(1052, 193, 1096, 193, 0x4d5143, 4);
      line(1052, 250, 1052, 296, 0xc3a36c, 4);
      rect(940, 420, 135, 57, 0x3f4c48);
      for (let i = 0; i < 9; i++)
        line(953 + i * 9, 433, 953 + i * 9, 463, 0x8b9076, 2);
      rect(610, 665, 650, 65, 0x3e352b);
      rect(635, 730, 35, 250, 0x443b2c);
      rect(1195, 730, 35, 250, 0x443b2c);
      rect(605, 651, 665, 23, 0x8c7050);
      rect(839, 608, 160, 44, 0xbcb59b);
      line(918, 608, 918, 649, 0x726f5d);
      for (let i = 0; i < 4; i++)
        line(850, 618 + i * 7, 908, 618 + i * 7, 0x8e8c75, 1);
      ellipse(743, 647, 86, 14, 0xd3cfb4);
      rect(716, 616, 52, 29, 0xd4cfb4);
      ellipse(742, 616, 52, 12, 0x655440);
      g.lineStyle(5, 0xd4cfb4).strokeCircle(773, 628, 12);
      ellipse(1120, 646, 74, 12, 0xc2c4ad);
      rect(1098, 619, 44, 25, 0xc2c4ad);
      ellipse(1120, 620, 44, 10, 0x645843);
      rect(1028, 606, 35, 44, 0xa8803c);
      ellipse(1045, 608, 35, 10, 0xc6a354);
      rect(1028, 598, 35, 9, 0x554f3c);
      line(1069, 642, 1092, 610, 0xc8b78c, 4);
      rect(1700, 285, 155, 405, 0x6a6652);
      rect(1715, 300, 125, 375, 0x545e51);
      ellipse(1810, 490, 10, 10, 0xbeab74);
    } else if (place === "office") {
      for (let i = 0; i < 4; i++) {
        rect(180 + i * 395, 65, 310, 480, 0x596e6d);
        rect(190 + i * 395, 75, 290, 460, 0xc2cabc);
        for (let j = 0; j < 14; j++)
          rect(190 + i * 395, 87 + j * 31, 290, 5, 0x7f8b7b);
      }
      rect(0, 620, 620, 45, 0x625544);
      rect(1400, 620, 520, 45, 0x625544);
      rect(40, 570, 190, 50, 0x4c5e5c);
      rect(1460, 570, 240, 50, 0x4c5e5c);
      rect(590, 760, 740, 90, 0x554b3e);
      rect(640, 850, 35, 230, 0x403c31);
      rect(1230, 850, 35, 230, 0x403c31);
    } else {
      rect(160, 110, 620, 360, 0x374d4d);
      rect(175, 125, 590, 330, 0x6a8078);
      rect(1080, 120, 400, 270, 0x788079);
      rect(1210, 80, 140, 12, 0xbfbda6);
      rect(550, 770, 960, 58, 0x686855);
      rect(640, 828, 30, 252, 0x414a43);
      rect(1400, 828, 30, 252, 0x414a43);
    }
  }
  return g;
}
export class Character {
  root: Phaser.GameObjects.Container;
  head: Phaser.GameObjects.Container;
  eyes: Phaser.GameObjects.Graphics;
  mouth: Phaser.GameObjects.Graphics;
  arm: Phaser.GameObjects.Container;
  speaking = false;
  paused = false;
  time = 0;
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    public kind: "jane" | "laura" | "sara" | "marcus" | "lisbon",
    scale = 1,
  ) {
    this.root = scene.add.container(x, y).setScale(scale);
    const female = kind !== "jane" && kind !== "marcus",
      skin = kind === "jane" ? 0xc8a17a : 0xc09b7c;
    const body = scene.add.graphics();
    body.fillStyle(0x151f23, 0.25).fillEllipse(0, 100, 240, 50);
    body
      .fillStyle(female ? 0x37464a : 0x47545b)
      .fillTriangle(-92, -150, 92, -150, 125, 110)
      .fillTriangle(-92, -150, 125, 110, -125, 110);
    body.fillStyle(0xd4ccaf).fillTriangle(-34, -155, 34, -155, 0, 20);
    body
      .fillStyle(0x343e44)
      .fillTriangle(-45, -145, -10, -115, -40, 10)
      .fillTriangle(45, -145, 10, -115, 40, 10);
    this.head = scene.add.container(0, -222);
    const h = scene.add.graphics();
    h.fillStyle(skin).fillRect(-20, 48, 40, 37);
    h.fillStyle(skin).fillEllipse(0, 0, 108, 143);
    h.fillStyle(female ? 0x4d3e31 : 0xa58a59).fillEllipse(0, -57, 115, 55);
    h.fillStyle(female ? 0x4d3e31 : 0xa58a59).fillTriangle(
      -57,
      -59,
      -47,
      12,
      -30,
      -63,
    );
    if (female) h.fillStyle(0x4d3e31).fillTriangle(49, -58, 65, 80, 36, 15);
    h.lineStyle(2, 0x866c54)
      .lineBetween(2, -5, 10, 21)
      .lineBetween(10, 21, -2, 22);
    h.lineStyle(3, 0x6a5a47)
      .lineBetween(-34, -24, -14, -27)
      .lineBetween(14, -27, 34, -23);
    this.eyes = scene.add.graphics();
    this.eyes
      .fillStyle(0x293735)
      .fillEllipse(-23, -12, 12, 5)
      .fillEllipse(23, -12, 12, 5);
    this.mouth = scene.add.graphics();
    this.mouth.fillStyle(0x77584a).fillEllipse(0, 42, 25, 3);
    this.head.add([h, this.eyes, this.mouth]);
    this.arm = scene.add.container(80, -75);
    const a = scene.add.graphics();
    a.fillStyle(female ? 0x37464a : 0x47545b).fillRoundedRect(
      -12,
      0,
      35,
      135,
      15,
    );
    a.fillStyle(skin).fillEllipse(6, 137, 27, 42);
    this.arm.add(a);
    this.root.add([body, this.arm, this.head]);
  }
  update(delta: number) {
    if (this.paused) return;
    this.time += delta;
    const t = this.time / 1000;
    this.head.y = -222 + Math.sin(t * 1.4) * 1.8;
    this.head.rotation = Math.sin(t * 0.5) * 0.015;
    this.eyes.scaleY = t % 4.3 < 0.13 ? 0.08 : 1;
    this.mouth.scaleY = this.speaking ? 1 + Math.abs(Math.sin(t * 12)) * 3 : 1;
    this.arm.rotation = this.speaking ? -0.12 + Math.sin(t * 2) * 0.06 : 0;
  }
}
