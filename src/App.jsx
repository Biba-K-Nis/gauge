import { useEffect, useRef, useState } from "react";
import Gauge from "./components/Gauge";
import useMicActivity from "./hooks/useMicActivity";
import reactLogo from "./assets/react.svg";
import "./index.css";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function useAnimator() {
  const animRef = useRef({});

  const animateTo = (key, from, to, ms, setter) => {
    if (animRef.current[key]?.raf) cancelAnimationFrame(animRef.current[key].raf);
    const start = performance.now();
    const dur = Math.max(120, ms);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (to - from) * eased);
      setter(val);
      if (t < 1) animRef.current[key].raf = requestAnimationFrame(tick);
    };
    animRef.current[key] = { raf: requestAnimationFrame(tick) };
  };

  const cancel = (key) => {
    if (animRef.current[key]?.raf) cancelAnimationFrame(animRef.current[key].raf);
    animRef.current[key] = {};
  };

  return { animateTo, cancel };
}

export default function App() {
  const { isSupported, isActive, isSpeaking, start, stop } = useMicActivity();

  const [leftVal, setLeftVal] = useState(5);
  const [rightVal, setRightVal] = useState(76);

  const leftRef = useRef(leftVal);
  const rightRef = useRef(rightVal);
  useEffect(() => { leftRef.current = leftVal; }, [leftVal]);
  useEffect(() => { rightRef.current = rightVal; }, [rightVal]);

  const speakIntervalRef = useRef(null);
  const { animateTo, cancel } = useAnimator();

  const speakTick = () => {
    const fromL = leftRef.current;
    const fromR = rightRef.current;
    const lv = randInt(1, 10);
    const rv = randInt(50, 85);
    animateTo("left", fromL, lv, 800, setLeftVal);
    animateTo("right", fromR, rv, 900, setRightVal);
  };

  useEffect(() => {
    clearInterval(speakIntervalRef.current);
    speakIntervalRef.current = null;

    if (!isActive) {
      cancel("left");
      cancel("right");
      animateTo("left", leftRef.current, 0, 1200, setLeftVal);
      animateTo("right", rightRef.current, 0, 1200, setRightVal);
      return;
    }

    if (!isSpeaking) {
      cancel("left");
      cancel("right");
      animateTo("left", leftRef.current, 0, 1200, setLeftVal);
      animateTo("right", rightRef.current, 0, 1200, setRightVal);
      return;
    }

    speakTick();
    speakIntervalRef.current = setInterval(speakTick, 1600);

    return () => {};
  }, [isActive, isSpeaking]);

  useEffect(() => {
    return () => {
      clearInterval(speakIntervalRef.current);
    };
  }, []);

  return (
    <>
      <header
        style={{
          position: "absolute",
          top: 20,
          left: 30,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <img src={reactLogo} alt="Logo" width={40} height={40} />
        <span
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: "#0f172a",
            fontFamily: "Inter, system-ui, Arial",
          }}
        >
          Beyim
        </span>
      </header>

      <main
        style={{
          minHeight: "100vh",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3f5f7",
        }}
      >
        <section
          style={{
            width: "100%",
            maxWidth: 1200,
            padding: "48px 24px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 32,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 40,
              lineHeight: 1.1,
              color: "#0f172a",
              textAlign: "center",
            }}
          >
            Анализатор урока
          </h1>

          {!isSupported ? (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: 14,
                color: "#991b1b",
                fontSize: 14,
              }}
            >
              Браузер не поддерживает доступ к микрофону. Открой в Chrome/Edge и по HTTPS.
            </div>
          ) : (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {!isActive ? (
                <button
                  onClick={start}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "none",
                    background: "#0ea5e9",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                  title="Нужен явный клик для разрешения микрофона"
                >
                  🎙️ Включить микрофон
                </button>
              ) : (
                <button
                  onClick={() => {
                    stop();
                    cancel("left");
                    cancel("right");
                    animateTo("left", leftRef.current, 0, 1000, setLeftVal);
                    animateTo("right", rightRef.current, 0, 1000, setRightVal);
                  }}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "#fff",
                    color: "#0f172a",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  ⏹ Выключить микрофон
                </button>
              )}

              <span
                style={{
                  fontSize: 13,
                  color: isSpeaking ? "#16a34a" : "#64748b",
                }}
              >
                Статус: {isActive ? (isSpeaking ? "говорит" : "тишина") : "выкл."}
              </span>
            </div>
          )}

          <div
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              gap: 48,
              flexWrap: "wrap",
            }}
          >
            <div style={{ width: 320, padding: 12, borderRadius: 16 }}>
              <Gauge
                value={leftVal}
                label="Цензура"
                speedDegPerSec={200}
                height={200}
                rotation={-90}
                circumference={180}
                cutout="72%"
                needlePivotOffsetPx={0}
                needleLengthK={0.92}
              />
            </div>

            <div style={{ width: 320, padding: 12, borderRadius: 16 }}>
              <Gauge
                value={rightVal}
                label="Соответствие"
                speedDegPerSec={200}
                height={200}
                rotation={-90}
                circumference={180}
                cutout="72%"
                needlePivotOffsetPx={0}
                needleLengthK={0.92}
              />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
