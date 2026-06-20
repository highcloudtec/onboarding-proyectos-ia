/* ============================================================
   Shared UI kit — logo, icons, buttons, rail
   ============================================================ */

function Logo({ h = 32 }) {
  return (
    <img className="logo-img" src="assets/coris-latam-logo-dark.png" alt="Grupo Coris LATAM"
      style={{ height: h, width: "auto", display: "block" }} />
  );
}

/* ---- icon set (stroke line icons) ---- */
const Ic = {
  arrow: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  lock: (p) => <svg viewBox="0 0 24 24" {...p}><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>,
  shield: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  rocket: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" /><path d="M12 15l-3-3c1-5 4-8 9-9 .5 4-2 8-6 9z" /><circle cx="14.5" cy="9.5" r="1.4" /></svg>,
  gear: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>,
  chart: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M4 20V4M4 20h16" /><rect x="7" y="12" width="3" height="5" /><rect x="12" y="8" width="3" height="9" /><rect x="17" y="5" width="3" height="12" /></svg>,
  users: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5" /><path d="M16 5.5a3 3 0 0 1 0 5.5M18 20c0-2.5-1-4-2.5-4.6" /></svg>,
  user: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="8.5" r="3.4" /><path d="M5 20c0-3.6 3-6 7-6s7 2.4 7 6" /></svg>,
  handshake: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M3 12l3-3 4 3 2-2 2 2 4-3 3 3" /><path d="M12 12l2 2-2 2-2-2z" /><path d="M3 12v3l4 4M21 12v3l-4 4" /></svg>,
  target: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></svg>,
  brain: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5 3 3 0 0 0 2 4 3 3 0 0 0 5 1V5a3 3 0 0 0-3-1z" /><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5 3 3 0 0 1-2 4 3 3 0 0 1-5 1" /></svg>,
  doc: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></svg>,
  flow: (p) => <svg viewBox="0 0 24 24" {...p}><rect x="3" y="4" width="6" height="5" rx="1" /><rect x="15" y="15" width="6" height="5" rx="1" /><path d="M9 6h6a3 3 0 0 1 3 3v6" /></svg>,
  spark: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M12 3v6M12 15v6M3 12h6M15 12h6" /><path d="M12 9l1.5 1.5L12 12l-1.5-1.5z" /></svg>,
  bolt: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>,
  check: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M5 12l4 4L19 6" /></svg>,
  play: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M8 5l11 7-11 7z" /></svg>,
  heart: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /></svg>,
  compass: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></svg>,
  download: (p) => <svg viewBox="0 0 24 24" {...p}><path d="M12 3v12M7 11l5 5 5-5" /><path d="M5 20h14" /></svg>,
  globe: (p) => <svg viewBox="0 0 24 24" {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>,
  "chevron-down": (p) => <svg viewBox="0 0 24 24" {...p}><path d="M6 9l6 6 6-6" /></svg>,
  "chevron-up": (p) => <svg viewBox="0 0 24 24" {...p}><path d="M18 15l-6-6-6 6" /></svg>,
};
function Icon({ name, size = 22, stroke = 1.6, color = "currentColor", className = "" }) {
  const C = Ic[name] || Ic.spark;
  return C({ width: size, height: size, fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round", strokeLinejoin: "round", className });
}

function NeonButton({ children, variant = "primary", icon, onClick, disabled, type = "button", arrow }) {
  return (
    <button type={type} className={`btn btn-${variant}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={18} stroke={2} />}
      {children}
      {arrow && <span className="arr"><Icon name="arrow" size={18} stroke={2} /></span>}
    </button>
  );
}

function Rail({ pct }) {
  return (
    <div className="rail"><div className="bar"><i style={{ width: `${pct}%` }} /></div></div>
  );
}

/* A small animated orbit emblem used in headers */
function OrbitMark({ size = 64, color = "var(--lime)" }) {
  return (
    <div style={{ width: size, height: size, position: "relative", flex: "0 0 auto" }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeOpacity=".25" strokeWidth="1" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={color} strokeOpacity=".4" strokeWidth="1" strokeDasharray="3 6" />
        <g style={{ transformOrigin: "50px 50px", animation: "spin 9s linear infinite" }}>
          <circle cx="50" cy="4" r="2.6" fill={color} />
        </g>
        <g style={{ transformOrigin: "50px 50px", animation: "spin 6s linear infinite reverse" }}>
          <circle cx="50" cy="20" r="2" fill="var(--cyan)" />
        </g>
        <circle cx="50" cy="50" r="6" fill={color} style={{ filter: "drop-shadow(0 0 6px var(--lime))" }} />
      </svg>
    </div>
  );
}

const spinKeyframes = document.createElement("style");
spinKeyframes.textContent = "@keyframes spin{to{transform:rotate(360deg)}}";
document.head.appendChild(spinKeyframes);

/* Back button */
function BackButton({ onClick, style }) {
  return React.createElement('button', {
    onClick,
    className: 'back-btn-global',
    style: {
      position: 'fixed',
      top: '1.2rem',
      left: '1.2rem',
      zIndex: 100,
      display: 'inline-flex',
      alignItems: 'center',
      gap: '.5rem',
      padding: '.75rem 1.2rem',
      background: 'rgba(190,234,26,.15)',
      backdropFilter: 'blur(12px)',
      border: '2px solid var(--lime)',
      borderRadius: '99px',
      color: '#fff',
      fontSize: '.9rem',
      fontWeight: '600',
      fontFamily: 'var(--font-mono)',
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(190,234,26,.2)',
      transition: 'all .3s var(--ease)',
      ...style
    },
    onMouseEnter: (e) => {
      e.target.style.background = 'rgba(190,234,26,.25)';
      e.target.style.transform = 'translateY(-2px)';
      e.target.style.boxShadow = '0 6px 16px rgba(190,234,26,.3)';
    },
    onMouseLeave: (e) => {
      e.target.style.background = 'rgba(190,234,26,.15)';
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = '0 4px 12px rgba(190,234,26,.2)';
    }
  }, [
    React.createElement(Icon, { name: 'arrow-left', size: 16, color: '#BEEA1A' }),
    'Atrás'
  ]);
}

Object.assign(window, { Logo, Icon, Ic, NeonButton, Rail, OrbitMark, BackButton });
