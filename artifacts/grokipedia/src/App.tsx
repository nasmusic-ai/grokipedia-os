import { useState } from "react";
import Starfield from "./components/Starfield";
import TopBar from "./components/TopBar";
import MenuDrawer from "./components/MenuDrawer";
import SearchBar from "./components/SearchBar";
import ResultsModal from "./components/ResultsModal";
import SmileChat from "./components/SmileChat";
import { useTheme } from "./hooks/useTheme";

interface SearchResult {
  title: string;
  meta: string;
  summary: string;
  article: string;
  imageQueries: string[];
  videoTitles: string[];
  relatedTopics: { title: string; snippet: string }[];
}

export default function App() {
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);

  const handleSearch = async (q: string) => {
    setQuery(q);
    setModalOpen(true);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/grokipedia/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({
        title: q,
        meta: "Grokipedia · AI-generated",
        summary: "Unable to load content. Please check your connection and try again.",
        article: "",
        imageQueries: [q, q + " photo", q + " landscape", "nature", "science"],
        videoTitles: [q + " explained", q + " overview", q + " documentary"],
        relatedTopics: [],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--txt)" }}>
      <Starfield />

      <TopBar
        onMenuToggle={() => setMenuOpen((o) => !o)}
        menuOpen={menuOpen}
        theme={theme}
        onThemeToggle={toggle}
      />

      <MenuDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Main content */}
      <main style={{
        position: "relative", zIndex: 10,
        minHeight: "100vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "80px 20px 40px", gap: 26,
      }}>
        {/* Logo */}
        <div style={{ animation: "logoIn 1.2s cubic-bezier(.4,0,.2,1) both" }}>
          <div style={{
            fontFamily: "'Raleway', sans-serif",
            fontWeight: 100,
            fontSize: "clamp(2.2rem,8vw,4.5rem)",
            letterSpacing: ".35em",
            color: "var(--tbtit)",
            textTransform: "uppercase",
            textShadow: "0 0 40px rgba(167,139,250,.4), 0 0 80px rgba(56,189,248,.2)",
          }}>
            Grokipedia
          </div>
        </div>

        {/* Tagline */}
        <div style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontWeight: 200,
          fontSize: "clamp(.8rem,1.9vw,.98rem)",
          letterSpacing: ".28em",
          color: "var(--txt2)",
          textTransform: "uppercase",
          animation: "fu .9s .4s both",
          transition: "color .35s",
        }}>
          The AI-Powered Living Encyclopedia
        </div>

        <SearchBar onSearch={handleSearch} />
      </main>

      <ResultsModal
        open={modalOpen}
        loading={loading}
        query={query}
        result={result}
        onClose={() => setModalOpen(false)}
        onSearch={handleSearch}
      />

      <SmileChat />
    </div>
  );
}
