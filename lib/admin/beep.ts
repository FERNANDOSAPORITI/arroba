"use client";

let ctx: AudioContext | null = null;

/** Inicializa/reanuda el audio. Debe llamarse desde un gesto del usuario. */
export function enableAudio(): void {
  if (typeof window === "undefined") return;
  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) return;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(freq: number, start: number, duration: number): void {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = "sine";
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.3, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Campanita de "nuevo pedido" (doble tono). */
export function playNewOrderSound(): void {
  if (!ctx) return;
  tone(880, 0, 0.35);
  tone(1175, 0.22, 0.4);
}
