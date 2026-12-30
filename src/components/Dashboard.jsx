import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  CalendarCheck,
  CreditCard,
  Plus,
  UserCheck,
  ArrowUpRight,
  Award,
  Layers,
  ChevronDown,
  Clock,
} from 'lucide-react';

const TOTAL_ROOMS = 400;
const BASE_REVENUE = 64715;
const BASE_ACTIVE_BOOKINGS = 128;
const BASE_IN_HOUSE_GUESTS = 96;

const BASE_BOOKING_SERIES = {
  week: {
    label: 'This Week',
    max: 350,
    ticks: [350, 275, 200, 125, 0],
    points: [
      { label: 'Mon', value: 140 },
      { label: 'Tue', value: 175 },
      { label: 'Wed', value: 160 },
      { label: 'Thu', value: 225 },
      { label: 'Fri', value: 280 },
      { label: 'Sat', value: 325 },
      { label: 'Sun', value: 295 },
    ],
  },
  month: {
    label: 'This Month',
    max: 1500,
    ticks: [1500, 1250, 1000, 750, 500, 250, 0],
    points: [
      { label: 'May 1', value: 180 },
      { label: 'May 4', value: 340 },
      { label: 'May 6', value: 410 },
      { label: 'May 9', value: 360 },
      { label: 'May 11', value: 650 },
      { label: 'May 14', value: 590 },
      { label: 'May 16', value: 820 },
      { label: 'May 19', value: 740 },
      { label: 'May 21', value: 920 },
      { label: 'May 24', value: 1090 },
      { label: 'May 26', value: 1040 },
      { label: 'May 29', value: 1240 },
      { label: 'May 31', value: 1420 },
    ],
  },
  year: {
    label: 'This Year',
    max: 15000,
    ticks: [15000, 12000, 9000, 6000, 3000, 0],
    points: [
      { label: 'Jan', value: 4200 },
      { label: 'Feb', value: 5100 },
      { label: 'Mar', value: 6400 },
      { label: 'Apr', value: 7200 },
      { label: 'May', value: 8900 },
      { label: 'Jun', value: 9600 },
      { label: 'Jul', value: 10400 },
      { label: 'Aug', value: 11200 },
      { label: 'Sep', value: 10800 },
      { label: 'Oct', value: 12300 },
      { label: 'Nov', value: 13100 },
      { label: 'Dec', value: 14450 },
    ],
  },
};

const INITIAL_BOOKINGS = [
  { id: 'XH-104', guest: 'Maxamed Cali', room: 'Suite 302', type: 'Sea View Suite', nights: 3, total: '$450', status: 'Checked In' },
  { id: 'XH-105', guest: 'Fartuun Nuur', room: 'Deluxe 201', type: 'Deluxe', nights: 2, total: '$240', status: 'Confirmed' },
  { id: 'XH-106', guest: 'Cabdiraxmaan Warsame', room: 'Executive 405', type: 'Executive', nights: 4, total: '$760', status: 'Pending' },
  { id: 'XH-107', guest: 'Aamina Xasan', room: 'Standard 104', type: 'Standard', nights: 2, total: '$170', status: 'Confirmed' },
  { id: 'XH-108', guest: 'Cumar Cabdi', room: 'Suite 305', type: 'Sea View Suite', nights: 5, total: '$950', status: 'Checked In' },
];

const ROOM_TYPE_DISTRIBUTION = [
  { type: 'Sea View Suite', count: 14, share: 32, color: 'bg-[#E89B3C]' },
  { type: 'Deluxe', count: 12, share: 27, color: 'bg-[#0B3B31] dark:bg-[#E89B3C]/80' },
  { type: 'Executive', count: 10, share: 23, color: 'bg-emerald-700 dark:bg-emerald-400' },
  { type: 'Standard', count: 8, share: 18, color: 'bg-slate-500 dark:bg-slate-300' },
];

const TOP_PERFORMING_ROOMS = [
  { room: 'Suite 302', category: 'Sea View Suite', occupancy: '96%', adr: '$190', revenue: '$5,700' },
  { room: 'Executive 405', category: 'Executive', occupancy: '91%', adr: '$175', revenue: '$4,725' },
  { room: 'Deluxe 201', category: 'Deluxe', occupancy: '86%', adr: '$125', revenue: '$3,250' },
  { room: 'Suite 305', category: 'Sea View Suite', occupancy: '84%', adr: '$180', revenue: '$4,536' },
];

const STATUS_FILTERS = ['All', 'Checked In', 'Confirmed', 'Pending'];

function buildSmoothPath(coords) {
  if (!coords.length) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i - 1] || coords[i];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function mapSharedToRow(res) {
  const nights = Math.max(1, Number(res.amount) || 1);
  const totalNum =
    typeof res.amountPaid === 'number'
      ? res.amountPaid
      : Number(String(res.total || '0').replace(/[^0-9.]/g, '')) || 0;

  let status = 'Confirmed';
  if (res.status === 'Occupied') status = 'Checked In';
  else if (res.status === 'Pending Completion') status = 'Pending';

  return {
    id: res.id || `RM-${res.roomNumber || Date.now()}`,
    guest: res.guest || 'Marti',
    room: res.roomNumber ? `Room #${res.roomNumber}` : res.unitName || 'Room',
    type: res.category || 'Room',
    nights,
    total: `$${totalNum.toLocaleString()}`,
    status,
    source: res.source || 'Live',
  };
}

export default function Dashboard({
  user,
  setActivePage,
  searchQuery = '',
  sharedReservations = [],
  pendingRoomBookings = [],
  roomOverrides = {},
}) {
  const [period, setPeriod] = useState('month');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [manualBookings, setManualBookings] = useState(INITIAL_BOOKINGS);
  const [statusFilter, setStatusFilter] = useState('All');

  // Hal il (single source of truth) oo isku xira KPI-yada oo dhan
  const liveStats = useMemo(() => {
    const overrideEntries = Object.values(roomOverrides || {});
    const liveOccupiedCount = overrideEntries.filter((ov) => ov?.status === 'Occupied').length;
    const liveFreedCount = overrideEntries.filter((ov) => ov?.status === 'Available').length;

    const activeSharedList = (sharedReservations || []).filter(
      (r) => r.status !== 'Free / Checked Out'
    );
    const activeSharedCount = activeSharedList.length;

    const sharedRevenue = activeSharedList.reduce((sum, r) => {
      const val =
        typeof r.amountPaid === 'number'
          ? r.amountPaid
          : Number(String(r.total || '0').replace(/[^0-9.]/g, '')) || 0;
      return sum + val;
    }, 0);

    const pendingCount = (pendingRoomBookings || []).length;

    // Guests In-House & Occupied Rooms waa inay is waafaqaan
    const occupiedRoomsCount = Math.min(
      TOTAL_ROOMS,
      Math.max(0, BASE_IN_HOUSE_GUESTS + liveOccupiedCount - liveFreedCount)
    );
    const availableRooms = Math.max(0, TOTAL_ROOMS - occupiedRoomsCount);
    const occupancyPct = Math.round((occupiedRoomsCount / TOTAL_ROOMS) * 100);

    const totalRevenue = BASE_REVENUE + sharedRevenue;
    const activeBookings = BASE_ACTIVE_BOOKINGS + activeSharedCount + pendingCount;
    const revenueDeltaPct = (((totalRevenue - BASE_REVENUE) / BASE_REVENUE) * 100 + 18.4).toFixed(1);

    return {
      totalRevenue,
      revenueDeltaPct,
      activeBookings,
      occupiedRoomsCount,
      liveOccupiedCount,
      availableRooms,
      occupancyPct,
      guestsInHouse: occupiedRoomsCount,
      pendingCount,
      activeSharedCount,
    };
  }, [roomOverrides, sharedReservations, pendingRoomBookings]);

  const kpiCards = useMemo(
    () => [
      {
        label: 'Total Revenue',
        value: `$${liveStats.totalRevenue.toLocaleString()}`,
        change: `+${liveStats.revenueDeltaPct}% vs last month`,
        icon: CreditCard,
      },
      {
        label: 'Active Bookings',
        value: String(liveStats.activeBookings),
        change: `${liveStats.pendingCount} pending in Rooms`,
        icon: CalendarCheck,
      },
      {
        label: 'Room Occupancy',
        value: `${liveStats.occupancyPct}%`,
        change: `${liveStats.availableRooms} / ${TOTAL_ROOMS} rooms available`,
        icon: BedDouble,
      },
      {
        label: 'Guests In-House',
        value: String(liveStats.guestsInHouse),
        change: `${liveStats.occupiedRoomsCount} rooms occupied live`,
        icon: UserCheck,
      },
    ],
    [liveStats]
  );

  const currentSeries = useMemo(() => {
    const base = BASE_BOOKING_SERIES[period];
    const delta = liveStats.activeSharedCount + liveStats.pendingCount;
    if (!delta) return base;

    const points = base.points.map((pt, idx) =>
      idx === base.points.length - 1 ? { ...pt, value: pt.value + delta } : pt
    );
    return { ...base, points };
  }, [period, liveStats.activeSharedCount, liveStats.pendingCount]);

  const latestIndex = currentSeries.points.length - 1;
  const activeIndex = hoveredIndex !== null ? hoveredIndex : latestIndex;
  const activePoint = currentSeries.points[activeIndex];

  const chartGeometry = useMemo(() => {
    const width = 820;
    const height = 280;
    const padLeft = 56;
    const padRight = 20;
    const padTop = 24;
    const padBottom = 42;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const coords = currentSeries.points.map((pt, idx) => {
      const ratioX =
        currentSeries.points.length === 1 ? 0 : idx / (currentSeries.points.length - 1);
      const ratioY = Math.min(Math.max(pt.value / currentSeries.max, 0), 1);
      return {
        ...pt,
        x: padLeft + ratioX * plotW,
        y: padTop + (1 - ratioY) * plotH,
      };
    });

    const linePath = buildSmoothPath(coords);
    const first = coords[0];
    const last = coords[coords.length - 1];
    const baseY = padTop + plotH;
    const areaPath = `${linePath} L ${last.x} ${baseY} L ${first.x} ${baseY} Z`;

    const labelIndices = new Set([
      0,
      Math.floor((coords.length - 1) * 0.2),
      Math.floor((coords.length - 1) * 0.4),
      Math.floor((coords.length - 1) * 0.6),
      Math.floor((coords.length - 1) * 0.8),
      coords.length - 1,
    ]);

    return { width, height, padLeft, plotW, plotH, baseY, coords, linePath, areaPath, labelIndices };
  }, [currentSeries]);

  const activeCoord = chartGeometry.coords[activeIndex];
  const tooltipLeftPct = activeCoord
    ? Math.min(Math.max((activeCoord.x / chartGeometry.width) * 100, 16), 84)
    : 50;
  const tooltipTopPct = activeCoord
    ? Math.max((activeCoord.y / chartGeometry.height) * 100 - 18, 10)
    : 20;

  const combinedBookings = useMemo(() => {
    const mappedShared = Array.isArray(sharedReservations)
      ? sharedReservations.map(mapSharedToRow)
      : [];
    const seenIds = new Set(mappedShared.map((r) => r.id));
    const fallbackRows = manualBookings.filter((r) => !seenIds.has(r.id));
    return [...mappedShared, ...fallbackRows];
  }, [sharedReservations, manualBookings]);

  const q = searchQuery.trim().toLowerCase();
  const filteredBookings = useMemo(() => {
    return combinedBookings.filter((row) => {
      const matchesStatus = statusFilter === 'All' || row.status === statusFilter;
      const matchesQuery =
        !q ||
        row.guest.toLowerCase().includes(q) ||
        row.room.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.type.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [combinedBookings, statusFilter, q]);

  const cycleStatus = (id) => {
    setManualBookings((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const nextStatus =
          row.status === 'Pending'
            ? 'Confirmed'
            : row.status === 'Confirmed'
            ? 'Checked In'
            : 'Pending';
        return { ...row, status: nextStatus };
      })
    );
  };

  return (
    <div className="space-y-6">
      {liveStats.pendingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#072B24] px-5 py-3.5 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#E89B3C]" />
            Waxaa jira <strong>{liveStats.pendingCount}</strong> ballan oo ka yimid Bookings una baahan in lagaga dhammaystiro Rooms.
          </span>
          <button
            type="button"
            onClick={() => setActivePage?.('Rooms')}
            className="inline-flex items-center gap-1 rounded-xl bg-[#E89B3C] px-3.5 py-1.5 text-xs font-extrabold text-[#072B24] transition hover:bg-[#D4882A]"
          >
            Fur Rooms <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
            XamarHotel Mogadishu
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#0B3B31] dark:text-[#F6F2E4] sm:text-2xl">
            Dashboard — {user?.username || 'Admin'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActivePage?.('Calendar')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3B31]/20 bg-[#F3F5F2] px-4 py-2.5 text-sm font-semibold text-[#0B3B31] transition hover:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
          >
            Calendar <ArrowUpRight className="h-4 w-4 text-[#E89B3C]" />
          </button>
          <button
            type="button"
            onClick={() => setActivePage?.('Bookings')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E89B3C] px-4 py-2.5 text-sm font-semibold text-[#072B24] shadow-md shadow-[#E89B3C]/20 transition hover:bg-[#D4882A]"
          >
            <Plus className="h-4 w-4" /> New Booking
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs transition hover:border-[#E89B3C]/60 dark:border-[#E89B3C]/20 dark:bg-[#092822]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-[#F6F2E4]/70">
                  {card.label}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3B31] text-[#E89B3C]">
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                {card.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#E89B3C]">{card.change}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
              Booking Overview
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
              {hoveredIndex !== null ? 'Xogta la xushay' : 'Ugu dambeysay'}:{' '}
              <span className="font-semibold text-[#E89B3C]">
                {activePoint?.label} • {activePoint?.value.toLocaleString()} Bookings
              </span>
            </p>
          </div>

          <div className="relative">
            <select
              aria-label="Booking overview period"
              value={period}
              onChange={(e) => {
                setPeriod(e.target.value);
                setHoveredIndex(null);
              }}
              className="appearance-none rounded-xl border border-[#0B3B31]/15 bg-[#F3F5F2] py-2 pl-3.5 pr-9 text-xs font-semibold text-[#0B3B31] outline-none transition hover:border-[#E89B3C] focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4] sm:text-sm"
            >
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3B31] dark:text-[#E89B3C]" />
          </div>
        </div>

        <div
          className="relative w-full overflow-hidden rounded-xl"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {activeCoord && (
            <div
              style={{
                left: `${tooltipLeftPct}%`,
                top: `${tooltipTopPct}%`,
              }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-[#072B24] px-3 py-2 text-center text-[#F6F2E4] shadow-lg ring-1 ring-[#E89B3C]/40 transition-all duration-200"
            >
              <p className="text-[11px] font-medium text-[#F6F2E4]/75">{activeCoord.label}</p>
              <p className="text-xs font-bold text-[#E89B3C]">
                {activeCoord.value.toLocaleString()} Bookings
              </p>
            </div>
          )}

          <svg
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            className="h-64 w-full sm:h-72"
            role="img"
            aria-label="Booking overview area chart"
          >
            <defs>
              <linearGradient id="xamarBookingArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B3B31" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#E89B3C" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {currentSeries.ticks.map((tick) => {
              const ratio = tick / currentSeries.max;
              const y = chartGeometry.baseY - ratio * chartGeometry.plotH;
              return (
                <g key={tick}>
                  <line
                    x1={chartGeometry.padLeft}
                    y1={y}
                    x2={chartGeometry.width - chartGeometry.padRight}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    className="text-slate-500 dark:text-[#F6F2E4]"
                  />
                  <text
                    x={chartGeometry.padLeft - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-400 text-[11px] font-medium dark:fill-[#F6F2E4]/60"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            <path d={chartGeometry.areaPath} fill="url(#xamarBookingArea)" />
            <path
              d={chartGeometry.linePath}
              fill="none"
              stroke="#0B3B31"
              strokeWidth="3"
              strokeLinecap="round"
              className="dark:stroke-[#E89B3C]"
            />

            {activeCoord && (
              <g>
                <line
                  x1={activeCoord.x}
                  y1={activeCoord.y}
                  x2={activeCoord.x}
                  y2={chartGeometry.baseY}
                  stroke="#E89B3C"
                  strokeDasharray="4 4"
                  strokeOpacity="0.65"
                />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="9" fill="#E89B3C" fillOpacity="0.25" />
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r="5.5"
                  fill="#072B24"
                  stroke="#E89B3C"
                  strokeWidth="2.5"
                />
              </g>
            )}

            {chartGeometry.coords.map((pt, idx) => {
              const colW =
                chartGeometry.coords.length > 1
                  ? chartGeometry.plotW / (chartGeometry.coords.length - 1)
                  : chartGeometry.plotW;
              return (
                <rect
                  key={pt.label}
                  x={pt.x - colW / 2}
                  y={16}
                  width={Math.max(colW, 16)}
                  height={chartGeometry.baseY - 16}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onClick={() => setHoveredIndex(idx)}
                />
              );
            })}

            {chartGeometry.coords.map((pt, idx) => {
              if (!chartGeometry.labelIndices.has(idx)) return null;
              return (
                <text
                  key={pt.label}
                  x={pt.x}
                  y={chartGeometry.height - 12}
                  textAnchor="middle"
                  className="fill-slate-500 text-[11px] font-medium dark:fill-[#F6F2E4]/70"
                >
                  {pt.label}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                Room Occupancy
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
                Isbeddelka toddobaadlaha ah ee qolalka
              </p>
            </div>
            <span className="rounded-full bg-[#0B3B31] px-3 py-1 text-xs font-semibold text-[#E89B3C]">
              Live {liveStats.occupancyPct}% ({liveStats.occupiedRoomsCount}/{TOTAL_ROOMS})
            </span>
          </div>

          <div className="grid h-44 grid-cols-7 items-end gap-2.5 pt-4 sm:gap-4">
            {BASE_BOOKING_SERIES.week.points.map((item, idx) => {
              const isToday = idx === BASE_BOOKING_SERIES.week.points.length - 1;
              const pct = isToday
                ? Math.max(8, liveStats.occupancyPct)
                : Math.min(100, Math.round((item.value / BASE_BOOKING_SERIES.week.max) * 100));
              return (
                <div key={item.label} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-[#F6F2E4]/75">
                    {pct}%
                  </span>
                  <div
                    style={{ height: `${pct}%` }}
                    className="w-full rounded-t-xl bg-[#0B3B31] transition-all duration-300 hover:bg-[#E89B3C] dark:bg-[#E89B3C]"
                  />
                  <span className="text-xs font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#E89B3C]" />
            <div>
              <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                Room Type Distribution
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
                Qaybinta 44 qol oo la boos gareeyay
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {ROOM_TYPE_DISTRIBUTION.map((item) => (
              <div key={item.type} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
                    {item.type}
                  </span>
                  <span className="text-slate-500 dark:text-[#F6F2E4]/75">
                    {item.count} rooms • <strong className="text-[#E89B3C]">{item.share}%</strong>
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3F5F2] dark:bg-[#051C17]">
                  <div
                    style={{ width: `${item.share}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#E89B3C]" />
            <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
              Top Performing Rooms
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setActivePage?.('Rooms')}
            className="text-xs font-semibold text-[#E89B3C] hover:underline"
          >
            Manage Rooms
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TOP_PERFORMING_ROOMS.map((item, idx) => (
            <div
              key={item.room}
              className="rounded-xl border border-[#0B3B31]/10 bg-[#F3F5F2]/70 p-4 transition hover:border-[#E89B3C] dark:border-[#E89B3C]/20 dark:bg-[#051C17]"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B3B31] text-xs font-bold text-[#E89B3C]">
                  #{idx + 1}
                </span>
                <span className="rounded-full bg-[#E89B3C]/20 px-2.5 py-0.5 text-xs font-bold text-[#E89B3C]">
                  {item.occupancy}
                </span>
              </div>
              <h4 className="mt-3 text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                {item.room}
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">{item.category}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs dark:border-[#E89B3C]/15">
                <span className="text-slate-500 dark:text-[#F6F2E4]/70">ADR: {item.adr}</span>
                <span className="text-sm font-bold text-[#0B3B31] dark:text-[#E89B3C]">
                  {item.revenue}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
            Recent Bookings
          </h3>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F3F5F2] p-1 dark:bg-[#051C17]">
            {STATUS_FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab
                    ? 'bg-[#0B3B31] text-[#F6F2E4] dark:bg-[#E89B3C] dark:text-[#072B24]'
                    : 'text-slate-600 hover:text-[#0B3B31] dark:text-[#F6F2E4]/70 dark:hover:text-[#F6F2E4]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-[#E89B3C]/20 dark:text-[#F6F2E4]/65">
                <th className="pb-3 pr-4">ID</th>
                <th className="pb-3 pr-4">Guest</th>
                <th className="pb-3 pr-4">Room</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Nights</th>
                <th className="pb-3 pr-4">Total</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
              {filteredBookings.map((row) => (
                <tr key={row.id} className="transition hover:bg-[#F3F5F2]/60 dark:hover:bg-[#051C17]/60">
                  <td className="py-3 pr-4 font-semibold text-[#E89B3C]">
                    <div>{row.id}</div>
                    {row.source && (
                      <div className="text-[10px] font-bold text-[#0B3B31] dark:text-[#F6F2E4]/70">
                        {row.source}
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-medium">{row.guest}</td>
                  <td className="py-3 pr-4">{row.room}</td>
                  <td className="py-3 pr-4 text-xs text-slate-500 dark:text-[#F6F2E4]/70">
                    {row.type}
                  </td>
                  <td className="py-3 pr-4">{row.nights}</td>
                  <td className="py-3 pr-4 font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                    {row.total}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => cycleStatus(row.id)}
                      className="rounded-full bg-[#0B3B31]/10 px-2.5 py-1 text-xs font-semibold text-[#0B3B31] transition hover:bg-[#E89B3C] hover:text-[#072B24] dark:bg-[#E89B3C]/20 dark:text-[#E89B3C]"
                    >
                      {row.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}