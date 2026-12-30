export const VERIFIED_ROOM_MEDIA = {
  suites: [
    'https://nobili-design.com/frontend/img/nd-projects/classic-hotel-suite-marble-bathroom/classic-hotel-suite-marble-bathroom-bedroom-1-800.webp',
    'https://nobili-design.com/frontend/img/nd-projects/seaside-boutique-hotel/seaside-boutique-hotel-double-room-1-800.webp',
    'https://nobili-design.com/frontend/img/nd-projects/classic-hotel-suite-marble-bathroom/classic-hotel-suite-marble-bathroom-bedroom-2-800.webp',
    'https://cdn.mos.cms.futurecdn.net/dhfVvvK94X77PVLhWcesyW.jpg',
  ],
  balcony: [
    'https://hotel-aria.com/wp-content/uploads/2024/07/Deluxe_soba_Deluxe_room_sea_view-Hotel_Aria-1.jpg',
    'https://www.sandycove-hotel.co.uk/sites/default/files/2023-08/sch-accom_room-43-1.jpg',
    'https://images.squarespace-cdn.com/content/v1/65ea57ee166f6a2f2b588f9d/33c574d6-04de-41e7-8436-1786f731c0d5/deluxe-hotel-room-with-balcony-in-devon-min.jpg',
    'https://casalomalagunabeach.com/wp-content/uploads/2018/10/CLBH_OVBalconyKing_1600x1600-750x750.jpg',
  ],
  minimalist: [
    'https://images.pexels.com/photos/29559662/pexels-photo-29559662/free-photo-of-modern-minimalist-bedroom-interior-design.jpeg',
    'https://www.oppeinhome.com/upload/images/ueditor/20260421/minimalist-modern-hotel-room-design-.webp',
    'https://www.myboutiquehotel.com/uploadedImg/blog/articles/minimalist-vs-maximalist-which-hotel-design-trend-wins.jpg',
    'https://www.contemporist.com/wp-content/uploads/2022/02/modern-white-minimalist-hotel-room-interior-070222-1137-01.jpg',
  ],
  luxury: [
    'https://specials-images.forbesimg.com/imageserve/6539ef16587d0df6e57d26a6/Screenshot-2023-10-25-at-11-42-02-PM/960x0.jpg?fit=scale',
    'https://images.stockcake.com/public/b/0/3/b032084d-bc94-485e-9b67-dbcd03eac701/luxury-hotel-suite-stockcake.jpg',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1590490360182-c33db5773347?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
  ],
};

export const ALL_ROOM_PHOTOS = [
  ...VERIFIED_ROOM_MEDIA.suites,
  ...VERIFIED_ROOM_MEDIA.balcony,
  ...VERIFIED_ROOM_MEDIA.minimalist,
  ...VERIFIED_ROOM_MEDIA.luxury,
];

export const ROOM_FALLBACK_DATA_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0B3B31"/>
          <stop offset="100%" stop-color="#051C17"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="400" cy="215" r="56" fill="#E89B3C" fill-opacity="0.22"/>
      <text x="400" y="232" text-anchor="middle" fill="#E89B3C" font-family="sans-serif" font-size="38" font-weight="800">XH</text>
      <text x="400" y="305" text-anchor="middle" fill="#F6F2E4" font-family="sans-serif" font-size="22" font-weight="700">XamarHotel Room</text>
    </svg>`
  );

export function extractRoomNumber(roomOrNumber) {
  if (typeof roomOrNumber === 'number' && Number.isFinite(roomOrNumber)) {
    return roomOrNumber;
  }
  const match = String(roomOrNumber || '').match(/\d+/);
  return match ? Number(match[0]) : null;
}

export function getRoomPhoto(roomOrNumber, roomOverrides = {}) {
  const num = extractRoomNumber(roomOrNumber);
  if (num && roomOverrides?.[num]?.photo) {
    return roomOverrides[num].photo;
  }

  const label = String(roomOrNumber || '').toLowerCase();
  if (label.includes('balcony') || label.includes('sea')) {
    const pool = VERIFIED_ROOM_MEDIA.balcony;
    return pool[((num || 1) - 1) % pool.length];
  }
  if (label.includes('suite') || label.includes('executive')) {
    const pool = VERIFIED_ROOM_MEDIA.suites;
    return pool[((num || 1) - 1) % pool.length];
  }

  const index = num ? Math.abs(num - 1) % ALL_ROOM_PHOTOS.length : 0;
  return ALL_ROOM_PHOTOS[index] || ROOM_FALLBACK_DATA_URI;
}

export function handleRoomImgError(event, roomOrNumber) {
  const img = event?.currentTarget;
  if (!img) return;

  const retryCount = Number(img.dataset.retryCount || 0);
  const num = extractRoomNumber(roomOrNumber) || 1;

  if (retryCount < ALL_ROOM_PHOTOS.length) {
    img.dataset.retryCount = String(retryCount + 1);
    img.src = ALL_ROOM_PHOTOS[(num + retryCount) % ALL_ROOM_PHOTOS.length];
    return;
  }

  if (img.src !== ROOM_FALLBACK_DATA_URI) {
    img.src = ROOM_FALLBACK_DATA_URI;
  }
}