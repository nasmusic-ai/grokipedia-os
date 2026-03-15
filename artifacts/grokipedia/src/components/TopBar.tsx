interface TopBarProps {
  onMenuToggle: () => void;
  menuOpen: boolean;
  theme: "dark" | "light";
  onThemeToggle: () => void;
}

export default function TopBar({ onMenuToggle, menuOpen, theme, onThemeToggle }: TopBarProps) {
  return (
    <header style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
      height: 54,
      background: "var(--tb-bg)",
      backdropFilter: "blur(20px) saturate(160%)",
      borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 16px",
      transition: "background .35s, border-color .35s",
    }}>
      <div style={{ width: 34 }} />
      <div style={{
        fontFamily: "'Raleway', sans-serif",
        fontWeight: 100,
        fontSize: "1.18rem",
        letterSpacing: ".4em",
        color: "var(--tbtit)",
        textTransform: "uppercase",
      }}>
        Grokipedia
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
        {/* Theme toggle */}
        <button
          onClick={onThemeToggle}
          title="Toggle theme"
          style={{
            width: 36, height: 36,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", borderRadius: 8,
            border: "none", background: "transparent",
            position: "relative",
          }}
        >
          {theme === "dark" ? (
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="var(--thic)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          ) : (
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="var(--thic)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4"/>
              <line x1="12" y1="2" x2="12" y2="5"/>
              <line x1="12" y1="19" x2="12" y2="22"/>
              <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/>
              <line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/>
              <line x1="2" y1="12" x2="5" y2="12"/>
              <line x1="19" y1="12" x2="22" y2="12"/>
              <line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/>
              <line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/>
            </svg>
          )}
        </button>

        {/* Hamburger */}
        <button
          onClick={onMenuToggle}
          title="Menu"
          style={{
            cursor: "pointer",
            display: "flex", flexDirection: "column", gap: 5,
            padding: "7px 6px", borderRadius: 8,
            border: "none", background: "transparent",
            flexShrink: 0,
          }}
        >
          {[0, 1, 2].map((i) => (
            <span key={i} style={{
              display: "block", width: 20, height: 1.5,
              background: "var(--thic)", borderRadius: 2,
              transition: "transform .3s, opacity .3s",
              transform: menuOpen
                ? i === 0 ? "translateY(6.5px) rotate(45deg)"
                  : i === 2 ? "translateY(-6.5px) rotate(-45deg)" : "none"
                : "none",
              opacity: menuOpen && i === 1 ? 0 : 1,
            }} />
          ))}
        </button>
      </div>
    </header>
  );
}
