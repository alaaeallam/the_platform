// Line icons from the Berwaz redesign boards (24px grid, 1.8 stroke).
const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const mk = (paths) =>
  function Icon({ size = 22, ...rest }) {
    return (
      <svg {...base} width={size} height={size} {...rest}>
        {paths}
      </svg>
    );
  };

export const SearchIcon = mk(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </>,
);
export const HeartIcon = mk(
  <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
);
export const UserIcon = mk(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </>,
);
export const BagIcon = mk(
  <>
    <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </>,
);
export const ArrowIcon = mk(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowBackIcon = mk(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const MenuIcon = mk(<path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = mk(<path d="M6 6l12 12M18 6 6 18" />);
export const BrushIcon = mk(<path d="M4 20 15 9m-3-3 6 6M14 4l6 6-3 3-6-6 3-3Z" />);
export const GiftIcon = mk(
  <>
    <rect x="3" y="7" width="18" height="13" />
    <path d="M3 11h18M12 7v13M8 7c-2-3 2-5 4 0 2-5 6-3 4 0" />
  </>,
);
export const ShieldIcon = mk(
  <>
    <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </>,
);
export const FacebookIcon = mk(
  <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z" />,
);
export const InstagramIcon = mk(
  <>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </>,
);
export const WhatsappIcon = mk(
  <>
    <path d="M4 20l1.3-4A8 8 0 1 1 8.4 19L4 20Z" />
    <path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1-1.2 2 .8c-.2 1.3-1.2 2-2.5 1.8-3-.5-5.6-3.1-6-6-.2-1.3.5-2.3 1.8-2.5l.8 2L9 9.5Z" />
  </>,
);
export const PlusIcon = mk(<path d="M12 5v14M5 12h14" />);
export const MinusIcon = mk(<path d="M5 12h14" />);

// X (formerly Twitter) logo — filled, not stroked
export function XIcon({ size = 22, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.74H5.58l11.09 14.43Z" />
    </svg>
  );
}

export const ShareIcon = mk(
  <>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
  </>,
);
export const LinkIcon = mk(
  <>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </>,
);
