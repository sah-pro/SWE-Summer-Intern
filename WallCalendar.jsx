import { useState, useEffect, useCallback } from "react";

// ─── Constants ───────────────────────────────────────────────────────────────

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

const THEMES = [
  { color: "#2980b9", img: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80" },
  { color: "#1a7a4a", img: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=900&q=80" },
  { color: "#8e44ad", img: "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=900&q=80" },
  { color: "#c0392b", img: "https://images.unsplash.com/photo-1542332213-31f87348057f?w=900&q=80" },
  { color: "#d35400", img: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=900&q=80" },
];

const HOLIDAYS = {
  "1-1": "New Year", "1-26": "Republic Day", "4-14": "Ambedkar Jayanti",
  "8-15": "Independence", "10-2": "Gandhi Jayanti", "12-25": "Christmas",
  "3-17": "Holi", "10-24": "Dussehra", "11-12": "Diwali",
};

const fmtDate = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
const monthKey = (y, m) => `${y}-${m}`;

// ─── localStorage helpers ─────────────────────────────────────────────────────

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Spirals() {
  return (
    <div style={{
      display: "flex", justifyContent: "center", gap: 18,
      marginBottom: -6, padding: "0 60px", position: "relative", zIndex: 10,
    }}>
      {Array.from({ length: 20 }).map((_, i) => (
        <div key={i} style={{
          width: 18, height: 18, borderRadius: "50%",
          border: "3px solid #888", background: "#ccc", position: "relative", flexShrink: 0,
        }} />
      ))}
    </div>
  );
}

function HeroSection({ month, year, theme, onPrev, onNext }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  useEffect(() => setImgLoaded(false), [theme, month]);

  return (
    <div style={{ position: "relative", height: 260, overflow: "hidden" }}>
      <img
        src={`${theme.img}&month=${month}`}
        alt={MONTHS[month]}
        onLoad={() => setImgLoaded(true)}
        style={{
          width: "100%", height: "100%", objectFit: "cover", display: "block",
          opacity: imgLoaded ? 1 : 0, transition: "opacity 0.6s ease",
        }}
      />
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0,
        background: "linear-gradient(to top,rgba(15,40,70,0.92) 0%,rgba(15,40,70,0.6) 60%,transparent 100%)",
        padding: "20px 28px 16px",
      }}>
        <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 14, fontWeight: 300, letterSpacing: 4, textTransform: "uppercase", marginBottom: 4 }}>
          {year}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ fontFamily: "'Playfair Display', serif", color: "#fff", fontSize: 38, fontWeight: 700, lineHeight: 1, letterSpacing: -1 }}>
            {MONTHS[month]}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {[{ label: "‹", fn: onPrev }, { label: "›", fn: onNext }].map(({ label, fn }) => (
              <button key={label} onClick={fn} style={{
                background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)",
                color: "#fff", width: 32, height: 32, borderRadius: "50%", cursor: "pointer",
                fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
                backdropFilter: "blur(4px)",
              }}>{label}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DayCell({ day, isToday, isWeekend, isHoliday, isStart, isEnd, inRange, onClick, onEnter }) {
  let bg = "transparent", color = isWeekend ? "#c0392b" : "#333", radius = 4;
  if (isStart) { bg = "#1a5276"; color = "#fff"; radius = isEnd ? 4 : "4px 0 0 4px"; }
  else if (isEnd) { bg = "#1a5276"; color = "#fff"; radius = "0 4px 4px 0"; }
  else if (inRange) { bg = "#d6eaf8"; color = "#1a5276"; radius = 0; }

  return (
    <div
      onClick={onClick}
      onMouseEnter={onEnter}
      style={{
        aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 13, color, cursor: "pointer", borderRadius: radius,
        background: bg, position: "relative", userSelect: "none",
        fontWeight: isToday ? 500 : 400, transition: "background 0.15s, color 0.15s",
      }}
    >
      {day}
      {isToday && !isStart && !isEnd && (
        <span style={{
          position: "absolute", bottom: 4, left: "50%", transform: "translateX(-50%)",
          width: 4, height: 4, borderRadius: "50%", background: "#2980b9",
        }} />
      )}
      {isHoliday && (
        <span style={{
          position: "absolute", top: 4, right: 4,
          width: 4, height: 4, borderRadius: "50%", background: "#e67e22",
        }} />
      )}
    </div>
  );
}

function CalendarGrid({ year, month, rangeStart, rangeEnd, onDayClick, onDayEnter }) {
  const today = new Date();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7;

  const norm = (d) => d ? new Date(d.getFullYear(), d.getMonth(), d.getDate()) : null;
  const rs = norm(rangeStart), re = norm(rangeEnd);
  const lo = rs && re ? (rs <= re ? rs : re) : null;
  const hi = rs && re ? (rs <= re ? re : rs) : null;

  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(<div key={`e${i}`} />);

  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = new Date(year, month, d);
    const nd = norm(date);
    const dow = (date.getDay() + 6) % 7;
    const isStart = rs && nd.getTime() === (lo || rs).getTime();
    const isEnd = re && nd.getTime() === (hi || re).getTime();
    const inRange = lo && hi && nd > lo && nd < hi;

    cells.push(
      <DayCell
        key={d}
        day={d}
        isToday={date.toDateString() === today.toDateString()}
        isWeekend={dow >= 5}
        isHoliday={!!HOLIDAYS[`${month + 1}-${d}`]}
        isStart={!!isStart}
        isEnd={!!isEnd}
        inRange={!!inRange}
        onClick={() => onDayClick(date)}
        onEnter={() => onDayEnter(date)}
      />
    );
  }

  return (
    <div style={{ padding: "20px 20px 16px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 8 }}>
        {DAYS.map((d, i) => (
          <div key={d} style={{
            textAlign: "center", fontSize: 10, letterSpacing: 2,
            textTransform: "uppercase", color: i >= 5 ? "#c0392b" : "#aaa",
            fontWeight: 500, padding: "2px 0",
          }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 }}>
        {cells}
      </div>
    </div>
  );
}

function NotesPanel({ noteLines, rangeStart, rangeEnd, onNoteChange, onClear }) {
  const rs = rangeStart, re = rangeEnd;
  let rangeText = null;
  if (rs) {
    if (re && re.getTime() !== rs.getTime()) {
      const lo = rs <= re ? rs : re, hi = rs <= re ? re : rs;
      const days = Math.round(Math.abs(hi - lo) / 86400000) + 1;
      rangeText = `${fmtDate(lo)} → ${fmtDate(hi)} (${days} days)`;
    } else {
      rangeText = fmtDate(rs);
    }
  }

  return (
    <div style={{
      background: "#faf8f4", borderRight: "1px solid #e8e3d9",
      padding: "20px 16px", minHeight: 320,
    }}>
      <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: "#999", marginBottom: 14, fontWeight: 500 }}>
        Notes
      </div>
      {noteLines.map((val, i) => (
        <textarea
          key={i}
          rows={1}
          value={val}
          placeholder="..."
          onChange={(e) => onNoteChange(i, e.target.value)}
          style={{
            display: "block", width: "100%", borderBottom: "1px solid #e0dbd0",
            borderTop: "none", borderLeft: "none", borderRight: "none",
            padding: "6px 0", fontSize: 13, color: "#555",
            fontFamily: "'DM Mono', monospace", minHeight: 28,
            background: "transparent", resize: "none", outline: "none",
            lineHeight: 1.4,
          }}
        />
      ))}
      {rangeText && (
        <div style={{
          marginTop: 16, padding: 10, background: "#e8f4fd",
          borderRadius: 4, fontSize: 11, color: "#1a5276", lineHeight: 1.5,
        }}>
          <strong style={{ display: "block", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", color: "#2980b9", marginBottom: 4 }}>
            Selected
          </strong>
          {rangeText}
          <br />
          <button onClick={onClear} style={{
            marginTop: 8, background: "none", border: "1px solid #2980b9",
            color: "#2980b9", fontSize: 11, padding: "3px 8px",
            borderRadius: 3, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
          }}>Clear</button>
        </div>
      )}
    </div>
  );
}

function ThemeStrip({ activeTheme, onThemeChange }) {
  return (
    <div style={{
      display: "flex", gap: 6, padding: "12px 20px 10px",
      borderTop: "1px solid #f0ebe2", alignItems: "center",
    }}>
      <span style={{ fontSize: 10, color: "#aaa", letterSpacing: 2, textTransform: "uppercase", marginRight: 8 }}>
        Theme
      </span>
      {THEMES.map((t, i) => (
        <div
          key={i}
          onClick={() => onThemeChange(i)}
          style={{
            width: 18, height: 18, borderRadius: "50%",
            background: t.color, cursor: "pointer",
            border: i === activeTheme ? "2px solid #333" : "2px solid transparent",
            transition: "transform 0.15s",
          }}
        />
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WallCalendar() {
  const today = new Date();

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [activeTheme, setActiveTheme] = useState(() => loadStorage("cal_theme", 0));
  const [notes, setNotes] = useState(() => loadStorage("cal_notes", {}));
  const [rangeStart, setRangeStart] = useState(null);
  const [rangeEnd, setRangeEnd] = useState(null);
  const [selecting, setSelecting] = useState(false);

  // Persist theme changes
  useEffect(() => { saveStorage("cal_theme", activeTheme); }, [activeTheme]);
  // Persist notes changes
  useEffect(() => { saveStorage("cal_notes", notes); }, [notes]);

  const key = monthKey(year, month);
  const noteLines = notes[key] || Array(8).fill("");

  const handleNoteChange = useCallback((i, val) => {
    setNotes((prev) => {
      const existing = prev[key] || Array(8).fill("");
      const updated = [...existing];
      updated[i] = val;
      return { ...prev, [key]: updated };
    });
  }, [key]);

  const handlePrev = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const handleNext = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  const handleDayClick = (date) => {
    if (!selecting || !rangeStart) {
      setRangeStart(date); setRangeEnd(null); setSelecting(true);
    } else {
      let rs = rangeStart, re = date;
      if (re < rs) { const t = rs; rs = re; re = t; }
      setRangeStart(rs); setRangeEnd(re); setSelecting(false);
    }
  };

  const handleDayEnter = (date) => {
    if (selecting && rangeStart) setRangeEnd(date);
  };

  const handleClear = () => {
    setRangeStart(null); setRangeEnd(null); setSelecting(false);
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif",
      background: "#f0ede8", minHeight: "100vh",
      display: "flex", alignItems: "flex-start",
      justifyContent: "center", padding: "24px 16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400&display=swap" rel="stylesheet" />

      <div style={{ width: "100%", maxWidth: 900 }}>
        <Spirals />

        <div style={{
          background: "#fff", borderRadius: 4, overflow: "hidden",
          boxShadow: "0 8px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
          position: "relative",
        }}>
          {/* Top accent bar */}
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 4,
            background: "linear-gradient(90deg,#1a5276,#2980b9,#1a5276)", zIndex: 5,
          }} />

          <HeroSection
            month={month} year={year}
            theme={THEMES[activeTheme]}
            onPrev={handlePrev} onNext={handleNext}
          />

          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr" }}>
            <NotesPanel
              noteLines={noteLines}
              rangeStart={rangeStart}
              rangeEnd={selecting ? null : rangeEnd}
              onNoteChange={handleNoteChange}
              onClear={handleClear}
            />
            <CalendarGrid
              year={year} month={month}
              rangeStart={rangeStart}
              rangeEnd={selecting ? rangeEnd : rangeEnd}
              onDayClick={handleDayClick}
              onDayEnter={handleDayEnter}
            />
          </div>

          <ThemeStrip activeTheme={activeTheme} onThemeChange={setActiveTheme} />
        </div>
      </div>
    </div>
  );
}
