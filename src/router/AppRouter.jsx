import React from 'react';
import Dashboard from '../components/Dashboard';
import Bookings from '../components/Bookings';
import Calendar from '../components/Calendar';
import Rooms from '../components/Rooms';
import Staff from '../components/Staff';
import Guests from '../components/Guests';
import Payments from '../components/Payments';
import Analytics from '../components/Analytics';
import Settings from '../components/Settings';

export default function AppRouter({
  activePage,
  setActivePage,
  user,
  searchQuery = '',
  onLogout,
  phoneContext,
  roomSync,
  sharedReservations = [],
  pendingRoomBookings = [],
  roomOverrides = {},
  latestBookingSignal = null,
  onSyncReservations,
  onRoomStatusChange,
  onDispatchBookingToRooms,
}) {
  switch (activePage) {
    case 'Bookings':
      return (
        <Bookings
          searchQuery={searchQuery}
          sharedReservations={sharedReservations}
          roomOverrides={roomOverrides}
          latestBookingSignal={latestBookingSignal}
          onSyncReservations={onSyncReservations}
          onRoomStatusChange={onRoomStatusChange}
          onDispatchBookingToRooms={onDispatchBookingToRooms}
          onGoToRooms={() => setActivePage('Rooms')}
        />
      );
    case 'Calendar':
      return (
        <Calendar
          searchQuery={searchQuery}
          user={user}
          phoneContext={phoneContext}
          sharedReservations={sharedReservations}
          roomOverrides={roomOverrides}
          latestBookingSignal={latestBookingSignal}
          onSyncReservations={onSyncReservations}
          onRoomStatusChange={onRoomStatusChange}
          onDispatchBookingToRooms={onDispatchBookingToRooms}
        />
      );
    case 'Rooms':
      return (
        <Rooms
          searchQuery={searchQuery}
          phoneContext={phoneContext}
          roomSync={roomSync}
          pendingRoomBookings={pendingRoomBookings}
        />
      );
    case 'Staff':
      return (
        <Staff
          searchQuery={searchQuery}
          phoneContext={phoneContext}
        />
      );
    case 'Guests':
      return (
        <Guests
          searchQuery={searchQuery}
          phoneContext={phoneContext}
          roomOverrides={roomOverrides}
          onRoomStatusChange={onRoomStatusChange}
        />
      );
    case 'Payments':
      return (
        <Payments
          searchQuery={searchQuery}
          sharedReservations={sharedReservations}
        />
      );
    case 'Analytics':
      return (
        <Analytics
          searchQuery={searchQuery}
          sharedReservations={sharedReservations}
          pendingRoomBookings={pendingRoomBookings}
          roomOverrides={roomOverrides}
        />
      );
    case 'Settings':
      return <Settings user={user} onLogout={onLogout} />;
    case 'Dashboard':
    default:
      return (
        <Dashboard
          user={user}
          setActivePage={setActivePage}
          searchQuery={searchQuery}
          sharedReservations={sharedReservations}
          pendingRoomBookings={pendingRoomBookings}
          roomOverrides={roomOverrides}
        />
      );
  }
}