interface MenuItem {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

interface MenuDrawerProps {
  open: boolean;
  onClose: () => void;
}

function NavIcon({ d, viewBox = "0 0 24 24" }: { d?: string; viewBox?: string; children?: React.ReactNode }) {
  return null;
}

export default function MenuDrawer({ open, onClose }: MenuDrawerProps) {
  const sectionNav = [
    { label: "Home", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9.5z"/><polyline points="9 21 9 12 15 12 15 21"/></svg> },
    { label: "Explore", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="22" y2="22"/></svg> },
    { label: "Categories", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
    { label: "Featured", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
  ];
  const sectionLib = [
    { label: "Bookmarks", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> },
    { label: "History", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
    { label: "Languages", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> },
  ];
  const sectionSys = [
    { label: "Settings", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
    { label: "About", icon: <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="var(--mic)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r=".5" fill="currentColor"/></svg> },
  ];

  const miStyle = (hovered: boolean) => ({
    display: "flex", alignItems: "center", gap: 12,
    padding: "9px 20px", cursor: "pointer",
    borderLeft: hovered ? "1.5px solid rgba(167,139,250,.5)" : "1.5px solid transparent",
    color: hovered ? "var(--mth)" : "var(--mt)",
    fontWeight: 200, fontSize: ".85rem", letterSpacing: ".07em",
    background: hovered ? "var(--mhov)" : "transparent",
    transition: "color .2s, background .2s, border-color .2s",
  });

  const renderItems = (items: typeof sectionNav) =>
    items.map(({ label, icon }) => (
      <div
        key={label}
        style={miStyle(false)}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--mth)";
          (e.currentTarget as HTMLElement).style.background = "var(--mhov)";
          (e.currentTarget as HTMLElement).style.borderLeftColor = "rgba(167,139,250,.5)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.color = "var(--mt)";
          (e.currentTarget as HTMLElement).style.background = "transparent";
          (e.currentTarget as HTMLElement).style.borderLeftColor = "transparent";
        }}
        onClick={onClose}
      >
        {icon}
        {label}
      </div>
    ));

  return (
    <>
      {open && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 298 }}
          onClick={onClose}
        />
      )}
      <nav style={{
        position: "fixed", top: 54, right: 0, zIndex: 299,
        width: 236,
        background: "var(--drw)",
        backdropFilter: "blur(28px) saturate(160%)",
        borderLeft: "1px solid var(--drw-b)",
        borderBottom: "1px solid var(--drw-b)",
        borderRadius: "0 0 0 18px",
        padding: "14px 0 12px",
        transform: open ? "translateX(0)" : "translateX(112%)",
        transition: "transform .35s cubic-bezier(.4,0,.2,1), background .35s",
      }}>
        <div style={{ fontSize: ".6rem", letterSpacing: ".22em", color: "var(--mic)", textTransform: "uppercase", padding: "0 20px 6px", fontWeight: 300 }}>Navigate</div>
        {renderItems(sectionNav)}
        <div style={{ height: 1, background: "var(--div)", margin: "6px 16px" }} />
        <div style={{ fontSize: ".6rem", letterSpacing: ".22em", color: "var(--mic)", textTransform: "uppercase", padding: "0 20px 6px", fontWeight: 300 }}>Library</div>
        {renderItems(sectionLib)}
        <div style={{ height: 1, background: "var(--div)", margin: "6px 16px" }} />
        <div style={{ fontSize: ".6rem", letterSpacing: ".22em", color: "var(--mic)", textTransform: "uppercase", padding: "0 20px 6px", fontWeight: 300 }}>System</div>
        {renderItems(sectionSys)}
      </nav>
    </>
  );
}
