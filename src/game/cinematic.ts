import { gsap } from "gsap";
import type Phaser from "phaser";
export class CinematicDirector {
  private tween?: gsap.core.Tween;
  shot(camera: Phaser.Cameras.Scene2D.Camera, zoom = 1) {
    this.tween?.kill();
    camera.setScroll(0, 0).setZoom(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.tween = gsap.to(camera, { zoom, duration: 2.5, ease: "power2.out" });
  }
  stop() {
    this.tween?.kill();
  }
}
