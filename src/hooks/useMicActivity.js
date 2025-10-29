import { useCallback, useEffect, useRef, useState } from "react";

export default function useMicActivity() {
  const [isSupported] = useState(!!(navigator.mediaDevices?.getUserMedia && window.AudioContext));
  const [isActive, setIsActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0);

  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);

  const loop = useCallback(() => {
    const a = analyserRef.current;
    if (!a) return;
    const n = 1024;
    const data = new Uint8Array(n);
    a.getByteTimeDomainData(data);
    let s = 0;
    for (let i = 0; i < n; i++) {
      const v = (data[i] - 128) / 128;
      s += v * v;
    }
    const rms = Math.sqrt(s / n);
    setVolume(rms);
    const up = 0.025;
    const down = 0.015;
    setIsSpeaking((p) => (p ? rms > down : rms > up));
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const start = useCallback(async () => {
    if (!isSupported || isActive) return;
    const isSecure = window.isSecureContext || location.hostname === "localhost";
    if (!isSecure) throw new Error("HTTPS required");
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1, sampleRate: 44100 },
    });
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const a = ctx.createAnalyser();
    a.fftSize = 2048;
    src.connect(a);
    streamRef.current = stream;
    ctxRef.current = ctx;
    analyserRef.current = a;
    setIsActive(true);
    rafRef.current = requestAnimationFrame(loop);
  }, [isActive, isSupported, loop]);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current || 0);
    analyserRef.current = null;
    try { streamRef.current?.getTracks()?.forEach((t) => t.stop()); } catch {}
    try { ctxRef.current?.close(); } catch {}
    streamRef.current = null;
    ctxRef.current = null;
    setIsActive(false);
    setIsSpeaking(false);
    setVolume(0);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { isSupported, isActive, isSpeaking, volume, start, stop };
}
