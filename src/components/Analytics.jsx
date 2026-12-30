import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  CreditCard,
  BedDouble,
  Users,
  AlertCircle,
  Activity,
  RotateCcw,
} from 'lucide-react';

const TOTAL_ROOMS = 400;
const BASE_MONTHLY_REVENUE = 64715;
const BASE_OCCUPIED_ROOMS = 96;

const BASE_BARS = [
  { label: 'Jul', basePct: 64, baseRev: 41200 },
  { label: 'Aug', basePct: 71, baseRev: 46800 },
  { label: 'Sep', basePct: 67, baseRev: 44100 },
  { label: 'Oct', basePct: 75, baseRev: 52300 },
  { label: 'Nov', basePct: 78, baseRev: 54690 },
  { label: 'Dec', basePct: 24, baseRev: BASE_MONTHLY_REVENUE },
];

function safeReadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Analytics({
  searchQuery = '',
  sharedReservations = [],
  pendingRoomBookings = [],
  roomOverrides = {},
}) {
  const [metricMode, setMetricMode] = useState('occupancy');
  const [refreshTick, setRefreshTick] = useState(0);

  const liveData = useMemo(() => {
    void refreshTick;

    const storedRoomOverrides = safeReadStorage('xamar_rooms_overrides_v1', {});
    const mergedOverrides = { ...storedRoomOverrides, ...(roomOverrides || {}) };
    const overrideValues = Object.values(mergedOverrides);

    const occupiedDelta = overrideValues.filter((r) => r?.status === 'Occupied').length;
    const freedDelta = overrideValues.filter((r) => r?.status === 'Available').length;
    const cleaningCount = overrideValues.filter((r) => r?.status === 'Cleaning').length;
    const maintenanceCount = overrideValues.filter((r) => r?.status === 'Maintenance').length;

    const occupiedRooms = Math.min(
      TOTAL_ROOMS,
      Math.max(0, BASE_OCCUPIED_ROOMS + occupiedDelta - freedDelta)
    );
    const availableRooms = Math.max(0, TOTAL_ROOMS - occupiedRooms);
    const occupancyPct = Math.round((occupiedRooms / TOTAL_ROOMS) * 100);

    const payments = safeReadStorage('xamar_payments_ledger_v2', []);
    let paidFromLedger = 0;
    let dueFromLedger = 0;
    let debtorsCount = 0;

    for (const p of payments) {
      const total = Number(p.totalAmount) || 0;
      const paid = Math.min(total, Math.max(0, Number(p.paidAmount) || 0));
      const due = Math.max(0, total - paid);
      paidFromLedger += paid;
      dueFromLedger += due;
      if (due > 0 || p.status !== 'Paid') debtorsCount += 1;
    }

    const guests = safeReadStorage('xamar_guests_registry_v2', []);
    const fixedRoomsCount = guests.filter((g) => g.roomFixed).length;

    const staff = safeReadStorage('xamar_staff_roster_v2', []);
    const staffOnDuty = staff.filter((s) => s.status === 'On Duty').length;

    const localBookings = safeReadStorage('xamar_bookings_list_v1', []);
    const combinedBookings = [...(sharedReservations || []), ...localBookings];
    const pendingCount = (pendingRoomBookings || []).length;

    const totalRevenue =
      payments.length > 0
        ? Math.max(BASE_MONTHLY_REVENUE, paidFromLedger) +
          combinedBookings.reduce((sum, b) => {
            const num = Number(String(b.total || '0').replace(/[^\d.]/g, '')) || 0;
            return sum + num;
          }, 0)
        : BASE_MONTHLY_REVENUE;

    const events = [
      ...combinedBookings.slice(0, 4).map((b, i) => ({
        id: `ev-bk-${b.id || i}`,
        tag: 'Booking',
        title: `${b.guest || 'Marti'} — Room #${b.roomNumber || '?'}`,
        meta: `${b.nights || 1} habeen • ${b.total || '$0'} • ${b.status || 'Sent'}`,
      })),
      ...payments
        .filter((p) => (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0) > 0)
        .slice(0, 3)
        .map((p) => ({
          id: `ev-due-${p.id}`,
          tag: 'Hadhaag',
          title: `${p.guest} (${p.room})`,
          meta: `La bixiyay $${p.paidAmount || 0} / $${p.totalAmount || 0}`,
        })),
      ...overrideValues
        .filter((ov) => ov?.status)
        .slice(0, 3)
        .map((ov, i) => ({
          id: `ev-rm-${ov.roomNumber || i}`,
          tag: 'Room',
          title: `Room #${ov.roomNumber || '?'} → ${ov.status}`,
          meta: ov.guestName ? `Marti: ${ov.guestName}` : 'Waxaa laga cusbooneysiiyay Rooms',
        })),
    ];

    return {
      occupiedRooms,
      availableRooms,
      occupancyPct,
      cleaningCount,
      maintenanceCount,
      paidFromLedger,
      dueFromLedger,
      debtorsCount,
      totalRevenue,
      fixedRoomsCount,
      guestsCount: guests.length,
      staffOnDuty,
      staffTotal: staff.length,
      bookingsCount: combinedBookings.length,
      pendingCount,
      events,
    };
  }, [refreshTick, roomOverrides, sharedReservations, pendingRoomBookings]);

  const bars = useMemo(() => {
    const maxRev = Math.max(
      ...BASE_BARS.map((b) => b.baseRev),
      liveData.totalRevenue,
      1
    );

    return BASE_BARS.map((bar, idx) => {
      const isCurrentMonth = idx === BASE_BARS.length - 1;
      const rev = isCurrentMonth ? liveData.totalRevenue : bar.baseRev;
      const pct = isCurrentMonth ? Math.max(8, liveData.occupancyPct) : bar.basePct;
      const revPct = Math.max(12, Math.round((rev / maxRev) * 100));

      return {
        label: bar.label,
        occupancyPct: pct,
        revenue: rev,
        revenuePct: revPct,
        isCurrentMonth,
      };
    });
  }, [liveData.occupancyPct, liveData.totalRevenue]);

  const q = searchQuery.trim().toLowerCase();
  const visibleEvents = useMemo(() => {
    if (!q) return liveData.events;
    return liveData.events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.meta.toLowerCase().includes(q) ||
        ev.tag.toLowerCase().includes(q)
    );
  }, [liveData.events, q]);

  return (
    <div className="space-y-6">
      {/* KPIs ku xiran xogta dhabta ah */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-4 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-[#E89B3C]">
            <span>Revenue (Live)</span>
            <CreditCard className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            ${liveData.totalRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">
            Ledger Paid: ${liveData.paidFromLedger.toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-4 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-300">
            <span>Lagu Leeyahay ({liveData.debtorsCount})</span>
            <AlertCircle className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-600 dark:text-rose-300">
            ${liveData.dueFromLedger.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">
            {liveData.pendingCount} pending in Rooms
          </p>
        </div>

        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-4 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>Room Occupancy</span>
            <BedDouble className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            {liveData.occupancyPct}%
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">
            {liveData.occupiedRooms} occupied • {liveData.availableRooms} available
          </p>
        </div>

        <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-4 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-[#0B3B31] dark:text-[#E89B3C]">
            <span>Guests & Staff</span>
            <Users className="h-4 w-4" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            {liveData.guestsCount} Marti
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">
            {liveData.fixedRoomsCount} la hagaajiyay • {liveData.staffOnDuty}/{liveData.staffTotal || 4} staff jooga
          </p>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#E89B3C]" />
            <div>
              <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                Occupancy & Revenue Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
                Dec wuxuu si toos ah uga akhrisanayaa qolalka, lacagaha, iyo ballamaha dhacay
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-[#F3F5F2] p-1 text-xs font-bold dark:bg-[#051C17]">
              <button
                type="button"
                onClick={() => setMetricMode('occupancy')}
                className={`rounded-lg px-3 py-1.5 ${
                  metricMode === 'occupancy'
                    ? 'bg-[#0B3B31] text-[#E89B3C]'
                    : 'text-slate-600 dark:text-[#F6F2E4]/70'
                }`}
              >
                Occupancy %
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('revenue')}
                className={`rounded-lg px-3 py-1.5 ${
                  metricMode === 'revenue'
                    ? 'bg-[#0B3B31] text-[#E89B3C]'
                    : 'text-slate-600 dark:text-[#F6F2E4]/70'
                }`}
              >
                Revenue ($)
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRefreshTick((t) => t + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold hover:border-[#E89B3C] dark:border-[#E89B3C]/25"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#E89B3C]" /> Sync
            </button>
          </div>
        </div>

        <div className="grid h-56 grid-cols-6 items-end gap-3 pt-4">
          {bars.map((bar) => {
            const heightPct = metricMode === 'occupancy' ? bar.occupancyPct : bar.revenuePct;
            const labelValue =
              metricMode === 'occupancy'
                ? `${bar.occupancyPct}%`
                : `$${Math.round(bar.revenue / 1000)}k`;

            return (
              <div key={bar.label} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="text-[11px] font-bold text-[#0B3B31] dark:text-[#E89B3C]">
                  {labelValue}
                </span>
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-xl transition-all duration-300 ${
                    bar.isCurrentMonth
                      ? 'bg-[#E89B3C] ring-2 ring-[#0B3B31]/30'
                      : 'bg-[#0B3B31] dark:bg-[#E89B3C]/75'
                  }`}
                />
                <span className="text-xs font-semibold">{bar.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Events Feed */}
      <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-3 flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#E89B3C]" />
          <h4 className="text-sm font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            Waxyaabaha Ugu Dambeeyay Ee Ka Dhacay Huteelka ({visibleEvents.length})
          </h4>
        </div>

        {visibleEvents.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/70">
            Weli wax isbeddel cusub ah lama diiwaangelin — marka aad `Bookings`, `Rooms`, `Guests`, ama `Payments` wax ka beddesho halkan ayuu ka muuqanayaa.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
            {visibleEvents.map((ev) => (
              <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#0B3B31] px-2 py-0.5 text-[10px] font-bold text-[#E89B3C]">
                    {ev.tag}
                  </span>
                  <span className="font-bold text-[#0B3B31] dark:text-[#F6F2E4]">{ev.title}</span>
                </div>
                <span className="text-slate-500 dark:text-[#F6F2E4]/70">{ev.meta}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}