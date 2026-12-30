import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  CalendarDays,
  Clock,
  CalendarCheck,
  DoorOpen,
  Trash2,
  MapPin,
  X,
  CheckCircle2,
} from 'lucide-react';
import {
  COUNTRY_CODES,
  SOMALIA_LOCATION_LABEL,
  detectPhoneLocation,
  validateCountryPhone,
} from '../utils/phoneValidation';
import {
  CALENDAR_ROOM_THUMBS,
  FEATURED_UNITS,
  isRoomCurrentlyOccupied,
} from '../utils/hotelSync';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const DURATION_MODES = [
  { id: 'days', label: 'Maalmo (Days)', unit: 'day' },
  { id: 'week', label: 'Toddobaad (Week)', unit: 'week' },
  { id: 'month', label: 'Bil (Month)', unit: 'month' },
  { id: 'year', label: 'Sanad (Year)', unit: 'year' },
];

const FALLBACK_ROOM_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0B3B31"/>
          <stop offset="100%" stop-color="#051C17"/>
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill="url(#g)"/>
      <path d="M110 148 L200 76 L290 148 V192 H110 Z" fill="none" stroke="#E89B3C" stroke-opacity="0.45" stroke-width="6"/>
      <rect x="176" y="142" width="48" height="50" fill="none" stroke="#E89B3C" stroke-opacity="0.45" stroke-width="5"/>
    </svg>`
  );

function UnitThumb({ src, roomNumber, isOccupied }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_ROOM_SVG);

  useEffect(() => {
    setImgSrc(src || FALLBACK_ROOM_SVG);
  }, [src]);

  return (
    <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#0B3B31]/15 bg-[#051C17]">
      <img
        src={imgSrc}
        alt=""
        aria-hidden="true"
        onError={() => {
          if (imgSrc !== FALLBACK_ROOM_SVG) {
            setImgSrc(FALLBACK_ROOM_SVG);
          }
        }}
        className={`h-full w-full object-cover transition ${
          isOccupied ? 'scale-105 blur-[2px] brightness-75' : ''
        }`}
      />
      <span className="absolute bottom-1 left-1 rounded bg-[#072B24]/95 px-1.5 py-0.5 text-[10px] font-extrabold text-[#E89B3C] ring-1 ring-[#E89B3C]/30">
        #{roomNumber}
      </span>
    </div>
  );
}

function getMonthMatrix(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function formatKey(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function addDurationToDateTime(dateKey, startTime, mode, amount) {
  const qty = Math.max(1, Number(amount) || 1);
  const [y, m, d] = dateKey.split('-').map(Number);
  const [hh, mm] = (startTime || '00:00').split(':').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);

  if (mode === 'days') dt.setDate(dt.getDate() + qty);
  else if (mode === 'week') dt.setDate(dt.getDate() + qty * 7);
  else if (mode === 'month') dt.setMonth(dt.getMonth() + qty);
  else if (mode === 'year') dt.setFullYear(dt.getFullYear() + qty);

  const outDate = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
  const outTime = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(
    2,
    '0'
  )}`;
  return `${outDate} ${outTime}`;
}

function formatDurationLabel(mode, amount) {
  const qty = Math.max(1, Number(amount) || 1);
  if (mode === 'days') return `${qty} ${qty === 1 ? 'Maalin' : 'Maalmo'}`;
  if (mode === 'week') return `${qty} ${qty === 1 ? 'Toddobaad' : 'Toddobaadyo'}`;
  if (mode === 'month') return `${qty} ${qty === 1 ? 'Bil' : 'Bilood'}`;
  return `${qty} ${qty === 1 ? 'Sanad' : 'Sanado'}`;
}

export default function Calendar({
  searchQuery = '',
  user,
  phoneContext,
  sharedReservations,
  roomOverrides = {},
  latestBookingSignal,
  onSyncReservations,
  onRoomStatusChange,
  onDispatchBookingToRooms,
}) {
  const countryCodes = phoneContext?.countryCodes?.length ? phoneContext.countryCodes : COUNTRY_CODES;
  const validatePhone = phoneContext?.validatePhone || validateCountryPhone;

  const today = new Date();
  const [baseYear, setBaseYear] = useState(2026);
  const [baseMonth, setBaseMonth] = useState(3);
  const [selectedKey, setSelectedKey] = useState('2026-05-08');

  const [durationMode, setDurationMode] = useState('days');
  const [durationAmount, setDurationAmount] = useState(2);
  const [startTime, setStartTime] = useState('15:40');

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [filterOpen, setFilterOpen] = useState(false);

  const [quantities, setQuantities] = useState({
    'suite-3': 1,
    'family-villa-302': 1,
    'single-house-201': 1,
    'family-villa-405': 1,
  });

  const [reservations, setReservations] = useState(
    Array.isArray(sharedReservations) ? sharedReservations : []
  );

  const [bookingModalUnit, setBookingModalUnit] = useState(null);
  const [guestName, setGuestName] = useState('');
  const [countryCode, setCountryCode] = useState('+252');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('EVC Plus');
  const [formError, setFormError] = useState('');
  const [lastBookedNotice, setLastBookedNotice] = useState('');
  const [autoSyncBanner, setAutoSyncBanner] = useState('');

  const prevCountRef = useRef(
    Array.isArray(sharedReservations) ? sharedReservations.length : 0
  );
  const prevSignalRef = useRef(latestBookingSignal?.id || null);

  useEffect(() => {
    if (!Array.isArray(sharedReservations)) return;
    setReservations(sharedReservations);

    const hasNewBooking =
      sharedReservations.length > prevCountRef.current ||
      Boolean(latestBookingSignal?.id && latestBookingSignal.id !== prevSignalRef.current);

    prevCountRef.current = sharedReservations.length;
    if (latestBookingSignal?.id) {
      prevSignalRef.current = latestBookingSignal.id;
    }

    if (!hasNewBooking) return;

    const latest = latestBookingSignal || sharedReservations[0];
    if (!latest?.date) return;

    const [y, m] = latest.date.split('-').map(Number);
    if (y && m) {
      setBaseYear(y);
      setBaseMonth(m - 1);
      setSelectedKey(latest.date);
    }
    if (latest.startTime) {
      setStartTime(latest.startTime);
    }

    setAutoSyncBanner(
      `Auto-sync: ${latest.unitName || `Room #${latest.roomNumber}`} waxaa laga soo qabsaday Rooms (${latest.date} ${latest.startTime || ''}).`
    );
  }, [sharedReservations, latestBookingSignal]);

  const updateReservations = (updater) => {
    setReservations((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      onSyncReservations?.(next);
      return next;
    });
  };

  const activeCountryMeta = useMemo(
    () => countryCodes.find((c) => c.code === countryCode) || countryCodes[0],
    [countryCodes, countryCode]
  );

  const phoneLocation = useMemo(
    () => detectPhoneLocation(countryCode, phoneNumber),
    [countryCode, phoneNumber]
  );

  const bookedMap = useMemo(() => {
    const map = {};
    for (const r of reservations) {
      if (r.status === 'Free / Checked Out') continue;
      map[r.date] = (map[r.date] || 0) + 1;
    }
    return map;
  }, [reservations]);

  const secondMonthDate = useMemo(
    () => new Date(baseYear, baseMonth + 1, 1),
    [baseYear, baseMonth]
  );

  const firstMonthName = new Date(baseYear, baseMonth, 1).toLocaleString('en-US', {
    month: 'long',
  });
  const secondMonthName = secondMonthDate.toLocaleString('en-US', {
    month: 'long',
  });

  const firstCells = useMemo(() => getMonthMatrix(baseYear, baseMonth), [baseYear, baseMonth]);
  const secondCells = useMemo(
    () => getMonthMatrix(secondMonthDate.getFullYear(), secondMonthDate.getMonth()),
    [secondMonthDate]
  );

  const shiftMonths = (delta) => {
    const next = new Date(baseYear, baseMonth + delta, 1);
    setBaseYear(next.getFullYear());
    setBaseMonth(next.getMonth());
  };

  const goToday = () => {
    const y = today.getFullYear();
    const m = today.getMonth();
    setBaseYear(y);
    setBaseMonth(m);
    setSelectedKey(formatKey(y, m, today.getDate()));
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleUnits = useMemo(() => {
    return FEATURED_UNITS.filter((u) => {
      const matchCat = categoryFilter === 'All' || u.category === categoryFilter;
      const matchQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        String(u.roomNumber).includes(q) ||
        u.category.toLowerCase().includes(q) ||
        u.meta.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [categoryFilter, q]);

  const openBookingForm = (unit) => {
    if (isRoomCurrentlyOccupied(unit.roomNumber, reservations, roomOverrides)) return;
    setBookingModalUnit(unit);
    setGuestName(user?.username || '');
    setPhoneError('');
    setFormError('');
  };

  const closeBookingForm = () => {
    setBookingModalUnit(null);
    setPhoneError('');
    setFormError('');
  };

  const handleConfirmBookingForm = (e) => {
    e.preventDefault();
    if (!bookingModalUnit) return;

    const cleanGuest = guestName.trim().replace(/\s+/g, ' ');
    if (cleanGuest.replace(/\s/g, '').length < 3) {
      setFormError('Magaca martida waa inuu ka koobnaadaa ugu yaraan 3 xaraf.');
      return;
    }

    const phoneCheck = validatePhone(countryCode, phoneNumber);
    if (!phoneCheck.valid) {
      setPhoneError(phoneCheck.error);
      setFormError(phoneCheck.error);
      return;
    }

    const qty = quantities[bookingModalUnit.id] || 1;
    const cleanAmount = Math.max(1, Number(durationAmount) || 1);
    const freeAt = addDurationToDateTime(selectedKey, startTime, durationMode, cleanAmount);
    const resolvedLocation =
      phoneCheck.location?.locationLabel ||
      phoneLocation?.locationLabel ||
      activeCountryMeta?.locationLabel ||
      SOMALIA_LOCATION_LABEL;

    const rateNum =
      Number(bookingModalUnit.ratePerDay) ||
      Number(String(bookingModalUnit.price || '0').replace(/[^0-9.]/g, '')) ||
      0;

    const newRes = {
      id: `RES-${300 + reservations.length + 1}`,
      unitId: bookingModalUnit.id,
      roomNumber: bookingModalUnit.roomNumber,
      unitName: bookingModalUnit.name,
      category: bookingModalUnit.category,
      guest: cleanGuest,
      phone: phoneCheck.formatted,
      locationLabel: resolvedLocation,
      paymentMethod,
      date: selectedKey,
      startTime,
      mode: durationMode,
      amount: cleanAmount,
      amountPaid: rateNum * cleanAmount * qty,
      durationText: formatDurationLabel(durationMode, cleanAmount),
      qty,
      freeAt,
      status: 'Occupied',
      source: 'Calendar',
    };

    updateReservations((prev) => [newRes, ...prev]);
    onRoomStatusChange?.({
      roomNumber: bookingModalUnit.roomNumber,
      status: 'Occupied',
      guestName: cleanGuest,
      freeAt,
    });
    onDispatchBookingToRooms?.(newRes);

    setLastBookedNotice(
      `Ballan ayaa loo sameeyay ${bookingModalUnit.name} #${bookingModalUnit.roomNumber} (${cleanGuest} • ${phoneCheck.formatted}) — waxaana loo gudbiyay Rooms.`
    );
    setPhoneNumber('');
    closeBookingForm();
  };

  const selectedReservations = useMemo(
    () => reservations.filter((r) => r.date === selectedKey),
    [reservations, selectedKey]
  );

  const unitAvailability = useMemo(() => {
    return FEATURED_UNITS.map((unit) => {
      const activeRes = reservations.find(
        (r) =>
          (r.unitId === unit.id || Number(r.roomNumber) === Number(unit.roomNumber)) &&
          (r.status === 'Occupied' || r.status === 'Booked')
      );
      const isOccupied = isRoomCurrentlyOccupied(unit.roomNumber, reservations, roomOverrides);
      const ov = roomOverrides?.[unit.roomNumber];
      return {
        ...unit,
        occupiedBy: isOccupied ? ov?.guestName || activeRes?.guest || 'Marti' : null,
        durationText: activeRes?.durationText || null,
        freeAt: isOccupied ? ov?.freeAt || activeRes?.freeAt || 'Booked' : 'Available Now (24/7)',
        isOccupied,
      };
    });
  }, [reservations, roomOverrides]);

  const releaseUnit = (unitId, roomNumber) => {
    updateReservations((prev) =>
      prev.map((r) =>
        r.unitId === unitId || (roomNumber && Number(r.roomNumber) === Number(roomNumber))
          ? { ...r, status: 'Free / Checked Out', freeAt: 'Available Now (24/7)' }
          : r
      )
    );
    if (roomNumber) {
      onRoomStatusChange?.({
        roomNumber,
        status: 'Available',
        guestName: null,
        freeAt: 'Available Now (24/7)',
      });
    }
  };

  const removeReservation = (resId, roomNumber) => {
    updateReservations((prev) => prev.filter((r) => r.id !== resId));
    if (roomNumber) {
      onRoomStatusChange?.({
        roomNumber,
        status: 'Available',
        guestName: null,
        freeAt: 'Available Now (24/7)',
      });
    }
  };

  return (
    <div className="space-y-6">
      {autoSyncBanner && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#072B24] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E89B3C]" />
            {autoSyncBanner}
          </span>
          <button
            type="button"
            onClick={() => setAutoSyncBanner('')}
            aria-label="Xir ogeysiiska auto-sync"
            className="rounded-lg p-1 text-[#F6F2E4]/70 hover:bg-[#051C17]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {lastBookedNotice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#0B3B31] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E89B3C]" />
            {lastBookedNotice}
          </span>
          <button
            type="button"
            onClick={() => setLastBookedNotice('')}
            aria-label="Xir ogeysiiska"
            className="rounded-lg p-1 text-[#F6F2E4]/70 hover:bg-[#072B24]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-4 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#E89B3C]/20">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex overflow-hidden rounded-xl border border-slate-200 dark:border-[#E89B3C]/25">
              <button
                type="button"
                onClick={() => shiftMonths(-1)}
                aria-label="Previous month"
                className="px-3 py-2 text-[#0B3B31] transition hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#051C17]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goToday}
                className="border-x border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0B3B31] transition hover:bg-[#F3F5F2] dark:border-[#E89B3C]/25 dark:text-[#F6F2E4] dark:hover:bg-[#051C17] sm:text-sm"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonths(1)}
                aria-label="Next month"
                className="px-3 py-2 text-[#0B3B31] transition hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#051C17]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <span className="ml-1 text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4] sm:text-lg">
              {baseYear}
            </span>

            <span className="rounded-full bg-[#E89B3C]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#0B3B31] dark:text-[#E89B3C]">
              Auto-Sync • Rooms & Booking
            </span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B3B31] transition hover:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4] sm:text-sm"
            >
              <Filter className="h-4 w-4 text-[#E89B3C]" />
              <span>{categoryFilter}</span>
            </button>

            {filterOpen && (
              <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-[#E89B3C]/25 dark:bg-[#072B24]">
                {['All', 'Family', 'Single House'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(opt);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                      categoryFilter === opt
                        ? 'bg-[#0B3B31] text-[#F6F2E4] dark:bg-[#E89B3C] dark:text-[#072B24]'
                        : 'text-slate-700 hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#051C17]'
                    }`}
                  >
                    <span>{opt}</span>
                    {categoryFilter === opt && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { name: firstMonthName, year: baseYear, month: baseMonth, cells: firstCells },
            {
              name: secondMonthName,
              year: secondMonthDate.getFullYear(),
              month: secondMonthDate.getMonth(),
              cells: secondCells,
            },
          ].map((cal) => (
            <div key={`${cal.year}-${cal.month}`} className="space-y-3">
              <h3 className="text-center text-sm font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                {cal.name}
              </h3>

              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400 dark:text-[#F6F2E4]/60">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1.5">
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {cal.cells.map((day, idx) => {
                  if (!day) return <div key={idx} className="h-10" />;
                  const key = formatKey(cal.year, cal.month, day);
                  const isSelected = key === selectedKey;
                  const count = bookedMap[key] || 0;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedKey(key)}
                      className={`relative flex h-10 flex-col items-center justify-center rounded-xl text-sm font-semibold transition ${
                        isSelected
                          ? 'bg-[#0B3B31] text-[#F6F2E4] shadow-md dark:bg-[#E89B3C] dark:text-[#072B24]'
                          : 'text-[#0B3B31] hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#051C17]'
                      }`}
                    >
                      <span>{day}</span>
                      {count > 0 && (
                        <span
                          className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                            isSelected ? 'bg-[#E89B3C] dark:bg-[#072B24]' : 'bg-[#E89B3C]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {DURATION_MODES.map((m) => {
            const active = durationMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setDurationMode(m.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'border-[#0B3B31] bg-[#0B3B31] text-[#F6F2E4] dark:border-[#E89B3C] dark:bg-[#E89B3C] dark:text-[#072B24]'
                    : 'border-slate-200 text-slate-600 hover:border-[#E89B3C] dark:border-[#E89B3C]/20 dark:text-[#F6F2E4]/75'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl bg-[#F3F5F2] p-3.5 dark:bg-[#051C17] sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
            <span>Tirada ({formatDurationLabel(durationMode, durationAmount)})</span>
            <input
              type="number"
              min={1}
              max={60}
              value={durationAmount}
              onChange={(e) => setDurationAmount(e.target.value)}
              className="xamar-input rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-black outline-none focus:border-[#E89B3C]"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
            <span>Saacadda Bilowga (24/7)</span>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="xamar-input rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-black outline-none focus:border-[#E89B3C]"
            />
          </label>

          <div className="flex flex-col justify-center rounded-lg border border-[#E89B3C]/30 bg-white/80 px-3.5 py-2 text-xs dark:bg-[#092822]">
            <span className="text-slate-500 dark:text-[#F6F2E4]/70">
              Firaaqo Noqoshada (Preview)
            </span>
            <span className="mt-0.5 font-bold text-[#0B3B31] dark:text-[#E89B3C]">
              {addDurationToDateTime(selectedKey, startTime, durationMode, durationAmount)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F3F5F2] px-4 py-2.5 text-xs dark:bg-[#051C17]">
          <span className="inline-flex items-center gap-2 font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
            <CalendarDays className="h-4 w-4 text-[#E89B3C]" />
            Selected Date: {selectedKey} • {startTime}
          </span>
          <span className="font-semibold text-[#E89B3C]">
            {selectedReservations.length} ballan maalintan
          </span>
        </div>

        <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-[#E89B3C]/15 dark:border-[#E89B3C]/20">
          {visibleUnits.map((unit, index) => {
            const isOccupied = isRoomCurrentlyOccupied(
              unit.roomNumber,
              reservations,
              roomOverrides
            );
            const roomPhoto =
              unit.photo || CALENDAR_ROOM_THUMBS[index % CALENDAR_ROOM_THUMBS.length];

            return (
              <div
                key={unit.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3.5">
                  <UnitThumb
                    src={roomPhoto}
                    roomNumber={unit.roomNumber}
                    isOccupied={isOccupied}
                  />

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-[#0B3B31] dark:text-[#F6F2E4] sm:text-base">
                        {unit.name}
                      </h4>
                      <span className="rounded-full bg-[#E89B3C]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#0B3B31] dark:text-[#E89B3C]">
                        {unit.badge}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isOccupied
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {isOccupied ? 'Waa la heystaa' : 'Firaaqo'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-[#F6F2E4]/70">
                      {unit.meta}
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#E89B3C]">
                      from {unit.price} / night
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center">
                  <select
                    aria-label={`Quantity for ${unit.name}`}
                    disabled={isOccupied}
                    value={quantities[unit.id] || 1}
                    onChange={(e) =>
                      setQuantities((prev) => ({
                        ...prev,
                        [unit.id]: Number(e.target.value),
                      }))
                    }
                    className="xamar-input rounded-xl border border-slate-200 bg-[#F3F5F2] px-3 py-2 text-sm font-semibold text-black outline-none disabled:opacity-50 dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={isOccupied}
                    onClick={() => openBookingForm(unit)}
                    className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                      isOccupied
                        ? 'cursor-not-allowed bg-slate-300 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        : 'bg-[#0B3B31] text-[#F6F2E4] hover:bg-[#E89B3C] hover:text-[#072B24]'
                    }`}
                  >
                    {isOccupied ? 'La heystaa' : 'Book'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {bookingModalUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C17]/75 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmBookingForm}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-[#E89B3C]/30 bg-white p-6 text-[#072B24] shadow-2xl dark:bg-[#092822] dark:text-[#F6F2E4]"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3 dark:border-[#E89B3C]/20">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E89B3C]">
                  XamarHotel • Form-ka Ballan-qabsashada
                </p>
                <h3 className="text-lg font-extrabold">
                  {bookingModalUnit.name} #{bookingModalUnit.roomNumber}
                </h3>
                <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/70">
                  {selectedKey} • {startTime} • {formatDurationLabel(durationMode, durationAmount)}
                </p>
              </div>
              <button
                type="button"
                onClick={closeBookingForm}
                aria-label="Xir form-ka"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#F3F5F2] dark:hover:bg-[#051C17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block space-y-1 text-xs font-semibold">
                <span>Magaca Martida (ugu yaraan 3 xaraf)</span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setFormError('');
                  }}
                  placeholder="Maxamed Cali"
                  className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm text-[#072B24] outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold">
                <span>Telefoonka (Digital / Caalami + Location)</span>
                <div className="flex gap-2">
                  <select
                    aria-label="Country code"
                    value={countryCode}
                    onChange={(e) => {
                      setCountryCode(e.target.value);
                      setPhoneError('');
                    }}
                    className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-2.5 py-2.5 text-xs font-bold text-[#072B24] outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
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
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value);
                      setPhoneError('');
                    }}
                    placeholder={activeCountryMeta?.placeholder || '612345678'}
                    className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm text-[#072B24] outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
                  />
                </div>

                {phoneLocation && (
                  <div className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#F3F5F2] px-3 py-1.5 text-[11px] font-semibold text-[#0B3B31] dark:bg-[#051C17] dark:text-[#E89B3C]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E89B3C]" />
                    <span>{phoneLocation.locationLabel}</span>
                  </div>
                )}
                {phoneError && (
                  <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                    {phoneError}
                  </p>
                )}
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold">
                  <span>Lacag Bixinta</span>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm font-semibold text-[#072B24] outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
                  >
                    <option value="EVC Plus">EVC Plus</option>
                    <option value="Zaad">Zaad</option>
                    <option value="Sahal">Sahal</option>
                    <option value="Card">Card</option>
                  </select>
                </label>

                <div className="flex flex-col justify-center rounded-xl bg-[#0B3B31] px-4 py-2.5 text-[#F6F2E4]">
                  <span className="text-[10px] uppercase tracking-wider text-[#E89B3C]">
                    Qiimaha Hordhaca
                  </span>
                  <span className="text-base font-extrabold">
                    {bookingModalUnit.price} / habeen
                  </span>
                </div>
              </div>
            </div>

            {formError && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={closeBookingForm}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold hover:bg-[#F3F5F2] dark:border-[#E89B3C]/25 dark:hover:bg-[#051C17]"
              >
                Ka Noqo
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#E89B3C] px-5 py-2.5 text-xs font-extrabold text-[#072B24] transition hover:bg-[#D4882A]"
              >
                Xaqiiji Ballanka
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex items-center gap-2">
          <DoorOpen className="h-5 w-5 text-[#E89B3C]" />
          <div>
            <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
              Qolalka Laga Haysto & Firaaqo Noqoshada
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
              24/7 tracking — muddada la qabsaday iyo marka uu bannaananayo
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {unitAvailability.map((u) => (
            <div
              key={u.id}
              className="rounded-xl border border-[#0B3B31]/12 bg-[#F3F5F2]/70 p-4 dark:border-[#E89B3C]/20 dark:bg-[#051C17]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                  {u.name} #{u.roomNumber}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    u.isOccupied
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {u.isOccupied ? 'La haysto' : 'Firaaqo'}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-600 dark:text-[#F6F2E4]/75">
                {u.isOccupied
                  ? `Waxaa haysta: ${u.occupiedBy}${u.durationText ? ` (${u.durationText})` : ''}`
                  : 'Hadda waa bannaan yahay'}
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#E89B3C]">
                <Clock className="h-4 w-4 shrink-0" />
                <span>{u.isOccupied ? `Firaaqo noqonaya: ${u.freeAt}` : u.freeAt}</span>
              </div>

              {u.isOccupied && (
                <button
                  type="button"
                  onClick={() => releaseUnit(u.id, u.roomNumber)}
                  className="mt-3 w-full rounded-lg border border-[#0B3B31]/20 bg-white py-1.5 text-xs font-semibold text-[#0B3B31] transition hover:bg-[#E89B3C] hover:text-[#072B24] dark:border-[#E89B3C]/30 dark:bg-[#092822] dark:text-[#F6F2E4]"
                >
                  Check Out / Firaaqee
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex items-center gap-2">
          <CalendarCheck className="h-5 w-5 text-[#E89B3C]" />
          <div>
            <h3 className="text-base font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
              Ballamaha La Haysto ({reservations.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-[#F6F2E4]/65">
              Isku xiran Rooms & Booking — maalmo, toddobaad, bil, ama sanad
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-[#E89B3C]/20 dark:text-[#F6F2E4]/65">
                <th className="pb-3 pr-4">ID</th>
                <th className="pb-3 pr-4">Martida</th>
                <th className="pb-3 pr-4">Qolka / Guriga</th>
                <th className="pb-3 pr-4">Bilowga & Muddo</th>
                <th className="pb-3 pr-4">Firaaqo Noqoshada</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
              {reservations.map((r) => (
                <tr key={r.id} className="hover:bg-[#F3F5F2]/60 dark:hover:bg-[#051C17]/60">
                  <td className="py-3 pr-4 font-semibold text-[#E89B3C]">{r.id}</td>
                  <td className="py-3 pr-4 font-medium">
                    <div>{r.guest}</div>
                    {r.phone && <div className="text-[11px] text-slate-400">{r.phone}</div>}
                  </td>
                  <td className="py-3 pr-4">
                    {r.unitName}{' '}
                    <span className="text-xs text-slate-400">#{r.roomNumber}</span>
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {r.date} {r.startTime} • {r.durationText}
                  </td>
                  <td className="py-3 pr-4 text-xs font-semibold text-[#0B3B31] dark:text-[#E89B3C]">
                    {r.freeAt}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-[#0B3B31]/10 px-2.5 py-1 text-xs font-semibold text-[#0B3B31] dark:bg-[#E89B3C]/20 dark:text-[#E89B3C]">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => removeReservation(r.id, r.roomNumber)}
                      aria-label={`Cancel ${r.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-500 hover:text-white dark:text-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Kansal
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}