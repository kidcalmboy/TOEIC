import { AudioDirector } from "./audio";
export const audio = new AudioDirector();
document.addEventListener("visibilitychange", () => {
  void audio.setHidden(document.hidden);
});
