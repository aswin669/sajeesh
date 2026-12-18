import { store } from "./store.js";

// Ambient drone + UI ticks with Tone.js. The drone starts when the visitor enters the site (browsers only allow
// audio after a click or key press) and plays the whole visit; the footer toggle can still mute it for this visit.
let Tone = null;
let nodes = null;
let loading = null;

async function load() {
  if (nodes) return nodes;
  if (!loading) {
    loading = (async () => {
      Tone = await import("tone");
      await Tone.start();
      const master = new Tone.Volume(-Infinity).toDestination();
      const reverb = new Tone.Reverb({ decay: 9, wet: 0.55 }).connect(master);
      const filter = new Tone.Filter(620, "lowpass").connect(reverb);
      new Tone.LFO({ frequency: 0.05, min: 380, max: 1100 }).connect(filter.frequency).start();

      const pad = new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 1.5,
        envelope: { attack: 4, decay: 1, sustain: 0.8, release: 6 },
        volume: -20,
      }).connect(filter);

      const noise = new Tone.Noise("pink").start();
      const noiseFilter = new Tone.AutoFilter({ frequency: 0.08, baseFrequency: 200, octaves: 3 }).connect(reverb).start();
      noise.volume.value = -42;
      noise.connect(noiseFilter);

      const tick = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.05 }, volume: -26 }).connect(reverb);
      const click = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0 }, volume: -20 }).connect(reverb);

      const chords = [["D3", "A3", "E4"], ["B2", "F#3", "D4"], ["G2", "D3", "A3"], ["A2", "E3", "C#4"]];
      let i = 0;
      const loop = new Tone.Loop((time) => {
        pad.triggerAttackRelease(chords[i++ % chords.length], 7, time);
      }, 8).start(0);
      Tone.getTransport().start();

      nodes = { master, pad, tick, click, loop };
      keepAlive();
      return nodes;
    })();
  }
  return loading;
}

// Browsers suspend audio in background tabs and sometimes after device sleep: wake it up again
// as soon as the page is visible or the visitor touches anything.
function keepAlive() {
  const wake = () => {
    if (!store.get().sound || document.hidden) return;
    const ctx = Tone.getContext();
    if (ctx.state !== "running") ctx.resume?.();
    if (Tone.getTransport().state !== "started") Tone.getTransport().start();
  };
  document.addEventListener("visibilitychange", wake);
  ["pointerdown", "keydown", "touchstart"].forEach((t) => window.addEventListener(t, wake, { passive: true }));
}

export async function setSound(on) {
  store.set({ sound: on });
  if (on) {
    const n = await load();
    n.master.volume.cancelScheduledValues(Tone.now());
    n.master.volume.rampTo(0, 2);
  } else if (nodes) {
    nodes.master.volume.rampTo(-60, 0.8);
  }
}

const notes = ["E6", "F#6", "A6", "B6", "D7"];
let last = 0;
export function sfx(kind = "tick") {
  if (!nodes || !store.get().sound) return;
  const now = Tone.now();
  if (now - last < 0.04) return;
  last = now;
  if (kind === "click") nodes.click.triggerAttackRelease("C2", 0.2, now);
  else nodes.tick.triggerAttackRelease(notes[(Math.random() * notes.length) | 0], 0.05, now);
}

