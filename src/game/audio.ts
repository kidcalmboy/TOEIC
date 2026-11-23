import type { Place } from "../data/case";
export interface AudioSettings {
  enabled: boolean;
  volume: number;
}
export const defaultAudioSettings: AudioSettings = {
  enabled: true,
  volume: 0.35,
};
export function parseAudioSettings(raw: string | null): AudioSettings {
  if (!raw) return { ...defaultAudioSettings };
  try {
    const s = JSON.parse(raw);
    if (
      typeof s.enabled !== "boolean" ||
      typeof s.volume !== "number" ||
      !Number.isFinite(s.volume)
    )
      return { ...defaultAudioSettings };
    return { enabled: s.enabled, volume: Math.min(1, Math.max(0, s.volume)) };
  } catch {
    return { ...defaultAudioSettings };
  }
}
export function outputLevel(
  settings: AudioSettings,
  paused: boolean,
  hidden: boolean,
  typing: boolean,
) {
  return settings.enabled && !paused && !hidden
    ? settings.volume * 0.22 * (typing ? 0.45 : 1)
    : 0;
}
const KEY = "mentalist.audio.v1";
const profiles: Record<Place, { cutoff: number; gain: number; hum: number }> = {
  office: { cutoff: 510, gain: 0.26, hum: 0.009 },
  study: { cutoff: 820, gain: 0.18, hum: 0.004 },
  exterior: { cutoff: 1550, gain: 0.4, hum: 0 },
  interview: { cutoff: 320, gain: 0.16, hum: 0.013 },
};
/** Generated room tone and short original cues; no audio downloads or microphone. */
export class AudioDirector {
  settings: AudioSettings;
  status: "idle" | "running" | "blocked" | "unavailable" = "idle";
  persistenceError = false;
  private context?: AudioContext;
  private master?: GainNode;
  private filter?: BiquadFilterNode;
  private room?: GainNode;
  private humGain?: GainNode;
  private place: Place = "exterior";
  private paused = true;
  private hidden = false;
  private typing = false;
  private lastCue = 0;
  constructor() {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      this.persistenceError = true;
    }
    this.settings = parseAudioSettings(raw);
  }
  async unlock() {
    if (!this.settings.enabled) return;
    try {
      if (!this.context) this.initialize();
      if (!this.context) return;
      await this.context.resume();
      this.status = this.context.state === "running" ? "running" : "blocked";
      this.apply();
    } catch {
      this.status =
        typeof AudioContext === "undefined" ? "unavailable" : "blocked";
    }
  }
  private initialize() {
    if (typeof AudioContext === "undefined") {
      this.status = "unavailable";
      return;
    }
    const ctx = new AudioContext();
    this.context = ctx;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;
    const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 4271,
      brown = 0;
    for (let i = 0; i < data.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const white = (seed / 4294967296) * 2 - 1;
      brown = (brown + 0.025 * white) / 1.025;
      data[i] = brown * 2.5;
    }
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = profiles[this.place].cutoff;
    filter.Q.value = 0.4;
    this.filter = filter;
    const room = ctx.createGain();
    room.gain.value = profiles[this.place].gain;
    this.room = room;
    source.connect(filter).connect(room).connect(master);
    source.start();
    const wind = ctx.createOscillator(),
      windGain = ctx.createGain();
    wind.frequency.value = 0.13;
    windGain.gain.value = 0.04;
    wind.connect(windGain).connect(room.gain);
    wind.start();
    const hum = ctx.createOscillator(),
      humGain = ctx.createGain();
    hum.type = "sine";
    hum.frequency.value = 60;
    humGain.gain.value = profiles[this.place].hum;
    hum.connect(humGain).connect(master);
    hum.start();
    this.humGain = humGain;
  }
  private apply() {
    if (!this.context || !this.master) return;
    const t = this.context.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(
      outputLevel(this.settings, this.paused, this.hidden, this.typing),
      t,
      0.08,
    );
  }
  setPaused(value: boolean) {
    this.paused = value;
    this.apply();
  }
  setTyping(value: boolean) {
    this.typing = value;
    this.apply();
  }
  async setHidden(value: boolean) {
    this.hidden = value;
    this.apply();
    if (!this.context) return;
    try {
      if (value) await this.context.suspend();
      else if (this.settings.enabled) await this.context.resume();
    } catch {
      this.status = "blocked";
    }
  }
  setPlace(place: Place) {
    if (this.place === place) return;
    this.place = place;
    const ctx = this.context;
    if (ctx) {
      const profile = profiles[place],
        t = ctx.currentTime;
      this.filter?.frequency.setTargetAtTime(profile.cutoff, t, 0.4);
      this.room?.gain.setTargetAtTime(profile.gain, t, 0.4);
      this.humGain?.gain.setTargetAtTime(profile.hum, t, 0.4);
      this.cue("scene");
    }
  }
  setSettings(settings: AudioSettings) {
    this.settings = parseAudioSettings(JSON.stringify(settings));
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings));
      this.persistenceError = false;
    } catch {
      this.persistenceError = true;
    }
    this.apply();
  }
  cue(type: "ui" | "scene") {
    const ctx = this.context;
    if (
      !ctx ||
      ctx.state !== "running" ||
      !this.settings.enabled ||
      this.paused ||
      this.hidden
    )
      return;
    const t = ctx.currentTime;
    if (t - this.lastCue < 0.09) return;
    this.lastCue = t;
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(type === "scene" ? 150 : 320, t);
    osc.frequency.exponentialRampToValueAtTime(
      type === "scene" ? 85 : 190,
      t + 0.07,
    );
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.055, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    osc.connect(gain).connect(this.master!);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
    osc.start(t);
    osc.stop(t + 0.12);
  }
  /** Diagnostics are exposed only through the existing development hook. */
  diagnostics() {
    return {
      context: this.context?.state ?? "uninitialized",
      place: this.place,
      paused: this.paused,
      hidden: this.hidden,
      typing: this.typing,
      level: outputLevel(this.settings, this.paused, this.hidden, this.typing),
      settings: { ...this.settings },
      status: this.status,
    };
  }
}
