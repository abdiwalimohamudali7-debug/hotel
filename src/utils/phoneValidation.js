export const SOMALIA_LOCATION_LABEL =
  'Muqdisho / Somalia (Hormuud, Somtel, Somnet, Golis)';

export const SOMALIA_CARRIERS = [
  { prefix: '61', carrier: 'Hormuud', location: SOMALIA_LOCATION_LABEL },
  { prefix: '62', carrier: 'Somtel', location: SOMALIA_LOCATION_LABEL },
  { prefix: '68', carrier: 'Somnet', location: SOMALIA_LOCATION_LABEL },
  { prefix: '907', carrier: 'Golis', location: SOMALIA_LOCATION_LABEL },
];

export const COUNTRY_CODES = [
  {
    code: '+252',
    country: 'Somalia',
    locationLabel: SOMALIA_LOCATION_LABEL,
    lineType: 'Mobile / Digital',
    minDigits: 7,
    maxDigits: 9,
    placeholder: '612345678',
  },
  {
    code: '+254',
    country: 'Kenya',
    locationLabel: 'Nairobi / Kenya',
    lineType: 'Mobile / Digital',
    minDigits: 9,
    maxDigits: 9,
    placeholder: '712345678',
  },
  {
    code: '+251',
    country: 'Ethiopia',
    locationLabel: 'Addis Ababa / Ethiopia',
    lineType: 'Mobile / Digital',
    minDigits: 9,
    maxDigits: 9,
    placeholder: '911234567',
  },
  {
    code: '+971',
    country: 'UAE',
    locationLabel: 'Dubai & Abu Dhabi / UAE',
    lineType: 'Digital / VoIP',
    minDigits: 8,
    maxDigits: 9,
    placeholder: '501234567',
  },
  {
    code: '+44',
    country: 'UK',
    locationLabel: 'London / United Kingdom',
    lineType: 'Digital / VoIP',
    minDigits: 9,
    maxDigits: 10,
    placeholder: '7700900123',
  },
  {
    code: '+1',
    country: 'USA / Canada',
    locationLabel: 'North America (USA & Canada)',
    lineType: 'Digital / VoIP',
    minDigits: 10,
    maxDigits: 10,
    placeholder: '2025550199',
  },
  {
    code: '+49',
    country: 'Germany',
    locationLabel: 'Berlin / Germany',
    lineType: 'Digital / VoIP',
    minDigits: 7,
    maxDigits: 12,
    placeholder: '15123456789',
  },
  {
    code: '+90',
    country: 'Turkey',
    locationLabel: 'Istanbul & Ankara / Turkey',
    lineType: 'Digital / VoIP',
    minDigits: 10,
    maxDigits: 10,
    placeholder: '5321234567',
  },
  {
    code: '+253',
    country: 'Djibouti',
    locationLabel: 'Djibouti City / Djibouti',
    lineType: 'Mobile / Digital',
    minDigits: 8,
    maxDigits: 8,
    placeholder: '77123456',
  },
];

export function detectSomaliaCarrier(localDigits) {
  const digits = String(localDigits || '').replace(/\D/g, '');
  const sorted = [...SOMALIA_CARRIERS].sort((a, b) => b.prefix.length - a.prefix.length);
  return sorted.find((c) => digits.startsWith(c.prefix)) || null;
}

export function detectPhoneLocation(countryCode, rawPhone) {
  const input = String(rawPhone || '').trim();
  const normalized = input.startsWith('00') ? `+${input.slice(2)}` : input;

  const sortedByLength = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);
  const matchedPrefix = sortedByLength.find((c) => normalized.startsWith(c.code));
  const meta =
    matchedPrefix ||
    COUNTRY_CODES.find((c) => c.code === countryCode) ||
    COUNTRY_CODES[0];

  const digitsOnly = normalized.replace(/\D/g, '');
  const codeDigits = meta.code.replace(/\D/g, '');
  const localDigits =
    matchedPrefix && digitsOnly.startsWith(codeDigits)
      ? digitsOnly.slice(codeDigits.length)
      : digitsOnly;

  if (meta.code === '+252') {
    const carrierMatch = detectSomaliaCarrier(localDigits);
    return {
      meta,
      code: meta.code,
      country: meta.country,
      carrier: carrierMatch ? carrierMatch.carrier : null,
      locationLabel: SOMALIA_LOCATION_LABEL,
      lineType: 'Somalia Mobile / Digital',
      localDigits,
      isGlobalFallback: false,
    };
  }

  return {
    meta,
    code: meta.code,
    country: meta.country,
    carrier: null,
    locationLabel: meta.locationLabel,
    lineType:
      matchedPrefix && matchedPrefix.code !== '+252'
        ? 'International Digital Line'
        : meta.lineType,
    localDigits,
    isGlobalFallback: !matchedPrefix && !COUNTRY_CODES.some((c) => c.code === countryCode),
  };
}

export function validateCountryPhone(countryCode, rawPhone) {
  const trimmed = String(rawPhone || '').trim();
  const detected = detectPhoneLocation(countryCode, trimmed);
  const { meta, localDigits } = detected;

  if (!trimmed) {
    return {
      valid: false,
      error: `Fadlan geli number-ka (${meta.code} — ${meta.locationLabel}).`,
      location: detected,
    };
  }

  if (/[a-zA-Z]/.test(trimmed)) {
    return {
      valid: false,
      error: 'Number-ka ma yeelan karo xarfo (letters).',
      location: detected,
    };
  }

  if (meta.code === '+252') {
    const carrierMatch = detectSomaliaCarrier(localDigits);
    if (!carrierMatch) {
      return {
        valid: false,
        error:
          'Number-ka Somalia (+252) waa inuu ka billowdaa 61 (Hormuud), 62 (Somtel), 68 (Somnet), ama 907 (Golis).',
        location: detected,
      };
    }

    if (localDigits.length < 7 || localDigits.length > 9) {
      return {
        valid: false,
        error: `Number-ka ${carrierMatch.carrier} (${carrierMatch.prefix}) waa inuu ka koobnaadaa 7–9 god.`,
        location: detected,
      };
    }
  }

  const hasCustomIntlCode = /^\+?\d{1,4}[\s-]?\d{6,14}$/.test(trimmed.replace(/[()]/g, ''));
  const inRange = localDigits.length >= meta.minDigits && localDigits.length <= meta.maxDigits;

  if (meta.code !== '+252' && !inRange && !hasCustomIntlCode) {
    return {
      valid: false,
      error: `Number-ka ${meta.country} (${meta.code}) waa inuu ka koobnaadaa ${meta.minDigits}–${meta.maxDigits} god.`,
      location: detected,
    };
  }

  const formatted = `${meta.code} ${localDigits}`;
  return {
    valid: true,
    formatted,
    error: '',
    location: {
      ...detected,
      summary: `${formatted} • ${detected.locationLabel}`,
    },
  };
}