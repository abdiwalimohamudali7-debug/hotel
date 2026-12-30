import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  UserMinus,
  Clock,
  ArrowRightLeft,
  UserPlus,
  CheckCircle2,
  LogOut,
  LogIn,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Phone,
  MapPin,
  X,
  Upload,
  Eye,
  Trash2,
} from 'lucide-react';
import {
  COUNTRY_CODES,
  SOMALIA_LOCATION_LABEL,
  detectPhoneLocation,
  validateCountryPhone,
} from '../utils/phoneValidation';

const STORAGE_KEYS = {
  staff: 'xamar_staff_roster_v2',
  logs: 'xamar_staff_handover_logs_v2',
};

const HOTEL_ROLES = [
  { role: 'Front Desk Manager', department: 'Reception' },
  { role: 'Receptionist', department: 'Reception' },
  { role: 'Housekeeping Lead', department: 'Housekeeping' },
  { role: 'Room Attendant', department: 'Housekeeping' },
  { role: 'Night Auditor', department: 'Security & Finance' },
  { role: 'Concierge & Guest Care', department: 'Guest Services' },
  { role: 'Hotel Security', department: 'Security & Finance' },
  { role: 'Chef & Kitchen Staff', department: 'Food & Beverage' },
];

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
];

const INITIAL_STAFF = [
  {
    id: 'STF-01',
    name: 'Cabdullahi Xasan',
    role: 'Front Desk Manager',
    department: 'Reception',
    shift: 'Morning',
    shiftWindow: '06:00 - 14:00',
    phone: '+252 61 555 0101',
    locationLabel: SOMALIA_LOCATION_LABEL,
    photo: AVATAR_PRESETS[0],
    status: 'On Duty',
    verified: true,
    lastActionAt: '06:02',
    note: 'Qolalka VIP 1-12 diyaar ah',
  },
  {
    id: 'STF-02',
    name: 'Sahra Maxamed',
    role: 'Housekeeping Lead',
    department: 'Housekeeping',
    shift: 'Morning',
    shiftWindow: '06:00 - 14:00',
    phone: '+252 61 555 0102',
    locationLabel: SOMALIA_LOCATION_LABEL,
    photo: AVATAR_PRESETS[1],
    status: 'On Duty',
    verified: true,
    lastActionAt: '06:05',
    note: 'Dabaqa 2aad waa la nadiifiyay',
  },
  {
    id: 'STF-03',
    name: 'Ibraahim Cali',
    role: 'Receptionist',
    department: 'Reception',
    shift: 'Afternoon',
    shiftWindow: '14:00 - 22:00',
    phone: '+252 61 555 0103',
    locationLabel: SOMALIA_LOCATION_LABEL,
    photo: AVATAR_PRESETS[2],
    status: 'Incoming',
    verified: true,
    lastActionAt: 'Sugaya 14:00',
    note: 'Diyaar u ah wareegga duhurkii',
  },
  {
    id: 'STF-04',
    name: 'Yacquub Warsame',
    role: 'Night Auditor',
    department: 'Security & Finance',
    shift: 'Night',
    shiftWindow: '22:00 - 06:00',
    phone: '+252 61 555 0105',
    locationLabel: SOMALIA_LOCATION_LABEL,
    photo: AVATAR_PRESETS[0],
    status: 'Absent',
    verified: true,
    lastActionAt: '06:12',
    note: 'Maanta fasax / maqan',
  },
];

const INITIAL_LOGS = [
  {
    id: 'LOG-101',
    time: '06:02',
    type: 'Check In',
    staffName: 'Cabdullahi Xasan',
    shift: 'Morning',
    summary: 'Wuxuu la wareegay Reception-ka.',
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

function getCurrentShiftInfo(dateObj) {
  const hour = dateObj.getHours();
  if (hour >= 6 && hour < 14) {
    return { current: 'Morning', next: 'Afternoon', window: '06:00 - 14:00' };
  }
  if (hour >= 14 && hour < 22) {
    return { current: 'Afternoon', next: 'Night', window: '14:00 - 22:00' };
  }
  return { current: 'Night', next: 'Morning', window: '22:00 - 06:00' };
}

function formatTimeHHMM(dateObj) {
  return dateObj.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export default function Staff({ searchQuery = '', phoneContext }) {
  const countryCodes = phoneContext?.countryCodes?.length ? phoneContext.countryCodes : COUNTRY_CODES;
  const validatePhone = phoneContext?.validatePhone || validateCountryPhone;

  const [staffList, setStaffList] = useState(() => readStorage(STORAGE_KEYS.staff, INITIAL_STAFF));
  const [logs, setLogs] = useState(() => readStorage(STORAGE_KEYS.logs, INITIAL_LOGS));

  const [now, setNow] = useState(() => new Date());
  const [activeTab, setActiveTab] = useState('All');
  const [shiftFilter, setShiftFilter] = useState('All');
  const [handoverNote, setHandoverNote] = useState('');
  const [notice, setNotice] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [countryCode, setCountryCode] = useState('+252');
  const [newPhone, setNewPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [selectedRoleKey, setSelectedRoleKey] = useState('Receptionist');
  const [newShift, setNewShift] = useState('Incoming');
  const [shiftWindow, setShiftWindow] = useState('06:00 - 14:00');
  const [newPhoto, setNewPhoto] = useState(AVATAR_PRESETS[0]);
  const [formError, setFormError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.staff, JSON.stringify(staffList));
  }, [staffList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const shiftMeta = useMemo(() => getCurrentShiftInfo(now), [now]);
  const currentTimeStr = useMemo(() => formatTimeHHMM(now), [now]);

  const activeCountryMeta = useMemo(
    () => countryCodes.find((c) => c.code === countryCode) || countryCodes[0],
    [countryCodes, countryCode]
  );

  const phoneLocation = useMemo(
    () => detectPhoneLocation(countryCode, newPhone),
    [countryCode, newPhone]
  );

  const counts = useMemo(
    () => ({
      total: staffList.length,
      onDuty: staffList.filter((s) => s.status === 'On Duty').length,
      incoming: staffList.filter((s) => s.status === 'Incoming').length,
      absent: staffList.filter((s) => s.status === 'Absent').length,
    }),
    [staffList]
  );

  const appendLog = (type, staffName, shift, summary) => {
    setLogs((prev) => [
      { id: `LOG-${Date.now().toString().slice(-4)}`, time: currentTimeStr, type, staffName, shift, summary },
      ...prev,
    ].slice(0, 50));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setNewPhoto(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    setFormError('');
    setPhoneError('');

    const cleanName = newName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 3) {
      setFormError('Magaca shaqaalaha waa inuu ka koobnaadaa ugu yaraan 3 xaraf.');
      return;
    }

    const phoneCheck = validatePhone(countryCode, newPhone);
    if (!phoneCheck.valid) {
      setPhoneError(phoneCheck.error);
      setFormError(phoneCheck.error);
      return;
    }

    const roleObj = HOTEL_ROLES.find((r) => r.role === selectedRoleKey) || HOTEL_ROLES[1];
    const created = {
      id: `STF-${Date.now().toString().slice(-3)}`,
      name: cleanName,
      role: roleObj.role,
      department: roleObj.department,
      shift: shiftMeta.current,
      shiftWindow,
      phone: phoneCheck.formatted,
      locationLabel:
        phoneCheck.location?.locationLabel ||
        phoneLocation?.locationLabel ||
        activeCountryMeta?.locationLabel ||
        SOMALIA_LOCATION_LABEL,
      photo: newPhoto || AVATAR_PRESETS[0],
      status: newShift,
      verified: false,
      lastActionAt: currentTimeStr,
      note: 'Cusub — sugaya xaqiijin profile',
    };

    setStaffList((prev) => [created, ...prev]);
    appendLog('Added', created.name, created.shift, `Shaqaale cusub (${created.role}) ayaa lagu daray liiska.`);
    setNewName('');
    setNewPhone('');
    setShowAddForm(false);
    setSelectedProfile(created);
    setNotice(`${created.name} waa la diiwaangeliyay! Fadlan xaqiiji profile-kiisa.`);
  };

  const handleStatusChange = (memberId, nextStatus) => {
    const target = staffList.find((s) => s.id === memberId);
    if (!target) return;
    const noteText = handoverNote.trim();
    const updated = { ...target, status: nextStatus, lastActionAt: currentTimeStr, note: noteText || target.note };
    setStaffList((prev) => prev.map((s) => (s.id === memberId ? updated : s)));
    if (selectedProfile?.id === memberId) setSelectedProfile(updated);
    appendLog(nextStatus, target.name, target.shift, `${target.name} xaaladdiisu waxay noqotay ${nextStatus}.`);
    setHandoverNote('');
    setNotice(`${target.name} hadda waa ${nextStatus}.`);
  };

  const handleFullShiftHandover = () => {
    const outgoing = staffList.filter((s) => s.status === 'On Duty');
    const incoming = staffList.filter((s) => s.status === 'Incoming');
    const noteText = handoverNote.trim() || 'Wareejin rasmi ah oo shift-ka ah';

    setStaffList((prev) =>
      prev.map((s) => {
        if (s.status === 'On Duty') return { ...s, status: 'Absent', lastActionAt: currentTimeStr, note: noteText };
        if (s.status === 'Incoming') {
          return { ...s, status: 'On Duty', shift: shiftMeta.current, shiftWindow: shiftMeta.window, lastActionAt: currentTimeStr, note: noteText };
        }
        return s;
      })
    );
    appendLog('Handover', `${outgoing.length} baxay → ${incoming.length} galay`, shiftMeta.current, noteText);
    setHandoverNote('');
    setNotice('Shift Handover waa dhammaaday.');
  };

  const handleVerifyProfile = (memberId) => {
    setStaffList((prev) => prev.map((s) => (s.id === memberId ? { ...s, verified: true } : s)));
    const target = staffList.find((s) => s.id === memberId);
    if (target) appendLog('Verified', target.name, target.shift, 'Profile-ka shaqaalaha waa la xaqiijiyay.');
    setSelectedProfile(null);
  };

  const handleRejectInvalidProfile = (memberId) => {
    const target = staffList.find((s) => s.id === memberId);
    if (!target) return;
    setStaffList((prev) => prev.filter((s) => s.id !== memberId));
    appendLog('Rejected', target.name, target.shift, 'Xog aan jirin ayaa laga saaray liiska.');
    setSelectedProfile(null);
    setNotice(`Xogta ${target.name} waa laga celiyay liiska.`);
  };

  const handleResetDemo = () => {
    setStaffList(INITIAL_STAFF);
    setLogs(INITIAL_LOGS);
    setSelectedProfile(null);
    setNotice('Liiska shaqaalaha waxaa lagu celiyay xogtii hore.');
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredStaff = useMemo(
    () =>
      staffList.filter((member) => {
        const matchesTab = activeTab === 'All' || member.status === activeTab;
        const matchesShift = shiftFilter === 'All' || member.shift === shiftFilter;
        const matchesQuery =
          !q ||
          member.name.toLowerCase().includes(q) ||
          member.role.toLowerCase().includes(q) ||
          member.department.toLowerCase().includes(q) ||
          member.phone.toLowerCase().includes(q);
        return matchesTab && matchesShift && matchesQuery;
      }),
    [staffList, activeTab, shiftFilter, q]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E89B3C]">XamarHotel • Staff & Shift Control</p>
          <h2 className="mt-1 text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
            Shaqaalaha Huteelka (Jooga, Soo Galaya & Maqan)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#F6F2E4]/70">
            Saacadda: <strong>{currentTimeStr}</strong> • Shift-ka socda: <strong className="text-[#E89B3C]">{shiftMeta.current}</strong> ({shiftMeta.window})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B31] px-4 py-2.5 text-xs font-extrabold text-[#F6F2E4] hover:bg-[#E89B3C] hover:text-[#072B24]"
          >
            <UserPlus className="h-4 w-4 text-[#E89B3C]" /> Shaqaale Cusub
          </button>
          <button
            type="button"
            onClick={handleFullShiftHandover}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E89B3C] px-4 py-2.5 text-xs font-extrabold text-[#072B24] hover:bg-[#D4882A]"
          >
            <ArrowRightLeft className="h-4 w-4" /> Wareeji Shift-ka
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#0B3B31] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#E89B3C]" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice('')} className="rounded px-2 py-0.5 text-[#E89B3C]">Xir</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/25 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <span>Jooga (On Duty)</span>
            <UserCheck className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{counts.onDuty}</p>
        </div>
        <div className="rounded-2xl border border-[#E89B3C]/35 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-[#E89B3C]">
            <span>Soo Galaya</span>
            <Clock className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{counts.incoming}</p>
        </div>
        <div className="rounded-2xl border border-rose-500/25 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-300">
            <span>Maqan</span>
            <UserMinus className="h-5 w-5" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{counts.absent}</p>
        </div>
        <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Wadarta</span>
            <Users className="h-5 w-5 text-[#E89B3C]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{counts.total}</p>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddStaff} className="space-y-4 rounded-2xl border border-[#E89B3C]/40 bg-white p-5 dark:bg-[#092822]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-[#E89B3C]/20">
            <h3 className="text-sm font-extrabold">Diiwaangeli Shaqaale Cusub</h3>
            <button type="button" onClick={() => setShowAddForm(false)}><X className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Magaca shaqaalaha..."
              className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-4"
            />
            <select
              value={selectedRoleKey}
              onChange={(e) => setSelectedRoleKey(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm font-semibold dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-4"
            >
              {HOTEL_ROLES.map((item) => (
                <option key={item.role} value={item.role}>{item.role} ({item.department})</option>
              ))}
            </select>
            <select
              value={newShift}
              onChange={(e) => setNewShift(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm font-semibold dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-2"
            >
              <option value="On Duty">Jooga</option>
              <option value="Incoming">Soo Galaya</option>
              <option value="Absent">Maqan</option>
            </select>
            <input
              type="text"
              value={shiftWindow}
              onChange={(e) => setShiftWindow(e.target.value)}
              className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17] md:col-span-2"
            />
            <div className="flex gap-2 md:col-span-6">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="rounded-xl border border-slate-200 bg-[#F3F5F2] px-2.5 py-2.5 text-xs font-bold dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
              >
                {countryCodes.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} {c.country}</option>
                ))}
              </select>
              <input
                type="tel"
                required
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder={activeCountryMeta?.placeholder || '612345678'}
                className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3.5 py-2.5 text-sm dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 md:col-span-6">
              <img src={newPhoto} alt="Preview" className="h-10 w-10 rounded-full object-cover ring-2 ring-[#E89B3C]" />
              {AVATAR_PRESETS.map((url, idx) => (
                <button key={url} type="button" onClick={() => setNewPhoto(url)} className="h-8 w-8 overflow-hidden rounded-full border">
                  <img src={url} alt={`Preset ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold">
                <Upload className="h-3.5 w-3.5 text-[#E89B3C]" /> Upload
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>
          {phoneLocation && (
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E89B3C]">
              <MapPin className="h-3 w-3" /> {phoneLocation.locationLabel} • {phoneLocation.lineType}
            </p>
          )}
          {(phoneError || formError) && <p className="text-xs font-semibold text-rose-600">{phoneError || formError}</p>}
          <div className="flex justify-end gap-2">
            <button type="submit" className="rounded-xl bg-[#E89B3C] px-5 py-2 text-xs font-extrabold text-[#072B24]">
              Kaydi & Xaqiiji
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#F3F5F2] p-1 dark:bg-[#051C17]">
            {[
              { key: 'All', label: `Dhammaan (${counts.total})` },
              { key: 'On Duty', label: `Jooga (${counts.onDuty})` },
              { key: 'Incoming', label: `Soo Galaya (${counts.incoming})` },
              { key: 'Absent', label: `Maqan (${counts.absent})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeTab === tab.key ? 'bg-[#0B3B31] text-[#E89B3C]' : 'text-slate-600 dark:text-[#F6F2E4]/75'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={shiftFilter} onChange={(e) => setShiftFilter(e.target.value)} className="rounded-xl border bg-[#F3F5F2] px-3 py-2 text-xs font-bold dark:bg-[#051C17]">
              <option value="All">All Shifts</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Night">Night</option>
            </select>
            <input
              type="text"
              value={handoverNote}
              onChange={(e) => setHandoverNote(e.target.value)}
              placeholder="Qoraalka wareejinta..."
              className="rounded-xl border bg-[#F3F5F2] px-3 py-2 text-xs dark:bg-[#051C17]"
            />
            <button type="button" onClick={handleResetDemo} className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold">
              <RotateCcw className="h-3.5 w-3.5 text-[#E89B3C]" /> Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredStaff.map((member) => (
            <div key={member.id} className="flex flex-col justify-between rounded-2xl border bg-[#F3F5F2]/60 p-4 dark:border-[#E89B3C]/20 dark:bg-[#051C17]">
              <button type="button" onClick={() => setSelectedProfile(member)} className="group flex items-center gap-3 text-left">
                <img src={member.photo || AVATAR_PRESETS[0]} alt={member.name} className="h-14 w-14 rounded-full object-cover ring-2 ring-[#E89B3C]/40" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-extrabold">{member.name}</span>
                    {member.verified ? <ShieldCheck className="h-4 w-4 text-emerald-600" /> : <ShieldAlert className="h-4 w-4 text-[#E89B3C]" />}
                  </div>
                  <p className="truncate text-xs text-slate-500">{member.role} • {member.department}</p>
                  <p className="text-[11px] text-slate-400">{member.phone}</p>
                </div>
                <Eye className="h-4 w-4 text-slate-400 group-hover:text-[#E89B3C]" />
              </button>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-3 dark:border-[#E89B3C]/15">
                {member.status !== 'On Duty' && (
                  <button type="button" onClick={() => handleStatusChange(member.id, 'On Duty')} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2 py-1.5 text-[11px] font-extrabold text-white">
                    <LogIn className="h-3 w-3" /> Jooga
                  </button>
                )}
                {member.status !== 'Incoming' && (
                  <button type="button" onClick={() => handleStatusChange(member.id, 'Incoming')} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#E89B3C]/20 px-2 py-1.5 text-[11px] font-extrabold text-[#0B3B31] dark:text-[#E89B3C]">
                    <Clock className="h-3 w-3" /> Soo Galaya
                  </button>
                )}
                {member.status !== 'Absent' && (
                  <button type="button" onClick={() => handleStatusChange(member.id, 'Absent')} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-[11px] font-extrabold text-rose-700 dark:text-rose-200">
                    <LogOut className="h-3 w-3" /> Maqan
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="rounded-2xl border border-[#0B3B31]/12 bg-white p-5 dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <h3 className="mb-3 text-base font-extrabold">Diiwaanka Wareejinta ({logs.length})</h3>
        <div className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
          {logs.map((entry) => (
            <div key={entry.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-xs">
              <span>
                <strong className="text-[#E89B3C]">[{entry.time}]</strong> <strong>{entry.staffName}</strong> — {entry.summary}
              </span>
              <span className="text-slate-400">{entry.shift}</span>
            </div>
          ))}
        </div>
      </section>

      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C17]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E89B3C]/35 bg-white shadow-2xl dark:bg-[#092822]">
            <div className="flex items-center justify-between bg-[#0B3B31] px-6 py-4 text-[#F6F2E4]">
              <h3 className="text-base font-extrabold">{selectedProfile.name}</h3>
              <button type="button" onClick={() => setSelectedProfile(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 p-6 text-xs">
              <div className="flex items-center gap-4">
                <img src={selectedProfile.photo || AVATAR_PRESETS[0]} alt={selectedProfile.name} className="h-20 w-20 rounded-2xl object-cover ring-2 ring-[#E89B3C]" />
                <div>
                  <p className="text-base font-extrabold">{selectedProfile.role}</p>
                  <p className="text-slate-500">{selectedProfile.department} • {selectedProfile.shift}</p>
                  <p className="mt-1 inline-flex items-center gap-1 font-bold"><Phone className="h-3.5 w-3.5 text-[#E89B3C]" /> {selectedProfile.phone}</p>
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2 border-t pt-4 dark:border-[#E89B3C]/20">
                <button type="button" onClick={() => handleRejectInvalidProfile(selectedProfile.id)} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 font-extrabold text-rose-700 dark:text-rose-200">
                  <Trash2 className="h-4 w-4" /> Xog Aan Jirin (Celinta Liiska)
                </button>
                <button type="button" onClick={() => handleVerifyProfile(selectedProfile.id)} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 font-extrabold text-white">
                  <ShieldCheck className="h-4 w-4" /> Xaqiiji Profile-ka
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}