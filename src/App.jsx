import { useEffect, useState } from "react";
import Gauge from "./components/Gauge";
import reactLogo from "./assets/react.svg";
import "./index.css";

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function App() {
  const [leftVal, setLeftVal] = useState(5);
  const [rightVal, setRightVal] = useState(76);

  useEffect(() => {
    const id = setInterval(() => setLeftVal(randInt(1, 10)), 1800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setRightVal(randInt(50, 85)), 2200);
    return () => clearInterval(id);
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
            <div
              style={{
                width: 320,
                padding: 12,
                borderRadius: 16,
              }}
            >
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

            <div
              style={{
                width: 320,
                padding: 12,
                borderRadius: 16,
              }}
            >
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
