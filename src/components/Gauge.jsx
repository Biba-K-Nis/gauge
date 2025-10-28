import { useRef, useEffect, useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);


const NEEDLE_PIVOT_OFFSET_PX = 0;   
const NEEDLE_LENGTH_K = 1.5;       

const GaugeGradientPlugin = {
  id: "gaugeGradient",
  beforeDatasetsDraw(chart, _args, opts) {
    const { ctx, chartArea } = chart || {};
    if (!ctx || !chartArea) return;
    const ds = chart.config.data?.datasets?.[0];
    if (!ds) return;
    const start = opts?.startColor ?? "#b6b6b6ff";
    const end = opts?.endColor ?? "#FF3B3B";
    const bg = opts?.bgColor ?? "#EAEAEA";
    const grad = ctx.createLinearGradient(chartArea.left, chartArea.bottom, chartArea.right, chartArea.bottom);
    grad.addColorStop(0, start);
    grad.addColorStop(1, end);
    ds.backgroundColor = [grad, bg];
  },
};

const GaugeNeedlePlugin = {
  id: "gaugeNeedle",
  afterDatasetsDraw(chart, _args, opts) {
    const area = chart.chartArea;
    const ctx = chart.ctx;
    if (!area || !ctx) return;

    const ds = chart.config.data?.datasets?.[0];
    const raw = Array.isArray(ds?.data) ? Number(ds.data[0]) : 0;
    const val = Math.max(0, Math.min(100, raw));

    const rotationDeg = opts?.rotation ?? -90;
    const circumferenceDeg = opts?.circumference ?? 180;
    const rotation = rotationDeg * (Math.PI / 180);
    const circumference = circumferenceDeg * (Math.PI / 180);
    const target = rotation + (val / 100) * circumference;

    if (typeof chart.$needleAngle !== "number") chart.$needleAngle = rotation;
    if (typeof chart.$needleTarget !== "number") chart.$needleTarget = chart.$needleAngle;

    if (Math.abs(target - chart.$needleTarget) > 1e-6) {
      chart.$needleStart = chart.$needleAngle;
      chart.$needleTarget = target;
      const speedDegPerSec = Math.max(10, Number(opts?.speedDegPerSec ?? 180));
      const speedRadPerSec = speedDegPerSec * (Math.PI / 180);
      const distance = Math.abs(chart.$needleTarget - chart.$needleStart);
      const durationMs = Math.max(120, (distance / speedRadPerSec) * 1000);
      chart.$needleDuration = durationMs;
      chart.$needleStartTime = performance.now();
      chart.$needleAnimating = true;
    }

    let animating = false;
    if (chart.$needleAnimating && chart.$needleStartTime != null && chart.$needleDuration > 0) {
      const now = performance.now();
      const t = Math.min(1, (now - chart.$needleStartTime) / chart.$needleDuration);
      chart.$needleAngle = chart.$needleStart + (chart.$needleTarget - chart.$needleStart) * t;
      animating = t < 1;
      if (!animating) {
        chart.$needleAnimating = false;
        chart.$needleAngle = chart.$needleTarget;
      }
    }

    const meta = chart.getDatasetMeta(0);
    const arc = meta?.data?.[0];
    if (!arc) return;

    const outerR = arc.outerRadius || 0;

    
    const pivotOffsetPx = Number(opts?.needlePivotOffsetPx ?? NEEDLE_PIVOT_OFFSET_PX);
    const lenK = Math.max(0, Math.min(1, Number(opts?.needleLengthK ?? NEEDLE_LENGTH_K)));
    const cx = arc.x;
    const cy = arc.y + pivotOffsetPx;     
    const needleLen = outerR * lenK;
    

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(chart.$needleAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -needleLen);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = opts?.needleColor ?? "#333";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = opts?.needleColor ?? "#333";
    ctx.fill();
    ctx.restore();

    if (animating) requestAnimationFrame(() => chart.draw());
  },
};

ChartJS.register(GaugeGradientPlugin, GaugeNeedlePlugin);

export default function Gauge({
  value = 0,
  label = "",
  startColor = "#5c5b5bff",
  endColor = "#66ff00ff",
  bgColor = "#EAEAEA",
  needleColor = "#333",
  speedDegPerSec = 180,
  height = 150,
  rotation = -90,
  circumference = 180,
  cutout = "70%",
  showValue = true,
  className = "gauge",
  needlePivotOffsetPx,     
  needleLengthK,           
}) {
  const chartRef = useRef(null);
  const v = Math.max(0, Math.min(100, Math.round(value)));

  const data = useMemo(() => ({
    labels: ["Заполнено", "Пусто"],
    datasets: [{ data: [0, 100], backgroundColor: [startColor, bgColor], borderWidth: 0, cutout }],
  }), [cutout, startColor, bgColor]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    rotation,
    circumference,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
      gaugeGradient: { startColor, endColor, bgColor },
      gaugeNeedle: {
        rotation, circumference, needleColor, speedDegPerSec,
        needlePivotOffsetPx, needleLengthK,
      },
    },
    animation: false,
  }), [bgColor, circumference, endColor, needleColor, rotation, speedDegPerSec, startColor, needlePivotOffsetPx, needleLengthK]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const ds = chart.data?.datasets?.[0];
    if (!ds) return;
    ds.data[0] = v;
    ds.data[1] = 100 - v;
    chart.update("none");
  }, [v]);

  return (
    <div className={className}>
      <div className="gauge-chart" style={{ height }}>
        <Doughnut ref={chartRef} data={data} options={options} />
      </div>
      {showValue && <div className="gauge-value">{v}%</div>}
      {label ? <div className="gauge-label">{label}</div> : null}
    </div>
  );
}
