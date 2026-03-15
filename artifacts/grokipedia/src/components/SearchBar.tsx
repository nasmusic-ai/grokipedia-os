import { useState, KeyboardEvent } from "react";

const CHIPS = ["Science", "History", "Space", "Technology", "Philosophy", "Art", "Mathematics", "Biology"];

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [value, setValue] = useState("");

  const handleSearch = () => {
    if (value.trim()) onSearch(value.trim());
  };

  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div style={{ width: "clamp(300px,70vw,650px)", animation: "fu .9s .6s both" }}>
      {/* Search box */}
      <div style={{
        display: "flex", alignItems: "center",
        background: "var(--sb-bg)",
        border: "1px solid var(--border)",
        backdropFilter: "blur(12px)",
        borderRadius: 38,
        padding: "0 5px 0 19px",
        transition: "border-color .3s, box-shadow .3s, background .35s",
      }}>
        <input
          type="text"
          placeholder="Search anything..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKey}
          style={{
            flex: 1, background: "transparent", border: "none", outline: "none",
            color: "var(--txt)", fontFamily: "'Jost', sans-serif", fontWeight: 200,
            fontSize: ".94rem", padding: "14px 0", caretColor: "#a78bfa",
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            width: 42, height: 42,
            background: "rgba(167,139,250,.15)",
            border: "1px solid rgba(167,139,250,.25)",
            borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", flexShrink: 0, margin: 3,
            transition: "background .2s, transform .2s",
          }}
        >
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,.9)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7"/>
            <line x1="16.5" y1="16.5" x2="22" y2="22"/>
          </svg>
        </button>
      </div>

      {/* Chips */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 7,
        marginTop: 14, justifyContent: "center",
        animation: "fu .9s .8s both",
      }}>
        {CHIPS.map((chip) => (
          <button
            key={chip}
            onClick={() => onSearch(chip)}
            style={{
              background: "var(--chip)",
              border: "1px solid var(--border)",
              borderRadius: 18,
              padding: "5px 13px",
              fontSize: ".72rem", fontWeight: 300, letterSpacing: ".06em",
              color: "var(--chipt)", cursor: "pointer",
              transition: "color .2s, border-color .2s, background .2s",
              fontFamily: "'Jost', sans-serif", whiteSpace: "nowrap",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "var(--txt)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(167,139,250,.4)";
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(167,139,250,.06)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "var(--chipt)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border)";
              (e.currentTarget as HTMLButtonElement).style.background = "var(--chip)";
            }}
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
