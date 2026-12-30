export const CALENDAR_ROOM_THUMBS = [
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1590490360182-c33db5773347?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
];

export const FEATURED_UNITS = [
  {
    id: 'suite-3',
    roomNumber: 3,
    name: 'Sea View Suite 3',
    category: 'Family',
    meta: '24/7 Check-in • Up to 4 guests • Balcony view',
    price: '$140',
    ratePerDay: 140,
    badge: 'Family',
    photo: CALENDAR_ROOM_THUMBS[3],
  },
  {
    id: 'family-villa-302',
    roomNumber: 302,
    name: 'Family Villa 302',
    category: 'Family',
    meta: '24/7 Check-in • Up to 6 guests • 3 bedrooms',
    price: '$185',
    ratePerDay: 185,
    badge: 'Family',
    photo: CALENDAR_ROOM_THUMBS[0],
  },
  {
    id: 'single-house-201',
    roomNumber: 201,
    name: 'Single House 201',
    category: 'Single House',
    meta: '24/7 Check-in • Up to 2 guests • Private yard',
    price: '$95',
    ratePerDay: 95,
    badge: 'Single House',
    photo: CALENDAR_ROOM_THUMBS[1],
  },
  {
    id: 'family-villa-405',
    roomNumber: 405,
    name: 'Executive Family Villa 405',
    category: 'Family',
    meta: '24/7 Check-in • Up to 8 guests • Lounge & VIP',
    price: '$240',
    ratePerDay: 240,
    badge: 'Family',
    photo: CALENDAR_ROOM_THUMBS[2],
  },
];

export function isRoomCurrentlyOccupied(roomNumber, reservations = [], roomOverrides = {}) {
  const override = roomOverrides?.[roomNumber];
  if (override?.status === 'Available') return false;
  if (override?.status === 'Occupied') return true;

  return reservations.some(
    (r) =>
      Number(r.roomNumber) === Number(roomNumber) &&
      (r.status === 'Occupied' || r.status === 'Booked')
  );
}