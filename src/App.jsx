import React, { useEffect, useMemo, useState } from 'react';
import AuthPage from './components/AuthPage';
import DashboardLayout from './layout/DashboardLayout';
import AppRouter from './router/AppRouter';
import { COUNTRY_CODES, validateCountryPhone } from './utils/phoneValidation';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

const ROOM_OVERRIDES_STORAGE_KEY = 'xamar_rooms_overrides_v1';

function readInitialRoomOverrides() {
  try {
    const raw = localStorage.getItem(ROOM_OVERRIDES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function XamarHotelShell() {
  const { dir, language } = useLanguage();

  const [activePage, setActivePage] = useState('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('xamarhotel_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [reservations, setReservations] = useState([]);
  const [pendingRoomBookings, setPendingRoomBookings] = useState([]);
  const [roomOverrides, setRoomOverrides] = useState(readInitialRoomOverrides);
  const [latestBookingSignal, setLatestBookingSignal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(ROOM_OVERRIDES_STORAGE_KEY, JSON.stringify(roomOverrides));
    } catch {
      // ignore storage quota/privacy errors
    }
  }, [roomOverrides]);

  const phoneContext = useMemo(
    () => ({
      countryCodes: COUNTRY_CODES,
      validatePhone: validateCountryPhone,
    }),
    []
  );

  const handleDispatchBookingToRooms = (booking) => {
    if (!booking) return;

    const normalized = {
      id: booking.id || `BK-${Date.now().toString().slice(-6)}`,
      roomNumber: booking.roomNumber ? Number(booking.roomNumber) : null,
      unitName: booking.unitName || booking.unit || 'Room',
      category: booking.category || 'Family',
      guest: booking.guest || 'Marti',
      phone: booking.phone || '',
      locationLabel: booking.locationLabel || 'Muqdisho / Somalia',
      paymentMethod: booking.paymentMethod || 'EVC Plus',
      date: booking.date || new Date().toISOString().slice(0, 10),
      startTime: booking.startTime || '14:00',
      amount: Math.max(1, Number(booking.nights || booking.amount) || 1),
      amountPaid:
        typeof booking.amountPaid === 'number'
          ? booking.amountPaid
          : Number(String(booking.total || '0').replace(/[^0-9.]/g, '')) || 0,
      freeAt: booking.freeAt || 'Pending Checkout',
      status: 'Pending Completion',
      source: booking.source || 'Bookings',
    };

    setPendingRoomBookings((prev) => {
      const withoutDup = prev.filter((item) => item.id !== normalized.id);
      return [normalized, ...withoutDup];
    });

    setReservations((prev) => {
      const withoutDup = prev.filter((item) => item.id !== normalized.id);
      return [normalized, ...withoutDup];
    });

    setLatestBookingSignal(normalized);
  };

  const handleRoomBooked = (receipt) => {
    const newRes = {
      id: receipt.receiptCode,
      unitId: `room-${receipt.roomNumber}`,
      roomNumber: Number(receipt.roomNumber),
      unitName: receipt.roomName,
      category: 'Room',
      guest: receipt.guestName,
      phone: receipt.phoneNumber,
      locationLabel: receipt.locationLabel,
      paymentMethod: receipt.paymentMethod,
      date: receipt.checkIn,
      startTime: '14:00',
      mode: 'days',
      amount: receipt.nights,
      amountPaid: receipt.amountPaid,
      durationText: `${receipt.nights} Maalmo`,
      qty: 1,
      freeAt: `${receipt.checkOut} 12:00`,
      status: 'Occupied',
      source: 'Rooms',
    };

    setPendingRoomBookings((prev) =>
      prev.filter(
        (item) =>
          item.id !== receipt.linkedBookingId &&
          Number(item.roomNumber) !== Number(receipt.roomNumber)
      )
    );

    setReservations((prev) => [newRes, ...prev]);
    setRoomOverrides((prev) => ({
      ...prev,
      [receipt.roomNumber]: {
        status: 'Occupied',
        guestName: receipt.guestName,
        freeAt: `${receipt.checkOut} 12:00`,
      },
    }));
    setLatestBookingSignal(newRes);
  };

  const handleRoomStatusChange = ({
    roomNumber,
    status,
    guestName = null,
    freeAt = 'Available Now (24/7)',
  }) => {
    setRoomOverrides((prev) => ({
      ...prev,
      [roomNumber]: { status, guestName, freeAt },
    }));

    if (status === 'Available') {
      setPendingRoomBookings((prev) =>
        prev.filter((item) => Number(item.roomNumber) !== Number(roomNumber))
      );
      setReservations((prev) =>
        prev.map((r) =>
          Number(r.roomNumber) === Number(roomNumber)
            ? { ...r, status: 'Free / Checked Out', freeAt: 'Available Now (24/7)' }
            : r
        )
      );
    }
  };

  const roomSyncContext = useMemo(
    () => ({
      reservations,
      pendingRoomBookings,
      roomOverrides,
      onRoomBooked: handleRoomBooked,
      onRoomStatusChange: handleRoomStatusChange,
      onDispatchBookingToRooms: handleDispatchBookingToRooms,
      onNavigateToPage: setActivePage,
    }),
    [reservations, pendingRoomBookings, roomOverrides]
  );

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage('Dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('xamarhotel_current_user');
    setUser(null);
    setActivePage('Dashboard');
    setSearchQuery('');
  };

  if (!user) {
    return (
      <div dir={dir} lang={language}>
        <AuthPage onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div dir={dir} lang={language}>
      <DashboardLayout
        activePage={activePage}
        setActivePage={setActivePage}
        user={user}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      >
        <AppRouter
          activePage={activePage}
          setActivePage={setActivePage}
          user={user}
          searchQuery={searchQuery}
          onLogout={handleLogout}
          phoneContext={phoneContext}
          roomSync={roomSyncContext}
          sharedReservations={reservations}
          pendingRoomBookings={pendingRoomBookings}
          roomOverrides={roomOverrides}
          latestBookingSignal={latestBookingSignal}
          onSyncReservations={setReservations}
          onRoomStatusChange={handleRoomStatusChange}
          onDispatchBookingToRooms={handleDispatchBookingToRooms}
        />
      </DashboardLayout>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <XamarHotelShell />
    </LanguageProvider>
  );
}