import { gsap } from "gsap";
import type Phaser from "phaser";
import type { Framing } from "./direction";
export class CinematicDirector {
  private tween?: gsap.core.Timeline;
  shot(camera: Phaser.Cameras.Scene2D.Camera, zoom = 1) {
    this.tween?.kill();
    camera.setScroll(0, 0).setZoom(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.tween = gsap
      .timeline()
      .to(camera, { zoom, duration: 2.5, ease: "power2.out" });
  }
  interview(camera: Phaser.Cameras.Scene2D.Camera, framing: Framing) {
    this.stop();
    const target =
      framing === "close-up"
        ? { zoom: 1.32, scrollX: 210, scrollY: -65 }
        : framing === "reaction"
          ? { zoom: 1.16, scrollX: -140, scrollY: 0 }
          : { zoom: 1, scrollX: 0, scrollY: 0 };
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 0.65;
    this.tween = gsap
      .timeline()
      .to(camera, { ...target, duration, ease: "power2.inOut" });
  }
  pause() {
    this.tween?.pause();
  }
  resume() {
    this.tween?.resume();
  }
  stop() {
    this.tween?.kill();
  }
}
