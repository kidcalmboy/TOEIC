import { describe, it, expect } from "vitest";
import {
  parseAudioSettings,
  outputLevel,
  defaultAudioSettings,
} from "../src/game/audio";
describe("audio preferences and gates", () => {
  it("defaults safely and clamps volume", () => {
    expect(parseAudioSettings(null)).toEqual(defaultAudioSettings);
    expect(parseAudioSettings("invalid")).toEqual(defaultAudioSettings);
    expect(parseAudioSettings('{"enabled":false,"volume":5}')).toEqual({
      enabled: false,
      volume: 1,
    });
    expect(parseAudioSettings('{"enabled":true,"volume":-2}').volume).toBe(0);
  });
  it("rejects malformed preferences", () => {
    for (const raw of ["null", "{}", '{"enabled":true,"volume":"0.5"}'])
      expect(parseAudioSettings(raw)).toEqual(defaultAudioSettings);
  });
  it("silences paused, hidden and muted playback and ducks typing", () => {
    const s = { enabled: true, volume: 0.5 };
    expect(outputLevel(s, false, false, false)).toBeCloseTo(0.11);
    expect(outputLevel(s, true, false, false)).toBe(0);
    expect(outputLevel(s, false, true, false)).toBe(0);
    expect(outputLevel({ ...s, enabled: false }, false, false, false)).toBe(0);
    expect(outputLevel(s, false, false, true)).toBeLessThan(
      outputLevel(s, false, false, false),
    );
  });
});
