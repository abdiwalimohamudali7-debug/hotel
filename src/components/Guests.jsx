import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  UserPlus,
  Phone,
  MapPin,
  BedDouble,
  Calendar,
  Trash2,
  RotateCcw,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  COUNTRY_CODES,
  SOMALIA_LOCATION_LABEL,
  detectPhoneLocation,
  validateCountryPhone,
} from '../utils/phoneValidation';
import { extractRoomNumber, getRoomPhoto, handleRoomImgError } from '../utils/roomMedia';

const STORAGE_KEY = 'xamar_guests_registry_v2';
const STATUSES = ['Checked In', 'Confirmed', 'Pending'];

const INITIAL_GUESTS = [
  {
    id: 'G-1',
    guest: 'Maxamed Cali',
    phone: '+252 61 555 0201',
    locationLabel: SOMALIA_LOCATION_LABEL,
    room: 'Suite 302',
    checkIn: '2026-12-30',
    checkOut: '2027-01-02',
    status: 'Checked In',
    roomFixed: true,
    fixedNote: 'Qolka waa la hagaajiyay & la nadiifiyay',
  },
  {
    id: 'G-2',
    guest: 'Fartuun Nuur',
    phone: '+252 61 555 0202',
    locationLabel: SOMALIA_LOCATION_LABEL,
    room: 'Deluxe 201',
    checkIn: '2026-12-30',
    checkOut: '2027-01-01',
    status: 'Confirmed',
    roomFixed: true,
    fixedNote: 'AC & sariirta waa la hubiyay',
  },
  {
    id: 'G-3',
    guest: 'Cabdiraxmaan Warsame',
    phone: '+252 61 555 0203',
    locationLabel: SOMALIA_LOCATION_LABEL,
    room: 'Executive 405',
    checkIn: '2026-12-31',
    checkOut: '2027-01-04',
    status: 'Pending',
    roomFixed: false,
    fixedNote: 'Wali lama hagaajin',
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

export default function Guests({
  searchQuery = '',
  phoneContext,
  roomOverrides = {},
  onRoomStatusChange,
}) {
  const countryCodes = phoneContext?.countryCodes?.length ? phoneContext.countryCodes : COUNTRY_CODES;
  const validatePhone = phoneContext?.validatePhone || validateCountryPhone;

  const [guests, setGuests] = useState(() => readStorage(STORAGE_KEY, INITIAL_GUESTS));
  const [statusFilter, setStatusFilter] = useState('All');
  const [showForm, setShowForm] = useState(true);

  const [guestName, setGuestName] = useState('');
  const [countryCode, setCountryCode] = useState('+252');
  const [phone, setPhone] = useState('');
  const [room, setRoom] = useState('Suite 302');
  const [checkIn, setCheckIn] = useState('2026-12-30');
  const [checkOut, setCheckOut] = useState('2027-01-02');
  const [status, setStatus] = useState('Confirmed');
  const [roomFixed, setRoomFixed] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
  }, [guests]);

  const activeCountryMeta = useMemo(
    () => countryCodes.find((c) => c.code === countryCode) || countryCodes[0],
    [countryCodes, countryCode]
  );

  const phoneLocation = useMemo(
    () => detectPhoneLocation(countryCode, phone),
    [countryCode, phone]
  );

  const counts = useMemo(
    () => ({
      total: guests.length,
      checkedIn: guests.filter((g) => g.status === 'Checked In').length,
      confirmed: guests.filter((g) => g.status === 'Confirmed').length,
      pending: guests.filter((g) => g.status === 'Pending').length,
    }),
    [guests]
  );

  const handleAddGuest = (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanName = guestName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 3) {
      setError('Magaca martida waa inuu ka koobnaadaa ugu yaraan 3 xaraf.');
      return;
    }

    const phoneCheck = validatePhone(countryCode, phone);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error);
      return;
    }

    const created = {
      id: `G-${Date.now().toString().slice(-4)}`,
      guest: cleanName,
      phone: phoneCheck.formatted,
      locationLabel:
        phoneCheck.location?.locationLabel ||
        phoneLocation?.locationLabel ||
        activeCountryMeta?.locationLabel ||
        SOMALIA_LOCATION_LABEL,
      room: room.trim() || 'Room #1',
      checkIn,
      checkOut,
      status,
      roomFixed,
      fixedNote: roomFixed ? 'Qolka waa la hagaajiyay' : 'Sugaya hagaajin',
    };

    setGuests((prev) => [created, ...prev]);
    setGuestName('');
    setPhone('');
    setNotice(`Martida ${created.guest} (${created.room}) waa la diiwaangeliyay.`);
  };

  const cycleStatus = (id) => {
    setGuests((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const idx = STATUSES.indexOf(g.status);
        return { ...g, status: STATUSES[(idx + 1) % STATUSES.length] };
      })
    );
  };

  const toggleRoomFixed = (guestItem) => {
    const nextFixed = !guestItem.roomFixed;
    setGuests((prev) =>
      prev.map((g) =>
        g.id === guestItem.id
          ? {
              ...g,
              roomFixed: nextFixed,
              fixedNote: nextFixed ? 'Qolka waa la hagaajiyay' : 'Sugaya hagaajin',
            }
          : g
      )
    );

    const num = extractRoomNumber(guestItem.room);
    if (num && nextFixed) {
      onRoomStatusChange?.({
        roomNumber: num,
        status: roomOverrides?.[num]?.status || 'Available',
        guestName: roomOverrides?.[num]?.guestName || guestItem.guest,
        freeAt: 'Fixed & Ready',
      });
    }
    setNotice(
      nextFixed
        ? `Qolka ${guestItem.room} ee ${guestItem.guest} waa loo calaamadeeyay: Waa la hagaajiyay.`
        : `Qolka ${guestItem.room} ee ${guestItem.guest} waxaa loo calaamadeeyay: Sugaya hagaajin.`
    );
  };

  const handleRemoveGuest = (id) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
  };

  const handleReset = () => {
    setGuests(INITIAL_GUESTS);
    setNotice('Liiska martida waxaa lagu celiyay xogtii hore.');
  };

  const q = searchQuery.trim().toLowerCase();
  const visible = useMemo(() => {
    return guests.filter((g) => {
      const matchesStatus = statusFilter === 'All' || g.status === statusFilter;
      const matchesQuery =
        !q ||
        g.guest.toLowerCase().includes(q) ||
        g.room.toLowerCase().includes(q) ||
        String(g.phone || '').toLowerCase().includes(q) ||
        g.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [guests, statusFilter, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B3B31] text-[#E89B3C]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
              XamarHotel • Guests & Room Readiness
            </p>
            <h2 className="text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
              Diiwaangelinta Martida & Xaaladda Qolalka
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E89B3C] px-4 py-2.5 text-xs font-extrabold text-[#072B24] transition hover:bg-[#D4882A]"
          >
            <UserPlus className="h-4 w-4" /> {showForm ? 'Qari Form-ka' : 'Diiwaangeli Marti'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-[#0B3B31] hover:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:text-[#F6F2E4]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E89B3C]" /> Reset
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#0B3B31] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#E89B3C]" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice('')} className="rounded p-1 hover:bg-[#072B24]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleAddGuest}
          className="grid grid-cols-1 gap-5 rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-8">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <label className="space-y-1 text-xs font-semibold md:col-span-4">
                <span>Magaca Martida</span>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setError('');
                  }}
                  placeholder="Tusaale: Hodan Axmed"
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                />
              </label>

              <label className="space-y-1 text-xs font-semibold md:col-span-5">
                <span>Telefoonka (Digital / Caalami)</span>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      setError('');
                    }}
                    className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-2.5 py-2.5 text-xs font-bold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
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
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError('');
                    }}
                    placeholder={activeCountryMeta?.placeholder || '612345678'}
                    className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                  />
                </div>
              </label>

              <label className="space-y-1 text-xs font-semibold md:col-span-3">
                <span>Qolka (Rooms)</span>
                <input
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="Suite 302 ama #12"
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                />
              </label>

              <label className="space-y-1 text-xs font-semibold md:col-span-3">
                <span>Check In</span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                />
              </label>

              <label className="space-y-1 text-xs font-semibold md:col-span-3">
                <span>Check Out</span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                />
              </label>

              <label className="space-y-1 text-xs font-semibold md:col-span-3">
                <span>Xaaladda</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm font-semibold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-end md:col-span-3">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0B3B31] px-4 py-2.5 text-xs font-extrabold text-[#F6F2E4] transition hover:bg-[#E89B3C] hover:text-[#072B24]"
                >
                  Diiwaangeli Martida
                </button>
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
              <input
                type="checkbox"
                checked={roomFixed}
                onChange={(e) => setRoomFixed(e.target.checked)}
                className="h-4 w-4 rounded accent-[#E89B3C]"
              />
              <Wrench className="h-3.5 w-3.5 text-[#E89B3C]" />
              Qolkiisa waa la hagaajiyay (Ready for guest)
            </label>

            {phoneLocation && (
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E89B3C]">
                <MapPin className="h-3.5 w-3.5" /> {phoneLocation.locationLabel} • {phoneLocation.lineType}
              </p>
            )}

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200">
                {error}
              </p>
            )}
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#E89B3C]/30 bg-[#051C17] lg:col-span-4">
            <img
              src={getRoomPhoto(room, roomOverrides)}
              alt={room || 'Room preview'}
              onError={(e) => handleRoomImgError(e, room)}
              className="h-48 w-full object-cover lg:h-full"
            />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-[#072B24]/90 px-4 py-2.5 text-xs text-[#F6F2E4]">
              <span className="font-extrabold text-[#E89B3C]">{room || 'Room'}</span>
              <span className="font-semibold">
                {roomFixed ? 'Waa la hagaajiyay' : 'Sugaya hagaajin'}
              </span>
            </div>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-[#0B3B31]/10 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F3F5F2] p-1 dark:bg-[#051C17]">
          {[
            { key: 'All', label: `Dhammaan (${counts.total})` },
            { key: 'Checked In', label: `Checked In (${counts.checkedIn})` },
            { key: 'Confirmed', label: `Confirmed (${counts.confirmed})` },
            { key: 'Pending', label: `Pending (${counts.pending})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === tab.key
                  ? 'bg-[#0B3B31] text-[#F6F2E4] dark:bg-[#E89B3C] dark:text-[#072B24]'
                  : 'text-slate-600 hover:text-[#0B3B31] dark:text-[#F6F2E4]/75'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.length === 0 ? (
            <p className="col-span-full py-8 text-center text-xs text-slate-500 dark:text-[#F6F2E4]/70">
              Ma jiraan marti u dhigma raadinta ama shaandhaynta aad dooratay.
            </p>
          ) : (
            visible.map((g) => {
              const roomNum = extractRoomNumber(g.room);
              const ovStatus = roomNum ? roomOverrides?.[roomNum]?.status : null;

              return (
                <div
                  key={g.id}
                  className="overflow-hidden rounded-2xl border border-[#0B3B31]/12 bg-[#F3F5F2]/60 shadow-xs transition hover:border-[#E89B3C] dark:border-[#E89B3C]/20 dark:bg-[#051C17]"
                >
                  <div className="relative h-40 w-full bg-[#051C17]">
                    <img
                      src={getRoomPhoto(g.room, roomOverrides)}
                      alt={g.room}
                      onError={(e) => handleRoomImgError(e, g.room)}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-[#072B24]/90 px-2.5 py-1 text-xs font-extrabold text-[#E89B3C] ring-1 ring-[#E89B3C]/35">
                      {g.room}
                    </span>
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                        g.roomFixed ? 'bg-emerald-600 text-white' : 'bg-[#E89B3C] text-[#072B24]'
                      }`}
                    >
                      {g.roomFixed ? 'Qolka Waa La Hagaajiyay' : 'Sugaya Hagaajin'}
                    </span>
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded bg-[#0B3B31] px-2 py-0.5 text-[10px] font-bold text-[#E89B3C]">
                          {g.id}
                        </span>
                        <h3 className="mt-1 text-base font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
                          {g.guest}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => cycleStatus(g.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#E89B3C]/15 px-2.5 py-1 text-[11px] font-extrabold text-[#E89B3C] hover:bg-[#E89B3C] hover:text-[#072B24]"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {g.status}
                      </button>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600 dark:text-[#F6F2E4]/75">
                      {g.phone && (
                        <p className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-[#E89B3C]" /> {g.phone}
                        </p>
                      )}
                      {g.checkIn && (
                        <p className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#E89B3C]" /> {g.checkIn} → {g.checkOut}
                        </p>
                      )}
                      <p className="flex items-center gap-1.5">
                        <BedDouble className="h-3.5 w-3.5 text-[#E89B3C]" />
                        Rooms Status: <strong>{ovStatus || 'Available'}</strong>
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-[#E89B3C]/15">
                      <button
                        type="button"
                        onClick={() => toggleRoomFixed(g)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B3B31] px-3 py-2 text-[11px] font-extrabold text-[#F6F2E4] transition hover:bg-[#E89B3C] hover:text-[#072B24]"
                      >
                        <Wrench className="h-3.5 w-3.5 text-[#E89B3C]" />
                        {g.roomFixed ? 'Dib U Hubi Hagaajinta' : 'Calaamadee Hagaajiyay'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveGuest(g.id)}
                        aria-label={`Ka saar ${g.guest}`}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-600 transition hover:bg-rose-600 hover:text-white dark:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}