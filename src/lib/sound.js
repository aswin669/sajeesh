import { store } from "./store.js";

// Background music (an audio file, looped) + UI ticks with Tone.js. The music starts when the visitor enters the site
// (browsers only allow audio after a click or key press) and plays the whole visit, also while films play; the footer toggle can still mute it.
const MUSIC = "/audio/background.mp3"; // replace this file in public/audio to change the music
const MUSIC_VOLUME = 1; // 0 to 1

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
      const tick = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.05 }, volume: -26 }).connect(reverb);
      const click = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 4, envelope: { attack: 0.001, decay: 0.2, sustain: 0 }, volume: -20 }).connect(reverb);

      nodes = { master, tick, click };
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
    playMusic();
  };
  document.addEventListener("visibilitychange", wake);
  ["pointerdown", "keydown", "touchstart"].forEach((t) => window.addEventListener(t, wake, { passive: true }));
}

let music = null;
let fade = 0;

function playMusic() {
  const on = store.get().sound;
  if (!music) {
    if (!on) return;
    music = new Audio(MUSIC);
    music.loop = true;
    music.volume = 0;
  }
  if (on && music.paused) music.play().catch(() => {}); // refused until the visitor touches the page; keepAlive tries again
  clearInterval(fade);
  if (!on) { // off means off, at once
    music.pause();
    music.volume = 0;
    return;
  }
  fade = setInterval(() => {
    music.volume = Math.min(MUSIC_VOLUME, music.volume + 0.025);
    if (music.volume >= MUSIC_VOLUME) clearInterval(fade);
  }, 50);
}

// while developing: a reloaded copy of this file must not leave the old music playing
import.meta.hot?.dispose(() => { clearInterval(fade); music?.pause(); });

export async function setSound(on) {
  store.set({ sound: on });
  playMusic(); // straight away, while the browser still counts this as part of the click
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

