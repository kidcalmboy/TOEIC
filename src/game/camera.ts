import Phaser from "phaser";
export class ExplorationCamera {
  enabled = false;
  private drag?: { x: number; y: number };
  private pinch?: number;
  constructor(private scene: Phaser.Scene) {
    const cam = scene.cameras.main;
    cam.setBounds(0, 0, 1920, 1080);
    scene.input.on(
      "wheel",
      (p: Phaser.Input.Pointer, _o: unknown, _x: number, dy: number) => {
        if (this.enabled) this.zoom(p.x, p.y, cam.zoom * Math.exp(-dy * 0.001));
      },
    );
    scene.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
      if (this.enabled) this.drag = { x: p.x, y: p.y };
    });
    scene.input.on("pointerup", () => {
      this.drag = undefined;
      this.pinch = undefined;
    });
    scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (!this.enabled) return;
      const a = scene.input.pointer1,
        b = scene.input.pointer2;
      if (a.isDown && b.isDown) {
        const d = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
        if (this.pinch)
          this.zoom(
            (a.x + b.x) / 2,
            (a.y + b.y) / 2,
            (cam.zoom * d) / this.pinch,
          );
        this.pinch = d;
        this.drag = undefined;
        return;
      }
      if (p.isDown && this.drag) {
        cam.scrollX -= (p.x - this.drag.x) / cam.zoom;
        cam.scrollY -= (p.y - this.drag.y) / cam.zoom;
        this.drag = { x: p.x, y: p.y };
      }
    });
  }
  zoom(x: number, y: number, z: number) {
    const c = this.scene.cameras.main;
    const before = c.getWorldPoint(x, y);
    c.setZoom(Phaser.Math.Clamp(z, 1, 3.5));
    c.preRender();
    const after = c.getWorldPoint(x, y);
    c.scrollX += before.x - after.x;
    c.scrollY += before.y - after.y;
  }
  reset() {
    this.scene.cameras.main.setZoom(1).setScroll(0, 0);
  }
}
