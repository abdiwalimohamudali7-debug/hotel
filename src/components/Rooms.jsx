import React, { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  Wrench,
  X,
  UserCheck,
  Printer,
  Filter,
} from 'lucide-react';
import {
  COUNTRY_CODES,
  SOMALIA_LOCATION_LABEL,
  validateCountryPhone,
} from '../utils/phoneValidation';
import { getRoomPhoto, handleRoomImgError } from '../utils/roomMedia';

const STORAGE_KEY = 'xamar_rooms_overrides_v1';
const TOTAL_ROOMS = 400;
const STATUSES = ['Available', 'Occupied', 'Reserved', 'Cleaning', 'Maintenance'];

function buildInitialRooms() {
  return Array.from({ length: TOTAL_ROOMS }, (_, idx) => {
    const roomNumber = idx + 1;
    const floor = Math.ceil(roomNumber / 40);
    const category =
      roomNumber % 20 === 0
        ? 'Presidential Suite'
        : roomNumber % 7 === 0
        ? 'Executive Suite'
        : roomNumber % 3 === 0
        ? 'Family Suite'
        : 'Single House';

    const pricePerNight =
      category === 'Presidential Suite'
        ? 320
        : category === 'Executive Suite'
        ? 240
        : category === 'Family Suite'
        ? 185
        : 95;

    const status =
      roomNumber % 11 === 0
        ? 'Maintenance'
        : roomNumber % 5 === 0
        ? 'Cleaning'
        : roomNumber % 4 === 0
        ? 'Reserved'
        : roomNumber % 2 === 0
        ? 'Occupied'
        : 'Available';

    return {
      roomNumber,
      floor,
      category,
      pricePerNight,
      status,
      guestName: status === 'Occupied' || status === 'Reserved' ? `Marti #${roomNumber}` : '',
      freeAt: status === 'Available' ? 'Hadda' : '24h',
    };
  });
}

function readOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function Rooms({
  searchQuery = '',
  phoneContext,
  roomSync,
  pendingRoomBookings = [],
}) {
  const countryCodes = phoneContext?.countryCodes?.length ? phoneContext.countryCodes : COUNTRY_CODES;
  const validatePhone = phoneContext?.validatePhone || validateCountryPhone;

  const [overrides, setOverrides] = useState(() => ({
    ...readOverrides(),
    ...(roomSync?.roomOverrides || {}),
  }));

  const [statusFilter, setStatusFilter] = useState('All');
  const [floorFilter, setFloorFilter] = useState('All');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [countryCode, setCountryCode] = useState('+252');
  const [phone, setPhone] = useState('');
  const [nights, setNights] = useState(2);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (roomSync?.roomOverrides) {
      setOverrides((prev) => ({ ...prev, ...roomSync.roomOverrides }));
    }
  }, [roomSync?.roomOverrides]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  }, [overrides]);

  const rooms = useMemo(() => {
    return buildInitialRooms().map((room) => {
      const ov = overrides[room.roomNumber];
      return ov ? { ...room, ...ov } : room;
    });
  }, [overrides]);

  const counts = useMemo(() => {
    return {
      total: rooms.length,
      available: rooms.filter((r) => r.status === 'Available').length,
      occupied: rooms.filter((r) => r.status === 'Occupied').length,
      reserved: rooms.filter((r) => r.status === 'Reserved').length,
      cleaning: rooms.filter((r) => r.status === 'Cleaning').length,
      maintenance: rooms.filter((r) => r.status === 'Maintenance').length,
    };
  }, [rooms]);

  const q = searchQuery.trim().toLowerCase();
  const visibleRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      const matchFloor = floorFilter === 'All' || String(r.floor) === String(floorFilter);
      const matchQuery =
        !q ||
        String(r.roomNumber).includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        String(r.guestName || '').toLowerCase().includes(q);
      return matchStatus && matchFloor && matchQuery;
    });
  }, [rooms, statusFilter, floorFilter, q]);

  const applyRoomUpdate = (roomNumber, patch) => {
    setOverrides((prev) => {
      const next = {
        ...prev,
        [roomNumber]: { ...(prev[roomNumber] || {}), ...patch },
      };
      roomSync?.onRoomStatusChange?.({
        roomNumber,
        ...next[roomNumber],
      });
      return next;
    });
  };

  const handleConfirmBookingAndReceipt = (e) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setError('');

    const cleanGuest = guestName.trim();
    if (cleanGuest.length < 3) {
      setError('Fadlan geli magaca martida.');
      return;
    }

    const phoneCheck = validatePhone(countryCode, phone);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error);
      return;
    }

    const nightCount = Math.max(1, Number(nights) || 1);
    const total = nightCount * selectedRoom.pricePerNight;

    applyRoomUpdate(selectedRoom.roomNumber, {
      status: 'Occupied',
      guestName: cleanGuest,
      phone: phoneCheck.formatted,
      locationLabel: phoneCheck.location?.locationLabel || SOMALIA_LOCATION_LABEL,
      freeAt: `${nightCount} habeen`,
    });

    setReceipt({
      code: `REC-${Date.now().toString().slice(-6)}`,
      roomNumber: selectedRoom.roomNumber,
      category: selectedRoom.category,
      guestName: cleanGuest,
      phone: phoneCheck.formatted,
      nights: nightCount,
      total,
      paidAt: new Date().toLocaleString('en-GB', { hour12: false }),
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
            XamarHotel • 400 Rooms Live Inventory
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            Qolalka Huteelka ({counts.total} Qol)
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/70">
            Bannaan: <strong>{counts.available}</strong> • La degan yahay: <strong>{counts.occupied}</strong> •
            La qabsaday: <strong>{counts.reserved}</strong> • Nadiifin: <strong>{counts.cleaning}</strong> •
            Dayactir: <strong>{counts.maintenance}</strong>
          </p>
        </div>

        {pendingRoomBookings.length > 0 && (
          <span className="rounded-xl bg-[#0B3B31] px-4 py-2 text-xs font-extrabold text-[#E89B3C]">
            {pendingRoomBookings.length} ballan oo Bookings ka yimid
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B3B31]/10 bg-white p-4 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === st
                  ? 'bg-[#0B3B31] text-[#F6F2E4] dark:bg-[#E89B3C] dark:text-[#072B24]'
                  : 'bg-[#F3F5F2] text-slate-600 hover:text-[#0B3B31] dark:bg-[#051C17] dark:text-[#F6F2E4]/75'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#E89B3C]" />
          <select
            value={floorFilter}
            onChange={(e) => setFloorFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3 py-1.5 text-xs font-bold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
          >
            <option value="All">All Floors (1–10)</option>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((fl) => (
              <option key={fl} value={fl}>
                Floor {fl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Rooms Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleRooms.slice(0, 48).map((room) => {
          const isOccupied = room.status === 'Occupied' || room.status === 'Reserved';
          const badgeStyle =
            room.status === 'Available'
              ? 'bg-emerald-600 text-white'
              : room.status === 'Occupied'
              ? 'bg-rose-600 text-white'
              : room.status === 'Reserved'
              ? 'bg-[#E89B3C] text-[#072B24]'
              : room.status === 'Cleaning'
              ? 'bg-sky-600 text-white'
              : 'bg-amber-700 text-white';

          return (
            <div
              key={room.roomNumber}
              className="overflow-hidden rounded-2xl border border-[#0B3B31]/12 bg-white shadow-xs transition hover:border-[#E89B3C] dark:border-[#E89B3C]/20 dark:bg-[#092822]"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#051C17]">
                <img
                  src={getRoomPhoto(room.roomNumber, overrides)}
                  alt={`Room ${room.roomNumber}`}
                  onError={(e) => handleRoomImgError(e, room.roomNumber)}
                  className={`h-full w-full object-cover transition duration-300 ${
                    isOccupied ? 'blur-[1.5px] brightness-75' : ''
                  }`}
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#072B24]/90 px-2.5 py-1 text-xs font-extrabold text-[#E89B3C] ring-1 ring-[#E89B3C]/35">
                  Room #{room.roomNumber}
                </span>
                <span className={`absolute top-2.5 right-2.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${badgeStyle}`}>
                  {room.status}
                </span>
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0B3B31] dark:text-[#F6F2E4]">{room.category}</span>
                  <span className="font-extrabold text-[#E89B3C]">${room.pricePerNight}/hab</span>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">
                  Floor {room.floor} • {room.guestName ? `Marti: ${room.guestName}` : 'Bannaan'}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRoom(room);
                      setGuestName(room.guestName || '');
                      setReceipt(null);
                      setError('');
                    }}
                    className="flex-1 rounded-xl bg-[#0B3B31] px-3 py-2 text-xs font-extrabold text-[#F6F2E4] transition hover:bg-[#E89B3C] hover:text-[#072B24]"
                  >
                    {room.status === 'Available' ? 'Qabso & Rasiidh' : 'Maamul Qolka'}
                  </button>
                  {room.status !== 'Available' && (
                    <button
                      type="button"
                      onClick={() =>
                        applyRoomUpdate(room.roomNumber, {
                          status: 'Available',
                          guestName: '',
                          freeAt: 'Hadda',
                        })
                      }
                      className="rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-2.5 py-2 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                    >
                      Bannaanee
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Room Booking & Receipt Modal */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C17]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E89B3C]/35 bg-white shadow-2xl dark:bg-[#092822]">
            <div className="flex items-center justify-between bg-[#0B3B31] px-6 py-4 text-[#F6F2E4]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
                  XamarHotel • Room #{selectedRoom.roomNumber}
                </p>
                <h3 className="text-base font-extrabold">{selectedRoom.category}</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedRoom(null);
                  setReceipt(null);
                }}
                className="rounded-lg p-1.5 hover:bg-[#072B24]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {receipt ? (
              <div className="space-y-4 p-6 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/15 p-3.5 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span className="font-extrabold">Rasiidhka {receipt.code} waa la xaqiijiyay!</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F3F5F2] p-3 dark:bg-[#051C17]">
                    <span className="text-slate-500">Martida</span>
                    <p className="font-bold">{receipt.guestName}</p>
                  </div>
                  <div className="rounded-xl bg-[#F3F5F2] p-3 dark:bg-[#051C17]">
                    <span className="text-slate-500">Qolka</span>
                    <p className="font-bold">Room #{receipt.roomNumber}</p>
                  </div>
                  <div className="rounded-xl bg-[#F3F5F2] p-3 dark:bg-[#051C17]">
                    <span className="text-slate-500">Habeennada</span>
                    <p className="font-bold">{receipt.nights} habeen</p>
                  </div>
                  <div className="rounded-xl bg-[#F3F5F2] p-3 dark:bg-[#051C17]">
                    <span className="text-slate-500">Wadarta</span>
                    <p className="font-extrabold text-[#E89B3C]">${receipt.total}</p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B31] px-4 py-2 font-bold text-[#F6F2E4]"
                  >
                    <Printer className="h-4 w-4 text-[#E89B3C]" /> Daabac
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRoom(null);
                      setReceipt(null);
                    }}
                    className="rounded-xl bg-[#E89B3C] px-4 py-2 font-extrabold text-[#072B24]"
                  >
                    Xir
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBookingAndReceipt} className="space-y-4 p-6 text-xs">
                <label className="block space-y-1 font-semibold">
                  <span>Magaca Martida</span>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                  />
                </label>

                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-2.5 py-2.5 font-bold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                  >
                    {countryCodes.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} {c.country}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="612345678"
                    className="col-span-2 rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                  />
                </div>

                <label className="block space-y-1 font-semibold">
                  <span>Tirada Habeennada</span>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={nights}
                    onChange={(e) => setNights(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                  />
                </label>

                {error && <p className="font-semibold text-rose-600">{error}</p>}

                <div className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4 dark:border-[#E89B3C]/20">
                  <div className="flex gap-1.5">
                    {['Cleaning', 'Maintenance'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          applyRoomUpdate(selectedRoom.roomNumber, { status: st });
                          setSelectedRoom(null);
                        }}
                        className="rounded-xl border border-slate-200 px-3 py-2 font-bold hover:border-[#E89B3C]"
                      >
                        {st === 'Cleaning' ? <Sparkles className="inline h-3.5 w-3.5" /> : <Wrench className="inline h-3.5 w-3.5" />} {st}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E89B3C] px-5 py-2.5 font-extrabold text-[#072B24]"
                  >
                    <UserCheck className="h-4 w-4" /> Xaqiiji & Rasiidh
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}