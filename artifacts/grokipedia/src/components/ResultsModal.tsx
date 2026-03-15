import { useState, useEffect, useRef } from "react";

interface RelatedTopic {
  title: string;
  snippet: string;
}

interface SearchResult {
  title: string;
  meta: string;
  summary: string;
  article: string;
  imageQueries: string[];
  videoTitles: string[];
  relatedTopics: RelatedTopic[];
}

interface ResultsModalProps {
  open: boolean;
  loading: boolean;
  query: string;
  result: SearchResult | null;
  onClose: () => void;
  onSearch: (query: string) => void;
}

type TabId = "all" | "article" | "images" | "videos" | "saved";

function escH(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function toPara(txt: string) {
  return (txt || "")
    .split("\n\n")
    .filter((p) => p.trim())
    .map((p) => `<p style="margin-bottom:8px">${escH(p)}</p>`)
    .join("");
}

export default function ResultsModal({ open, loading, query, result, onClose, onSearch }: ResultsModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const [mQuery, setMQuery] = useState(query);
  const [lbImg, setLbImg] = useState<string | null>(null);
  const [saved, setSaved] = useState<{ title: string; text: string; date: string }[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => { setMQuery(query); }, [query]);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("grok-saved") || "[]");
      setSaved(s);
    } catch { setSaved([]); }
  }, [open]);

  const handleSearch = () => {
    if (mQuery.trim()) onSearch(mQuery.trim());
  };

  const handleReadAloud = (text: string) => {
    if (!window.speechSynthesis) return;
    if (speaking) {
      speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utt = new SpeechSynthesisUtterance(text);
    utt.onend = () => setSpeaking(false);
    speechSynthesis.speak(utt);
    setSpeaking(true);
  };

  const handleSave = () => {
    if (!result) return;
    const entry = { title: result.title, text: result.article || result.summary, date: new Date().toLocaleDateString() };
    const existing: typeof saved = JSON.parse(localStorage.getItem("grok-saved") || "[]");
    if (!existing.find((e) => e.title === result.title)) {
      existing.push(entry);
      localStorage.setItem("grok-saved", JSON.stringify(existing));
      setSaved(existing);
    }
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.article || result.summary);
  };

  const handleDeleteSaved = (title: string) => {
    const updated = saved.filter((s) => s.title !== title);
    localStorage.setItem("grok-saved", JSON.stringify(updated));
    setSaved(updated);
  };

  const TABS: { id: TabId; label: string }[] = [
    { id: "all", label: "All" },
    { id: "article", label: "Article" },
    { id: "images", label: "Images" },
    { id: "videos", label: "Videos" },
    { id: "saved", label: "Saved" },
  ];

  const seeds = [42, 17, 83, 56, 29, 71];

  return (
    <>
      {/* Lightbox */}
      {lbImg && (
        <div
          onClick={() => setLbImg(null)}
          style={{
            position: "fixed", inset: 0, zIndex: 600,
            background: "rgba(0,0,0,.94)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "zoom-out", animation: "lbf .2s",
          }}
        >
          <button
            onClick={() => setLbImg(null)}
            style={{
              position: "absolute", top: 14, right: 16,
              width: 34, height: 34, borderRadius: "50%",
              background: "rgba(255,255,255,.08)",
              border: "1px solid rgba(255,255,255,.13)",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "rgba(255,255,255,.62)", fontSize: "1rem",
            }}
          >✕</button>
          <img src={lbImg} alt="" style={{ maxWidth: "93vw", maxHeight: "89vh", borderRadius: 7, objectFit: "contain" }} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      <div style={{
        position: "fixed", inset: 0, zIndex: 500,
        background: "#05050b",
        transform: open ? "translateY(0)" : "translateY(105%)",
        transition: "transform .42s cubic-bezier(.4,0,.2,1)",
        display: "flex", flexDirection: "column", overflow: "hidden",
        fontFamily: "'Jost', sans-serif",
      }}>
        {/* Fixed bar */}
        <div style={{
          flexShrink: 0,
          background: "rgba(12,12,20,.90)",
          backdropFilter: "blur(28px) saturate(180%)",
          borderBottom: "1px solid rgba(255,255,255,.07)",
          padding: "9px 13px 7px",
          display: "flex", flexDirection: "column", gap: 6,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <button
              onClick={onClose}
              style={{
                width: 33, height: 33, borderRadius: "50%",
                background: "rgba(255,255,255,.06)",
                border: "1px solid rgba(255,255,255,.1)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", flexShrink: 0,
              }}
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
            <div style={{
              flex: 1, display: "flex", alignItems: "center",
              background: "rgba(255,255,255,.08)",
              border: "1px solid rgba(255,255,255,.12)",
              borderRadius: 22, padding: "0 4px 0 13px",
            }}>
              <input
                value={mQuery}
                onChange={(e) => setMQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none",
                  color: "rgba(255,255,255,.88)", fontFamily: "'Jost', sans-serif",
                  fontWeight: 200, fontSize: ".9rem", padding: "8px 0",
                  caretColor: "#a78bfa",
                }}
              />
              <button
                onClick={handleSearch}
                style={{
                  width: 31, height: 31, borderRadius: "50%",
                  background: "rgba(167,139,250,.15)",
                  border: "1px solid rgba(167,139,250,.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", margin: 2, flexShrink: 0,
                }}
              >
                <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="rgba(167,139,250,.9)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7"/>
                  <line x1="16.5" y1="16.5" x2="22" y2="22"/>
                </svg>
              </button>
            </div>
          </div>
          {result && (
            <div style={{ fontSize: ".64rem", letterSpacing: ".16em", color: "rgba(255,255,255,.24)", fontWeight: 200, textTransform: "uppercase", paddingLeft: 1 }}>
              Showing results for <span style={{ color: "rgba(167,139,250,.68)" }}>{result.title}</span>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", borderBottom: "1px solid rgba(255,255,255,.05)",
          background: "rgba(7,7,14,.6)", overflowX: "auto", padding: "0 13px", flexShrink: 0,
        }}>
          {TABS.map(({ id, label }) => (
            <div
              key={id}
              onClick={() => setActiveTab(id)}
              style={{
                padding: "9px 12px",
                fontSize: ".68rem", letterSpacing: ".12em",
                color: activeTab === id ? "rgba(167,139,250,.9)" : "rgba(255,255,255,.28)",
                cursor: "pointer", whiteSpace: "nowrap",
                borderBottom: activeTab === id ? "2px solid rgba(167,139,250,.7)" : "2px solid transparent",
                fontWeight: 300, transition: "color .2s, border-color .2s",
                textTransform: "uppercase",
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{
          flex: 1, overflowY: "auto", overflowX: "hidden",
          padding: "15px 13px 90px",
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          {/* Loading */}
          {loading && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "55px 20px" }}>
              <div style={{
                width: 36, height: 36,
                border: "1.5px solid rgba(167,139,250,.12)",
                borderTopColor: "#a78bfa",
                borderRadius: "50%",
                animation: "spin .8s linear infinite",
              }} />
              <div style={{ fontSize: ".72rem", letterSpacing: ".15em", color: "rgba(255,255,255,.24)", fontWeight: 200, textAlign: "center", textTransform: "uppercase" }}>
                Searching…
              </div>
            </div>
          )}

          {/* Results */}
          {!loading && result && (
            <>
              {/* ALL TAB */}
              {activeTab === "all" && (
                <div>
                  <SectionHeader label="Summary" />
                  <div style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 13, padding: "18px 18px 14px" }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: "1.25rem", letterSpacing: ".04em", color: "rgba(255,255,255,.92)", marginBottom: 7, lineHeight: 1.3 }}>
                      {result.title}
                    </div>
                    <div style={{ fontSize: ".64rem", letterSpacing: ".1em", color: "rgba(167,139,250,.58)", marginBottom: 12, fontWeight: 300 }}>
                      {result.meta}
                    </div>
                    <div
                      style={{ fontSize: ".85rem", lineHeight: 1.8, fontWeight: 200, color: "rgba(255,255,255,.68)" }}
                      dangerouslySetInnerHTML={{ __html: toPara(result.summary) }}
                    />
                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 13, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,.05)" }}>
                      <ActionBtn icon="🔊" label={speaking ? "Stop" : "Read Aloud"} onClick={() => handleReadAloud(result.summary)} />
                      <ActionBtn icon="🔖" label={savedMsg ? "Saved!" : "Save Offline"} onClick={handleSave} />
                      <ActionBtn icon="📋" label="Copy" onClick={handleCopy} />
                    </div>
                  </div>

                  {result.imageQueries?.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <SectionHeader label="Images" />
                      <ImageGrid queries={result.imageQueries.slice(0, 5)} seeds={seeds} onOpen={setLbImg} />
                    </div>
                  )}

                  {result.videoTitles?.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <SectionHeader label="Videos" />
                      <VideoList titles={result.videoTitles} query={result.title} />
                    </div>
                  )}

                  {result.relatedTopics?.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <SectionHeader label="Related Articles" />
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {result.relatedTopics.map((t) => (
                          <div
                            key={t.title}
                            onClick={() => onSearch(t.title)}
                            style={{
                              background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)",
                              borderLeft: "2px solid transparent", borderRadius: 11,
                              padding: "12px 14px", cursor: "pointer",
                              transition: "background .2s, border-left-color .2s",
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,.07)";
                              (e.currentTarget as HTMLElement).style.borderLeftColor = "rgba(167,139,250,.5)";
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,.04)";
                              (e.currentTarget as HTMLElement).style.borderLeftColor = "transparent";
                            }}
                          >
                            <div style={{ fontSize: ".84rem", fontWeight: 300, color: "rgba(255,255,255,.78)", marginBottom: 3 }}>{t.title}</div>
                            <div style={{ fontSize: ".72rem", fontWeight: 200, color: "rgba(255,255,255,.36)", lineHeight: 1.5 }}>{t.snippet}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ARTICLE TAB */}
              {activeTab === "article" && (
                <div>
                  <SectionHeader label="Full Article" />
                  <div style={{ background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 13, padding: "18px 18px 14px" }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 300, fontSize: "1.18rem", color: "rgba(255,255,255,.92)", marginBottom: 12, lineHeight: 1.3, letterSpacing: ".04em" }}>
                      {result.title}
                    </div>
                    <div
                      style={{ fontSize: ".84rem", lineHeight: 1.85, fontWeight: 200, color: "rgba(255,255,255,.68)" }}
                      dangerouslySetInnerHTML={{ __html: toPara(result.article || result.summary) }}
                    />
                    <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 13, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,.05)" }}>
                      <ActionBtn icon="🔊" label={speaking ? "Stop" : "Read Aloud"} onClick={() => handleReadAloud(result.article || result.summary)} />
                      <ActionBtn icon="🔖" label={savedMsg ? "Saved!" : "Save Offline"} onClick={handleSave} />
                    </div>
                  </div>
                </div>
              )}

              {/* IMAGES TAB */}
              {activeTab === "images" && (
                <div>
                  <SectionHeader label="Images" />
                  <ImageGrid queries={result.imageQueries || [query]} seeds={seeds} onOpen={setLbImg} />
                </div>
              )}

              {/* VIDEOS TAB */}
              {activeTab === "videos" && (
                <div>
                  <SectionHeader label="Videos" />
                  <VideoList titles={result.videoTitles || []} query={result.title} />
                </div>
              )}
            </>
          )}

          {/* SAVED TAB */}
          {activeTab === "saved" && (
            <div>
              <SectionHeader label="Saved Articles" />
              {saved.length === 0 ? (
                <div style={{ textAlign: "center", padding: 30, fontSize: ".76rem", color: "rgba(255,255,255,.16)", letterSpacing: ".1em", fontWeight: 200, lineHeight: 1.7 }}>
                  No saved articles yet.<br />Use "Save Offline" on any article.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {saved.map((s) => (
                    <div
                      key={s.title}
                      style={{
                        display: "flex", alignItems: "center", justifyContent: "space-between",
                        background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.13)",
                        borderRadius: 11, padding: "11px 14px", gap: 9,
                        cursor: "pointer", transition: "background .2s",
                      }}
                      onClick={() => onSearch(s.title)}
                    >
                      <div>
                        <div style={{ fontSize: ".81rem", fontWeight: 300, color: "rgba(255,255,255,.72)" }}>{s.title}</div>
                        <div style={{ fontSize: ".61rem", color: "rgba(255,255,255,.25)", marginTop: 2 }}>{s.date}</div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteSaved(s.title); }}
                        style={{
                          width: 26, height: 26, borderRadius: "50%",
                          background: "rgba(255,80,80,.08)", border: "1px solid rgba(255,80,80,.17)",
                          cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}
                      >
                        <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="rgba(255,110,110,.8)" strokeWidth={2} strokeLinecap="round">
                          <line x1="18" y1="6" x2="6" y2="18"/>
                          <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 7,
      fontSize: ".64rem", letterSpacing: ".2em", textTransform: "uppercase",
      color: "rgba(255,255,255,.26)", fontWeight: 300, marginBottom: 10,
    }}>
      {label}
      <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,.05)" }} />
    </div>
  );
}

function ActionBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "6px 12px", borderRadius: 18,
        cursor: "pointer", fontSize: ".68rem", letterSpacing: ".1em",
        fontWeight: 300, fontFamily: "'Jost', sans-serif",
        border: "1px solid rgba(255,255,255,.1)",
        background: "rgba(255,255,255,.05)",
        color: "rgba(255,255,255,.6)",
        textTransform: "uppercase",
      }}
    >
      {label}
    </button>
  );
}

function ImageGrid({ queries, seeds, onOpen }: { queries: string[]; seeds: number[]; onOpen: (url: string) => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 4, borderRadius: 11, overflow: "hidden" }}>
      {queries.slice(0, 5).map((q, i) => {
        const url = `https://source.unsplash.com/400x400/?${encodeURIComponent(q)}&sig=${seeds[i] || i + 10}`;
        return (
          <div
            key={i}
            onClick={() => onOpen(url)}
            style={{
              overflow: "hidden", background: "rgba(255,255,255,.05)",
              position: "relative", cursor: "pointer",
              aspectRatio: i === 0 ? "unset" : "1",
              gridColumn: i === 0 ? "span 2" : undefined,
              gridRow: i === 0 ? "span 2" : undefined,
              minHeight: i === 0 ? 130 : undefined,
            }}
          >
            <img
              loading="lazy"
              alt={q}
              src={url}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform .3s" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLImageElement).style.transform = "scale(1.06)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLImageElement).style.transform = "scale(1)"; }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        );
      })}
    </div>
  );
}

function VideoList({ titles, query }: { titles: string[]; query: string }) {
  if (titles.length === 0) {
    titles = [query + " explained", query + " overview", query + " documentary"];
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {titles.map((title, i) => {
        const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`;
        const thumbUrl = `https://source.unsplash.com/90x54/?${encodeURIComponent(query)}&sig=${i + 100}`;
        return (
          <a
            key={i}
            href={ytUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex", gap: 10, alignItems: "flex-start",
              background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)",
              borderRadius: 11, padding: 10, cursor: "pointer", textDecoration: "none",
              transition: "background .2s",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,.07)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,.04)"; }}
          >
            <div style={{ width: 90, height: 54, borderRadius: 6, overflow: "hidden", background: "rgba(255,255,255,.06)", flexShrink: 0, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <img src={thumbUrl} alt={title} style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.3)" }}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="rgba(255,255,255,.85)">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: ".78rem", fontWeight: 300, color: "rgba(255,255,255,.78)", lineHeight: 1.4, marginBottom: 3 }}>{title}</div>
              <div style={{ fontSize: ".64rem", color: "rgba(255,255,255,.26)", letterSpacing: ".06em" }}>YouTube</div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
