import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';

function XamarFooterLogo() {
  return (
    <div className="group flex items-center gap-3 select-none">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F6F2E4]/40 bg-[#072B24] shadow-md transition group-hover:scale-105 group-hover:border-[#E89B3C]">
        <svg
          viewBox="0 0 64 64"
          className="h-8 w-8 transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
          fill="none"
        >
          <path
            d="M11 55V30C11 18.5 21 11 32 7C43 11 53 18.5 53 30V55"
            stroke="#F6F2E4"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M22 55V32h20v23"
            fill="#F6F2E4"
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          />
          <rect x="29" y="25" width="6" height="8" fill="#F6F2E4" />
          <rect x="25" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="30.5" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="36" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="25" y="43" width="3" height="4" fill="#0B3B31" />
          <rect x="36" y="43" width="3" height="4" fill="#0B3B31" />
          <path
            d="M19 46h26l-2.5-4.5h-21L19 46Z"
            fill="#E89B3C"
            className="transition-transform duration-300 group-hover:scale-x-105"
          />
        </svg>
      </div>

      <div className="leading-tight">
        <span className="block text-base font-extrabold tracking-[0.16em] text-[#F6F2E4]">
          XAMAR
        </span>
        <span className="block text-[10px] font-bold tracking-[0.3em] text-[#E89B3C]">
          HOTEL
        </span>
      </div>
    </div>
  );
}

const SOCIAL_ICONS = [
  {
    name: 'Facebook',
    path: 'M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z',
  },
  {
    name: 'Instagram',
    path: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25ZM12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z',
  },
  {
    name: 'X / Twitter',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    name: 'WhatsApp',
    path: 'M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.82 14.07c-.24.68-1.4 1.3-1.93 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.19-4.94-4.38-.15-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.58-.36.78-.36.2 0 .39.01.56.01.18 0 .42-.07.66.5.24.57.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.16 1.37 2.46 1.52.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.34.08.13.08.73-.16 1.41Z',
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="shrink-0 border-t border-[#E89B3C]/25 bg-[#0B3B31] text-[#F6F2E4]">
      <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <XamarFooterLogo />

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#F6F2E4]/90 sm:gap-6">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#E89B3C]" />
              <span>Dharkenley, Mogadishu</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Phone className="h-4 w-4 text-[#E89B3C]" />
              <span>+252 61 000 0000</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#E89B3C]" />
              <span>support@xamarhotel.com</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {SOCIAL_ICONS.map((item) => (
              <div
                key={item.name}
                aria-label={item.name}
                title={item.name}
                className="flex h-9 w-9 cursor-default select-none items-center justify-center rounded-xl border border-[#F6F2E4]/20 bg-[#072B24] text-[#F6F2E4]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d={item.path} />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 border-t border-[#F6F2E4]/10 pt-3 text-center text-[11px] text-[#F6F2E4]/65 sm:text-left">
          © {year} XamarHotel. All rights reserved.
        </div>
      </div>
    </footer>
  );
}