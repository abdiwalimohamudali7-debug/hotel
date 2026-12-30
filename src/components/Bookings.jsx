import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Send, CheckCircle2, BedDouble, Trash2 } from 'lucide-react';
import { getRoomPhoto, handleRoomImgError } from '../utils/roomMedia';

const STORAGE_KEY = 'xamar_bookings_list_v1';

const INITIAL_BOOKINGS = [
  {
    id: 'BK-101',
    guest: 'Axmed Cabdi',
    roomNumber: 12,
    category: 'Family',
    nights: 3,
    status: 'Confirmed',
    total: '$555',
  },
  {
    id: 'BK-102',
    guest: 'Naciima Xasan',
    roomNumber: 25,
    category: 'Single House',
    nights: 2,
    status: 'Pending',
    total: '$190',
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

export default function Bookings({
  searchQuery = '',
  sharedReservations = [],
  roomOverrides = {},
  onSyncReservations,
  onRoomStatusChange,
  onDispatchBookingToRooms,
  onGoToRooms,
}) {
  const [bookings, setBookings] = useState(() => readStorage(STORAGE_KEY, INITIAL_BOOKINGS));
  const [guest, setGuest] = useState('');
  const [roomNumber, setRoomNumber] = useState(14);
  const [category, setCategory] = useState('Family');
  const [nights, setNights] = useState(2);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  const allBookings = useMemo(() => {
    const mappedShared = (sharedReservations || []).map((r, i) => ({
      id: r.id || `SH-${i + 1}`,
      guest: r.guest || 'Marti',
      roomNumber: Number(r.roomNumber) || 1,
      category: r.category || 'Family',
      nights: Number(r.nights) || 1,
      status: r.status || 'Pending',
      total: r.total || '$185',
    }));
    return [...bookings, ...mappedShared];
  }, [bookings, sharedReservations]);

  const q = searchQuery.trim().toLowerCase();
  const visible = useMemo(
    () =>
      allBookings.filter(
        (b) =>
          !q ||
          b.guest.toLowerCase().includes(q) ||
          String(b.roomNumber).includes(q) ||
          b.id.toLowerCase().includes(q)
      ),
    [allBookings, q]
  );

  const handleAddAndSend = (e) => {
    e.preventDefault();
    if (!guest.trim()) return;

    const num = Math.min(400, Math.max(1, Number(roomNumber) || 1));
    const nightCount = Math.max(1, Number(nights) || 1);
    const rate = category === 'Single House' ? 95 : 185;
    const newItem = {
      id: `BK-${Date.now().toString().slice(-4)}`,
      guest: guest.trim(),
      roomNumber: num,
      category,
      nights: nightCount,
      status: 'Sent to Rooms',
      total: `$${nightCount * rate}`,
    };

    setBookings((prev) => [newItem, ...prev]);
    onSyncReservations?.(newItem);
    onRoomStatusChange?.({
      roomNumber: num,
      status: 'Reserved',
      guestName: newItem.guest,
      freeAt: `${nightCount} habeen`,
    });
    onDispatchBookingToRooms?.(newItem);
    setGuest('');
    setNotice(`Ballanka ${newItem.id} (Room #${num}) waa loo diray Rooms.`);
  };

  const handleDelete = (id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
            XamarHotel • Bookings Dispatch
          </p>
          <h2 className="text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            Ballamaha & Dirista Qolalka
          </h2>
        </div>
        {onGoToRooms && (
          <button
            type="button"
            onClick={onGoToRooms}
            className="rounded-xl bg-[#0B3B31] px-4 py-2 text-xs font-extrabold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#072B24]"
          >
            Fur Rooms
          </button>
        )}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl bg-[#0B3B31] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <CheckCircle2 className="h-4 w-4 text-[#E89B3C]" /> {notice}
        </div>
      )}

      <form
        onSubmit={handleAddAndSend}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:grid-cols-12"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-4">
          <input
            type="text"
            required
            value={guest}
            onChange={(e) => setGuest(e.target.value)}
            placeholder="Magaca martida..."
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
          />
          <input
            type="number"
            min={1}
            max={400}
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            placeholder="Room # (1-400)"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm font-semibold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
          >
            <option value="Family">Family</option>
            <option value="Single House">Single House</option>
          </select>
          <input
            type="number"
            min={1}
            max={30}
            value={nights}
            onChange={(e) => setNights(e.target.value)}
            placeholder="Habeennada"
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
          />
        </div>

        <div className="flex items-end lg:col-span-3">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E89B3C] px-4 py-2.5 text-xs font-extrabold text-[#072B24] hover:bg-[#D4882A]"
          >
            <Send className="h-4 w-4" /> Add & Send to Rooms
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((b) => (
          <div
            key={b.id}
            className="overflow-hidden rounded-2xl border border-[#0B3B31]/12 bg-white shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]"
          >
            <div className="relative h-36 w-full overflow-hidden bg-[#051C17]">
              <img
                src={getRoomPhoto(b.roomNumber, roomOverrides)}
                alt={`Room ${b.roomNumber}`}
                onError={(e) => handleRoomImgError(e, b.roomNumber)}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-2 left-2 rounded-lg bg-[#072B24]/90 px-2.5 py-1 text-xs font-extrabold text-[#E89B3C]">
                Room #{b.roomNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-4 text-xs">
              <div>
                <p className="text-sm font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">{b.guest}</p>
                <p className="inline-flex items-center gap-1 text-slate-500 dark:text-[#F6F2E4]/70">
                  <CalendarPlus className="h-3.5 w-3.5 text-[#E89B3C]" /> {b.id} • {b.nights} hab • {b.total}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E89B3C]/15 px-2.5 py-1 font-bold text-[#E89B3C]">
                  <BedDouble className="h-3.5 w-3.5" /> {b.status}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}