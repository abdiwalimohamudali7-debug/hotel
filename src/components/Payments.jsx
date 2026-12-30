import React, { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  Printer,
  Wallet,
  Plus,
  RotateCcw,
} from 'lucide-react';

const STORAGE_KEY = 'xamar_payments_ledger_v2';

const INITIAL_PAYMENTS = [
  {
    id: 'PAY-901',
    bookingId: 'BK-101',
    guest: 'Maxamed Cali',
    phone: '+252 61 555 0201',
    room: 'Suite 302',
    method: 'EVC Plus',
    totalAmount: 555,
    paidAmount: 555,
    status: 'Paid',
    date: '2026-12-30',
  },
  {
    id: 'PAY-902',
    bookingId: 'BK-102',
    guest: 'Fartuun Nuur',
    phone: '+252 61 555 0202',
    room: 'Deluxe 201',
    method: 'Zaad',
    totalAmount: 370,
    paidAmount: 370,
    status: 'Paid',
    date: '2026-12-30',
  },
  {
    id: 'PAY-903',
    bookingId: 'BK-103',
    guest: 'Cabdiraxmaan Warsame',
    phone: '+252 61 555 0203',
    room: 'Executive 405',
    method: 'Card',
    totalAmount: 720,
    paidAmount: 220,
    status: 'Pending',
    date: '2026-12-31',
  },
  {
    id: 'PAY-904',
    bookingId: 'BK-104',
    guest: 'Aamino Xuseen',
    phone: '+252 61 555 0204',
    room: 'Room #18',
    method: 'Sahal',
    totalAmount: 370,
    paidAmount: 0,
    status: 'Pending',
    date: '2026-12-31',
  },
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Payments({ searchQuery = '', sharedReservations = [] }) {
  const [payments, setPayments] = useState(() => readStorage(STORAGE_KEY, INITIAL_PAYMENTS));
  const [filter, setFilter] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [guest, setGuest] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [room, setRoom] = useState('Room #12');
  const [method, setMethod] = useState('EVC Plus');
  const [totalAmount, setTotalAmount] = useState(185);
  const [paidAmount, setPaidAmount] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payments));
  }, [payments]);

  // Sync any pending shared reservations from Bookings/Calendar without duplicating
  useEffect(() => {
    if (!Array.isArray(sharedReservations) || sharedReservations.length === 0) return;
    setPayments((prev) => {
      const existingKeys = new Set(prev.map((p) => `${p.bookingId}-${p.guest}`));
      const additions = [];
      for (const res of sharedReservations) {
        const bId = res.id || `BK-${res.roomNumber || 'X'}`;
        const gName = res.guest || 'Marti';
        const key = `${bId}-${gName}`;
        if (existingKeys.has(key)) continue;
        const parsedTotal = Number(String(res.total || '185').replace(/[^\d.]/g, '')) || 185;
        const isConfirmed = res.status === 'Confirmed' || res.status === 'Paid';
        additions.push({
          id: `PAY-${Date.now().toString().slice(-4)}-${additions.length + 1}`,
          bookingId: bId,
          guest: gName,
          phone: res.phone || '+252 61 000 0000',
          room: res.roomNumber ? `Room #${res.roomNumber}` : res.room || 'Room #1',
          method: res.paymentMethod || 'EVC Plus',
          totalAmount: parsedTotal,
          paidAmount: isConfirmed ? parsedTotal : 0,
          status: isConfirmed ? 'Paid' : 'Pending',
          date: res.checkIn || '2026-12-30',
        });
      }
      return additions.length ? [...additions, ...prev] : prev;
    });
  }, [sharedReservations]);

  const metrics = useMemo(() => {
    let totalPaid = 0;
    let totalDue = 0;
    let debtorsCount = 0;

    for (const p of payments) {
      const total = Number(p.totalAmount) || 0;
      const paid = Math.min(total, Math.max(0, Number(p.paidAmount) || 0));
      const due = Math.max(0, total - paid);
      totalPaid += paid;
      totalDue += due;
      if (due > 0 || p.status !== 'Paid') debtorsCount += 1;
    }

    return {
      totalPaid,
      totalIncoming: totalPaid,
      totalDue,
      debtorsCount,
    };
  }, [payments]);

  const q = searchQuery.trim().toLowerCase();
  const visible = useMemo(
    () =>
      payments.filter((p) => {
        const due = Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.paidAmount) || 0));
        const matchFilter =
          filter === 'All' ||
          (filter === 'Paid' && p.status === 'Paid' && due === 0) ||
          (filter === 'Debtors' && (due > 0 || p.status !== 'Paid'));

        const matchQuery =
          !q ||
          p.guest.toLowerCase().includes(q) ||
          p.room.toLowerCase().includes(q) ||
          p.bookingId.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q);
        return matchFilter && matchQuery;
      }),
    [payments, filter, q]
  );

  const handleAddRecord = (e) => {
    e.preventDefault();
    if (!guest.trim()) return;
    const total = Math.max(0, Number(totalAmount) || 0);
    const paid = Math.min(total, Math.max(0, Number(paidAmount) || 0));
    const status = total > 0 && paid >= total ? 'Paid' : 'Pending';

    const created = {
      id: `PAY-${Date.now().toString().slice(-4)}`,
      bookingId: bookingId.trim() || `BK-${Date.now().toString().slice(-3)}`,
      guest: guest.trim(),
      phone: '+252 61 000 0000',
      room: room.trim() || 'Room #1',
      method,
      totalAmount: total,
      paidAmount: paid,
      status,
      date: new Date().toISOString().slice(0, 10),
    };

    setPayments((prev) => [created, ...prev]);
    setGuest('');
    setBookingId('');
    setPaidAmount(0);
    setShowAddForm(false);
  };

  const handlePayPartial = (id, addSum) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextPaid = Math.min(p.totalAmount, (Number(p.paidAmount) || 0) + addSum);
        return {
          ...p,
          paidAmount: nextPaid,
          status: nextPaid >= p.totalAmount ? 'Paid' : 'Pending',
        };
      })
    );
  };

  const handleMarkFullPaid = (id) => {
    setPayments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, paidAmount: p.totalAmount, status: 'Paid' } : p
      )
    );
  };

  const handleReset = () => {
    setPayments(INITIAL_PAYMENTS);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B3B31] text-[#E89B3C]">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
              XamarHotel • Payments & Bookings Ledger
            </p>
            <h2 className="text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
              Lacagta La Bixiyay, Soo Gashay & Hadhaaga Ballamaha
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E89B3C] px-4 py-2 text-xs font-extrabold text-[#072B24] hover:bg-[#D4882A]"
          >
            <Plus className="h-4 w-4" /> Diiwaangeli Ballan
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold dark:border-[#E89B3C]/25"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E89B3C]" /> Reset
          </button>
        </div>
      </div>

      {/* 3 Core Finance KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-500/25 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>Lacagta La Bixiyay (Paid)</span>
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            ${metrics.totalPaid}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#F6F2E4]/65">
            Lacagaha laga hubiyay martida
          </p>
        </div>

        <div className="rounded-2xl border border-[#E89B3C]/35 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-[#E89B3C]">
            <span>Lacagta Soo Gashay (Incoming)</span>
            <Wallet className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            ${metrics.totalIncoming}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#F6F2E4]/65">
            Wadarta soo gashay qasnadda huteelka
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/25 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-300">
            <span>Lagu Leeyahay ({metrics.debtorsCount} Ballan)</span>
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-rose-600 dark:text-rose-300">
            ${metrics.totalDue}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#F6F2E4]/65">
            Dadka ballamaha haysta ee hadhaagu ku furan yahay
          </p>
        </div>
      </div>

      {/* Add Booking Debt Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddRecord}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E89B3C]/40 bg-white p-5 dark:bg-[#092822] md:grid-cols-12"
        >
          <input
            type="text"
            required
            value={guest}
            onChange={(e) => setGuest(e.target.value)}
            placeholder="Magaca martida..."
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-3"
          />
          <input
            type="text"
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            placeholder="Booking ID (BK-105)"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-2"
          />
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="Room #12"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-2"
          />
          <input
            type="number"
            min={1}
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            placeholder="Wadarta ($)"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-2"
          />
          <input
            type="number"
            min={0}
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value)}
            placeholder="La bixiyay ($)"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-1"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#0B3B31] px-4 py-2.5 text-xs font-extrabold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#072B24] md:col-span-2"
          >
            Kaydi
          </button>
        </form>
      )}

      {/* Ledger List */}
      <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F3F5F2] p-1 dark:bg-[#051C17]">
            {[
              { key: 'All', label: `Dhammaan (${payments.length})` },
              { key: 'Paid', label: 'La Bixiyay (Paid)' },
              { key: 'Debtors', label: `Lagu Leeyahay (${metrics.debtorsCount})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  filter === tab.key
                    ? 'bg-[#0B3B31] text-[#E89B3C]'
                    : 'text-slate-600 dark:text-[#F6F2E4]/75'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Search className="h-3.5 w-3.5 text-[#E89B3C]" /> {visible.length} diiwaan
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
          {visible.map((p) => {
            const total = Number(p.totalAmount) || 0;
            const paid = Math.min(total, Math.max(0, Number(p.paidAmount) || 0));
            const due = Math.max(0, total - paid);

            return (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#0B3B31] px-2 py-0.5 text-[10px] font-bold text-[#E89B3C]">
                      {p.bookingId}
                    </span>
                    <p className="text-sm font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
                      {p.guest}
                    </p>
                    <span className="text-slate-500">• {p.room} • {p.method}</span>
                  </div>
                  <p className="text-slate-500 dark:text-[#F6F2E4]/70">
                    Wadarta: <strong>${total}</strong> • La bixiyay:{' '}
                    <strong className="text-emerald-600 dark:text-emerald-400">${paid}</strong> • Hadhaaga:{' '}
                    <strong className={due > 0 ? 'text-rose-600 dark:text-rose-300' : 'text-slate-400'}>
                      ${due}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {due > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handlePayPartial(p.id, Math.min(due, 100))}
                        className="rounded-lg border border-[#E89B3C]/40 bg-[#E89B3C]/15 px-2.5 py-1.5 font-extrabold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#072B24]"
                      >
                        +$100
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkFullPaid(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E89B3C] px-3 py-1.5 font-extrabold text-[#072B24]"
                      >
                        <Clock className="h-3.5 w-3.5" /> Xaqiiji Bixinta
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-extrabold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    aria-label="Daabac rasiidh"
                    className="rounded-lg border px-2.5 py-1.5 font-bold hover:border-[#E89B3C]"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#E89B3C]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}