import { useEffect, useRef, useState } from 'react';
import { BDT, cashflow } from '../data/mockData';

const width = 840;
const height = 230;
const left = 48;
const right = 10;
const top = 10;
const bottom = 34;
const maxValue = 25000;
const plotWidth = width - left - right;
const plotHeight = height - top - bottom;
const yFor = (value: number) => top + plotHeight * (1 - value / maxValue);
const pointsFor = (key: 'sales' | 'expenses') => cashflow.map((item, index) => ({
  x: left + (plotWidth * index) / (cashflow.length - 1),
  y: yFor(item[key]),
  value: item[key],
  day: item.day,
}));

function smoothPath(points: { x: number; y: number }[]) {
  return points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const beforePrevious = points[index - 2] ?? previous;
    const next = points[index + 1] ?? point;
    const control1X = previous.x + (point.x - beforePrevious.x) / 6;
    const control1Y = previous.y + (point.y - beforePrevious.y) / 6;
    const control2X = point.x - (next.x - previous.x) / 6;
    const control2Y = point.y - (next.y - previous.y) / 6;
    return `${path} C ${control1X} ${control1Y}, ${control2X} ${control2Y}, ${point.x} ${point.y}`;
  }, '');
}

export default function CashFlowChart() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [entered, setEntered] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setEntered(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const sales = pointsFor('sales');
  const expenses = pointsFor('expenses');
  const salesLine = smoothPath(sales);
  const expenseLine = smoothPath(expenses);
  const active = activeIndex === null ? null : sales[activeIndex];
  const tooltipX = active ? Math.min(width - 160, Math.max(left, active.x + 12)) : 0;
  const tooltipY = active ? Math.max(top, active.y - 58) : 0;

  return <svg ref={svgRef} className={`h-full w-full overflow-visible cashflow-svg${entered ? ' is-entered' : ''}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label="Cash flow chart comparing daily sales and expenses">
    <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4b9c73" stopOpacity=".25"/><stop offset="95%" stopColor="#4b9c73" stopOpacity="0"/></linearGradient></defs>
    {[0, 5000, 10000, 15000, 20000, 25000].map(value => {
      const y = yFor(value);
      return <g key={value}><line x1={left} x2={width - right} y1={y} y2={y} stroke="#c8d6ca" strokeDasharray="3 6"/><text x={left - 8} y={y + 4} textAnchor="end" fill="#66796d" fontSize="11">{value === 0 ? '0' : `${value / 1000}k`}</text></g>;
    })}
    <path className="chart-area-fill" d={`${salesLine} L ${sales[sales.length - 1].x} ${top + plotHeight} L ${sales[0].x} ${top + plotHeight} Z`} fill="url(#salesFill)"/>
    <path className="chart-line-sales" pathLength={1000} d={salesLine} fill="none" stroke="#2E5A40" strokeWidth="2.7" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    <path className="chart-line-expenses" pathLength={1000} d={expenseLine} fill="none" stroke="#98a69a" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    {cashflow.map((item, index) => <text key={item.day} x={sales[index].x} y={height - 5} textAnchor="middle" fill="#66796d" fontSize="12">{item.day}</text>)}
    {active && <g pointerEvents="none" className="chart-hover-guide"><line x1={active.x} x2={active.x} y1={top} y2={top + plotHeight} stroke="#91a797" strokeDasharray="3 4"/><circle cx={active.x} cy={active.y} r="4.5" fill="#2E5A40" stroke="#f7f9f4" strokeWidth="2"/><circle cx={expenses[activeIndex!].x} cy={expenses[activeIndex!].y} r="3.5" fill="#98a69a" stroke="#f7f9f4" strokeWidth="2"/><g transform={`translate(${tooltipX},${tooltipY})`}><rect width="148" height="52" rx="8" fill="#f7f9f4" stroke="#cbd8cc"/><text x="10" y="18" fill="#52645a" fontSize="10">Sales · {BDT(active.value)}</text><text x="10" y="38" fill="#738178" fontSize="10">Expenses · {BDT(expenses[activeIndex!].value)}</text></g></g>}
    <rect x={left} y={top} width={plotWidth} height={plotHeight} fill="transparent" onMouseMove={event => { const rect = event.currentTarget.getBoundingClientRect(); const localX = ((event.clientX - rect.left) / rect.width) * width; const rawIndex = Math.round(((localX - left) / plotWidth) * (cashflow.length - 1)); setActiveIndex(Math.max(0, Math.min(cashflow.length - 1, rawIndex))); }} onMouseLeave={() => setActiveIndex(null)} />
  </svg>;
}
