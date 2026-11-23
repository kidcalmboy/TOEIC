import Phaser from "phaser";
import { appearance, type CharacterKind, type Emotion } from "./direction";

/** Procedural cutout rig. Replaceable blockout artwork, with independent face/hand parts. */
export class Character {
  root: Phaser.GameObjects.Container;
  head: Phaser.GameObjects.Container;
  eyes: Phaser.GameObjects.Graphics;
  brows: Phaser.GameObjects.Graphics;
  mouth: Phaser.GameObjects.Graphics;
  arm: Phaser.GameObjects.Container;
  private torso: Phaser.GameObjects.Graphics;
  private speechRemaining = 0;
  speaking = false;
  paused = false;
  time = 0;
  emotion: Emotion = "listening";
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    public kind: CharacterKind,
    scale = 1,
  ) {
    const p = appearance[kind];
    this.root = scene.add.container(x, y).setScale(scale);
    const shadow = scene.add.ellipse(0, 110, 235, 35, 0x0b1114, 0.3);
    const backHair = scene.add.graphics();
    if (p.longHair)
      backHair.fillStyle(p.hair).fillRoundedRect(-65, -301, 130, 200, 44);
    this.torso = scene.add.graphics();
    this.torso
      .fillStyle(p.coat)
      .fillPoints(
        [
          new Phaser.Math.Vector2(-32, -161),
          new Phaser.Math.Vector2(-92, -136),
          new Phaser.Math.Vector2(-116, 108),
          new Phaser.Math.Vector2(116, 108),
          new Phaser.Math.Vector2(92, -136),
          new Phaser.Math.Vector2(32, -161),
        ],
        true,
      );
    this.torso.fillStyle(p.shirt).fillTriangle(-31, -156, 31, -156, 0, 40);
    this.torso
      .fillStyle(0x111b23, 0.3)
      .fillTriangle(-57, -143, -6, -108, -41, 48)
      .fillTriangle(57, -143, 6, -108, 41, 48);
    this.torso
      .lineStyle(1, 0xe4e2d0, 0.12)
      .lineBetween(-57, -143, -41, 48)
      .lineBetween(57, -143, 41, 48)
      .lineBetween(0, 40, 0, 108);
    if (kind === "marcus" || kind === "cho" || kind === "rigsby")
      this.torso
        .fillStyle(kind === "marcus" ? 0x624249 : 0x334b58)
        .fillPoints(
          [
            new Phaser.Math.Vector2(-8, -133),
            new Phaser.Math.Vector2(8, -133),
            new Phaser.Math.Vector2(6, -112),
            new Phaser.Math.Vector2(12, 45),
            new Phaser.Math.Vector2(0, 59),
            new Phaser.Math.Vector2(-12, 45),
            new Phaser.Math.Vector2(-6, -112),
          ],
          true,
        );
    for (let i = 0; i < 2; i++)
      this.torso.fillStyle(0xa7aaa2, 0.5).fillCircle(10, 62 + i * 27, 2);
    const restingArm = scene.add.graphics();
    restingArm.fillStyle(p.coat).fillRoundedRect(-111, -113, 36, 201, 17);
    restingArm.fillStyle(p.skin).fillEllipse(-93, 99, 28, 44);
    this.arm = scene.add.container(83, -113);
    const sleeve = scene.add.graphics();
    sleeve.fillStyle(p.coat).fillRoundedRect(-17, 0, 37, 200, 16);
    sleeve.fillStyle(p.shirt).fillRoundedRect(-12, 179, 28, 11, 3);
    sleeve.fillStyle(p.skin).fillEllipse(2, 207, 27, 43);
    sleeve
      .lineStyle(1, 0x6f5c50, 0.6)
      .lineBetween(0, 205, 0, 219)
      .lineBetween(5, 206, 5, 220)
      .lineBetween(10, 205, 10, 216);
    this.arm.add(sleeve);
    this.head = scene.add.container(0, -222);
    const neck = scene.add.graphics();
    neck.fillStyle(p.skin).fillRect(-21, 39, 42, 47);
    neck.fillStyle(0x6e5142, 0.15).fillTriangle(-21, 39, 21, 39, -18, 72);
    const face = scene.add.graphics();
    face
      .fillStyle(p.skin)
      .fillEllipse(-52, 2, 17, 30)
      .fillEllipse(52, 2, 17, 30);
    face
      .fillStyle(p.skin)
      .fillPoints(
        [
          new Phaser.Math.Vector2(-49, -45),
          new Phaser.Math.Vector2(-31, -68),
          new Phaser.Math.Vector2(25, -70),
          new Phaser.Math.Vector2(48, -44),
          new Phaser.Math.Vector2(49, 26),
          new Phaser.Math.Vector2(33, 59),
          new Phaser.Math.Vector2(11, 74),
          new Phaser.Math.Vector2(-14, 73),
          new Phaser.Math.Vector2(-38, 55),
          new Phaser.Math.Vector2(-49, 22),
        ],
        true,
      );
    face
      .fillStyle(0x5a473e, 0.12)
      .fillTriangle(31, -57, 48, -40, 47, 30)
      .fillTriangle(47, 30, 33, 59, 11, 74);
    face.fillStyle(0xffefce, 0.08).fillEllipse(-18, -10, 50, 66);
    face
      .lineStyle(2, 0x8b6c57, 0.55)
      .lineBetween(0, -5, 7, 23)
      .lineBetween(7, 23, -2, 26);
    face
      .lineStyle(1, 0x74594b, 0.3)
      .lineBetween(-30, 27, -24, 40)
      .lineBetween(28, 26, 23, 41);
    const hair = scene.add.graphics();
    hair
      .fillStyle(p.hair)
      .fillPoints(
        [
          new Phaser.Math.Vector2(-53, -30),
          new Phaser.Math.Vector2(-52, -62),
          new Phaser.Math.Vector2(-33, -82),
          new Phaser.Math.Vector2(5, -91),
          new Phaser.Math.Vector2(37, -78),
          new Phaser.Math.Vector2(54, -52),
          new Phaser.Math.Vector2(48, -12),
          new Phaser.Math.Vector2(36, -51),
          new Phaser.Math.Vector2(5, -58),
          new Phaser.Math.Vector2(-32, -44),
          new Phaser.Math.Vector2(-44, 4),
        ],
        true,
      );
    if (kind === "jane") {
      for (let i = 0; i < 5; i++)
        hair
          .lineStyle(3, 0xd1b17a, 0.7)
          .lineBetween(-34 + i * 17, -65, -26 + i * 15, -78 + (i % 2) * 7);
    }
    if (p.longHair)
      hair.fillStyle(p.hair).fillTriangle(48, -48, 64, 83, 41, 37);
    if (kind === "sara") hair.fillStyle(p.hair).fillEllipse(49, -9, 28, 54);
    this.eyes = scene.add.graphics().setPosition(0, -9);
    this.eyes
      .fillStyle(0xede5cf)
      .fillEllipse(-23, 0, 20, 6)
      .fillEllipse(23, 0, 20, 6);
    this.eyes
      .fillStyle(kind === "jane" ? 0x536a6c : 0x493c31)
      .fillCircle(-22, 0, 3)
      .fillCircle(22, 0, 3);
    this.brows = scene.add.graphics();
    this.mouth = scene.add.graphics().setPosition(0, 44);
    this.head.add([neck, face, hair, this.eyes, this.brows, this.mouth]);
    this.root.add([
      shadow,
      backHair,
      this.torso,
      restingArm,
      this.arm,
      this.head,
    ]);
    this.expression("listening");
  }
  expression(emotion: Emotion) {
    this.emotion = emotion;
    this.brows.clear().lineStyle(3, appearance[this.kind].hair, 0.85);
    const slant =
      emotion === "angry"
        ? 8
        : emotion === "tense"
          ? 4
          : emotion === "surprised"
            ? -5
            : 0;
    const lift = emotion === "surprised" ? -8 : emotion === "thinking" ? -3 : 0;
    this.brows
      .lineBetween(-35, -24 + lift, -14, -24 + slant + lift)
      .lineBetween(14, -24 + slant + lift, 35, -24 + lift);
    this.mouth.clear();
    if (emotion === "amused")
      this.mouth
        .lineStyle(2, 0x805447)
        .lineBetween(-14, -4, -4, 0)
        .lineBetween(-4, 0, 10, -4);
    else
      this.mouth
        .fillStyle(0x785447)
        .fillEllipse(
          0,
          0,
          emotion === "tense" ? 22 : 26,
          emotion === "surprised" ? 7 : 3,
        );
  }
  perform(speaking: boolean, emotion: Emotion, length = 0) {
    this.expression(emotion);
    this.speaking = speaking;
    this.speechRemaining = speaking
      ? Phaser.Math.Clamp(length * 65, 1000, 4800)
      : 0;
  }
  update(delta: number) {
    if (this.paused) return;
    this.time += delta;
    this.speechRemaining = Math.max(0, this.speechRemaining - delta);
    if (!this.speechRemaining) this.speaking = false;
    const t = this.time / 1000;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.head.y = -222 + (reduced ? 0 : Math.sin(t * 1.4) * 1.3);
    this.torso.scaleY = 1 + (reduced ? 0 : Math.sin(t * 1.4) * 0.002);
    this.head.rotation =
      (this.emotion === "thinking"
        ? -0.04
        : this.emotion === "amused"
          ? 0.025
          : 0) + (reduced ? 0 : Math.sin(t * 0.5) * 0.007);
    this.eyes.scaleY = t % 4.3 < 0.12 ? 0.06 : 1;
    this.mouth.scaleY = this.speaking
      ? 1 + Math.abs(Math.sin(t * 11)) * 2.7
      : 1;
    this.arm.rotation =
      this.speaking && !reduced ? -0.09 + Math.sin(t * 1.8) * 0.055 : 0;
  }
}
