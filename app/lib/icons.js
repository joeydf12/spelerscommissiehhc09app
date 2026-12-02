// Eén set lijn-iconen (24×24, stroke = currentColor) voor de hele app.
const P = {
  home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10v10h13V10" /><path d="M10 20v-5h4v5" /></>,
  homeFilled: <path d="M12 3.2 2.6 11a1 1 0 0 0 1.3 1.5l.6-.5V20a1 1 0 0 0 1 1H10v-6h4v6h4.5a1 1 0 0 0 1-1v-8l.6.5A1 1 0 0 0 21.4 11Z" fill="currentColor" stroke="none" />,
  acties: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  activiteiten: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17.5h2" /></>,
  agenda: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M7.5 13.5h9M7.5 17h6" /></>,
  wist: <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  camera: <><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="13" r="3.3" /></>,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.6" /><path d="M12 17h.01" /></>,
  swap: <><path d="M4 8h14l-3.5-3.5" /><path d="M20 16H6l3.5 3.5" /></>,
  power: <><path d="M12 3.5v8" /><path d="M7 6.6a7.5 7.5 0 1 0 10 0" /></>,
  trash: <><path d="M4.5 7h15M10 11v6M14 11v6" /><path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7" /><path d="M9.5 7V4.5h5V7" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  chevron: <path d="m9.5 6 6 6-6 6" />,
  arrow: <><path d="M5 12h14" /><path d="m13.5 6.5 5.5 5.5-5.5 5.5" /></>,
  megaphone: <><path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1Z" /><path d="M8 15v3.5a1.5 1.5 0 0 0 3 0V16" /><path d="M18 9.5a3.5 3.5 0 0 1 0 5" /></>,
  calendarPlus: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M12 12.5v5M9.5 15h5" /></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z" fill="currentColor" />,
  bulb: <><path d="M9 18h6M10 21h4" /><path d="M12 6a5 5 0 0 0-3 9c.5.4.8 1 .8 1.6h4.4c0-.6.3-1.2.8-1.6a5 5 0 0 0-3-9Z" /><path d="M12 2v1.5M4.5 5l1 1M19.5 5l-1 1M2.5 11.5H4M20 11.5h1.5" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  backspace: <><path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7Z" /><path d="m12 9.5 5 5M17 9.5l-5 5" /></>,
  checkCircle: <><circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none" /><path d="m7.5 12.3 3 3 6-6.3" stroke="#fff" /></>,
  dot: <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />,
  bell: <><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15Z" /><path d="M10 20.5a2 2 0 0 0 4 0" /></>,
  filter: <><path d="M4 5h16l-6 7.5V19l-4 1.5v-8Z" /></>,
  meer: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  back: <path d="m14.5 6-6 6 6 6" />,
  share: <><path d="M12 3.5v11" /><path d="m8 7.5 4-4 4 4" /><path d="M5 12.5v6A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-6" /></>,
  pin: <><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.4" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  user: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>,
  users: <><circle cx="9" cy="9" r="3.3" /><path d="M2.8 19.5a6.2 6.2 0 0 1 12.4 0" /><path d="M15.5 6.2a3.2 3.2 0 0 1 0 6.1M17.5 14.2a6 6 0 0 1 3.7 5.3" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></>,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8h.01" /></>,
  archive: <><rect x="3.5" y="4.5" width="17" height="4.5" rx="1.2" /><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9" /><path d="M10 13h4" /></>,
  gavel: <><path d="m13.5 4.5 6 6M11 7l6 6M9.5 11.5l3 3" /><path d="m14 9-9.5 9.5a1.4 1.4 0 0 0 2 2L16 11" /><path d="M13 20.5h8" /></>,
  login: <><path d="M14 4.5h4A1.5 1.5 0 0 1 19.5 6v12a1.5 1.5 0 0 1-1.5 1.5h-4" /><path d="M10 8l4 4-4 4M14 12H4" /></>,
  beer: <><path d="M6 8h10v10.5A1.5 1.5 0 0 1 14.5 20h-7A1.5 1.5 0 0 1 6 18.5Z" /><path d="M16 10.5h1.5a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H16" /><path d="M6 8a2.5 2.5 0 0 1 2.5-3.5A3 3 0 0 1 14 5a2 2 0 0 1 2 3" /><path d="M9.5 11.5v5M12.5 11.5v5" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></>,
  quiz: <><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.8c0 1.6-2.2 1.9-2.2 3.3" /><path d="M12 16.5h.01" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11" /><path d="M12 9c-1.5-3-5-4-5-1.5S12 9 12 9Zm0 0c1.5-3 5-4 5-1.5S12 9 12 9Z" /></>,
  flame: <path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4-3-5.5-4-9.5-2 1.5-2.5 3.5-2.5 5-1-1-1.5-2-1.5-3.5-2.5 2-5 4.7-5 8A6.5 6.5 0 0 0 12 21Z" />,
  ball: <><circle cx="12" cy="12" r="8.5" /><path d="m12 7.5 3.5 2.5-1.3 4.2H9.8L8.5 10Z" /><path d="M12 3.5v4M15.5 10l4-1.5M14.2 14.2l2.5 3.5M9.8 14.2l-2.5 3.5M8.5 10 4.5 8.5" /></>,
};

export function Icon({ name, size, className = '' }) {
  return (
    <svg
      className={`ic ${className}`}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {P[name]}
    </svg>
  );
}

// Illustratie voor de welkomstkaart: drie gezichten met stralen (in de clubkleuren).
export function WelcomeArt() {
  return (
    <svg viewBox="0 0 160 96" width="150" height="90" aria-hidden="true" focusable="false">
      <g stroke="var(--cta)" strokeWidth="5" strokeLinecap="round">
        <path d="M80 6v12M52 14l6 9M108 14l-6 9M30 30l9 5M130 30l-9 5" />
      </g>
      <g fill="var(--brand)">
        <circle cx="80" cy="44" r="12" />
        <path d="M58 88c0-15 10-26 22-26s22 11 22 26z" />
        <circle cx="46" cy="52" r="9" opacity=".85" />
        <path d="M29 90c0-12 8-20 17-20s17 8 17 20z" opacity=".85" />
        <circle cx="114" cy="52" r="9" opacity=".85" />
        <path d="M97 90c0-12 8-20 17-20s17 8 17 20z" opacity=".85" />
      </g>
      <g fill="var(--cta)">
        <circle cx="24" cy="62" r="7" />
        <path d="M11 90c0-9 6-15 13-15s13 6 13 15z" />
        <circle cx="136" cy="62" r="7" />
        <path d="M123 90c0-9 6-15 13-15s13 6 13 15z" />
      </g>
    </svg>
  );
}
