import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';
import { formatNumber } from '../utils/format';
import { isDarkActive } from '../utils/theme';

// Hanya modul yang dipakai yang didaftarkan agar bundel tetap kecil.
ChartJS.register(LineController, BarController, LineElement, BarElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

export interface Series {
  label: string;
  data: (number | null)[];
  color: string;
  /** garis putus-putus untuk batas referensi */
  dashed?: boolean;
  fill?: boolean;
}

interface Props {
  type: 'line' | 'bar';
  labels: string[];
  series: Series[];
  height?: number;
  unit?: string;
  stacked?: boolean;
  beginAtZero?: boolean;
  legend?: boolean;
}

/** Grafik ringan berbasis Chart.js. Hanya menampilkan data yang diberikan (data aktual pengguna). */
export function Chart({ type, labels, series, height = 200, unit = '', stacked, beginAtZero = true, legend }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const chart = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!canvas.current) return;
    const dark = isDarkActive();
    const grid = dark ? 'rgba(255,255,255,0.07)' : 'rgba(16,74,50,0.07)';
    const tick = dark ? '#9fb0a6' : '#718078';
    const config: ChartConfiguration = {
      type,
      data: {
        labels,
        datasets: series.map((s) => ({
          label: s.label,
          data: s.data,
          borderColor: s.color,
          backgroundColor: type === 'bar' ? s.color : s.fill ? `${s.color}22` : s.color,
          borderWidth: s.dashed ? 1.5 : 2.5,
          borderDash: s.dashed ? [6, 4] : undefined,
          pointRadius: s.dashed ? 0 : labels.length > 30 ? 0 : 3,
          pointHoverRadius: s.dashed ? 0 : 5,
          tension: 0.3,
          fill: !!s.fill,
          spanGaps: true,
          borderRadius: type === 'bar' ? 6 : undefined,
          maxBarThickness: 28,
        })),
      } as ChartConfiguration['data'],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 300 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: legend ?? series.length > 1, position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, color: tick, font: { size: 11, family: 'inherit' } } },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y === null ? '—' : formatNumber(ctx.parsed.y as number, 2)}${unit ? ` ${unit}` : ''}`,
            },
          },
        },
        scales: {
          x: { stacked, grid: { display: false }, ticks: { color: tick, font: { size: 10.5 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 7 } },
          y: {
            stacked,
            beginAtZero,
            grid: { color: grid },
            border: { display: false },
            ticks: { color: tick, font: { size: 10.5 }, maxTicksLimit: 5, callback: (v) => formatNumber(Number(v), 1) },
          },
        },
      },
    };
    chart.current?.destroy();
    chart.current = new ChartJS(canvas.current, config);
    return () => {
      chart.current?.destroy();
      chart.current = null;
    };
  }, [type, labels, series, unit, stacked, beginAtZero, legend]);

  return (
    <div className="chart-box" style={{ height }}>
      <canvas ref={canvas} role="img" aria-label={series.map((s) => s.label).join(', ')} />
    </div>
  );
}
