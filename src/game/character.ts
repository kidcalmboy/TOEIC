import Phaser from "phaser";
import type { CharacterKind, Emotion } from "./direction";
export const atlasRows: Record<
  CharacterKind,
  { texture: string; row: number }
> = {
  jane: { texture: "cast-team", row: 0 },
  lisbon: { texture: "cast-team", row: 1 },
  cho: { texture: "cast-team", row: 2 },
  vanpelt: { texture: "cast-team", row: 3 },
  rigsby: { texture: "cast-case", row: 0 },
  laura: { texture: "cast-case", row: 1 },
  sara: { texture: "cast-case", row: 2 },
  marcus: { texture: "cast-case", row: 3 },
};
export function registerCast(scene: Phaser.Scene) {
  for (const [kind, entry] of Object.entries(atlasRows)) {
    const tex = scene.textures.get(entry.texture),
      image = tex.getSourceImage();
    for (let col = 0; col < 4; col++) {
      const x = Math.round((col * image.width) / 4),
        y = Math.round((entry.row * image.height) / 4);
      tex.add(
        kind + ":" + col,
        0,
        x,
        y,
        Math.round(((col + 1) * image.width) / 4) - x,
        Math.round(((entry.row + 1) * image.height) / 4) - y,
      );
    }
  }
}
/** Real expression frames, modest live motion. Not phoneme-perfect or finished cutout animation. */
export class Character {
  root: Phaser.GameObjects.Container;
  portrait: Phaser.GameObjects.Image;
  speaking = false;
  paused = false;
  time = 0;
  emotion: Emotion = "listening";
  private remaining = 0;
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    public kind: CharacterKind,
    scale = 1,
  ) {
    this.root = scene.add.container(x, y).setScale(scale);
    this.portrait = scene.add
      .image(0, 110, atlasRows[kind].texture, kind + ":0")
      .setOrigin(0.5, 1)
      .setDisplaySize(400, 400);
    this.root.add(this.portrait);
  }
  perform(speaking: boolean, emotion: Emotion, length = 0) {
    this.emotion = emotion;
    this.speaking = speaking;
    this.remaining = speaking ? Phaser.Math.Clamp(length * 70, 1100, 5000) : 0;
    this.paint();
  }
  private paint() {
    const blink = this.time % 4700 > 4490 && this.time % 4700 < 4620;
    const frame = blink
      ? 2
      : this.speaking
        ? this.time % 1500 < 1250
          ? 1
          : 0
        : this.emotion === "thinking" ||
            this.emotion === "tense" ||
            this.emotion === "angry"
          ? 3
          : 0;
    this.portrait.setFrame(this.kind + ":" + frame);
  }
  update(delta: number) {
    if (this.paused) return;
    this.time += delta;
    this.remaining = Math.max(0, this.remaining - delta);
    if (!this.remaining) this.speaking = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.portrait.y = 110 + (reduced ? 0 : Math.sin(this.time * 0.0012) * 0.7);
    this.portrait.rotation = reduced ? 0 : Math.sin(this.time * 0.0007) * 0.002;
    this.paint();
  }
}
