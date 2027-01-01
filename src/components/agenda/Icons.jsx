// Small stroke icons used across the agenda (24x24, currentColor).
const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const make = (paths) => {
  const Icon = ({ size = 20, className = '', ...rest }) => (
    <svg {...base} width={size} height={size} className={className} {...rest}>
      {paths}
    </svg>
  );
  return Icon;
};

export const ChevronLeft = make(<path d="M15 18l-6-6 6-6" />);
export const ChevronRight = make(<path d="M9 18l6-6-6-6" />);
export const ChevronDown = make(<path d="M6 9l6 6 6-6" />);
export const Clock = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const CalendarIcon = make(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>);
export const CalendarPlus = make(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></>);
export const Pin = make(<><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>);
export const Download = make(<><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 16v4h16v-4"/></>);
export const Share = make(<><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" /><path d="M16 6l-4-4-4 4" /><path d="M12 2v13" /></>);
export const Video = make(<><rect x="2" y="6" width="14" height="12" rx="2" /><path d="M16 10l6-4v12l-6-4" /></>);
export const Heart = make(<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />);
export const ClipboardCheck = make(<><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4h6v3H9zM9 14l2 2 4-4" /></>);
export const ExternalLink = make(<path d="M7 17L17 7M9 7h8v8" />);
export const Headphones = make(<><path d="M3 14v-2a9 9 0 0 1 18 0v2" /><rect x="3" y="13" width="5" height="8" rx="2" /><rect x="16" y="13" width="5" height="8" rx="2" /></>);
export const TextLines = make(<path d="M4 6h16M4 12h16M4 18h10" />);

export const Play = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M8 5v14l11-7z" />
  </svg>
);
