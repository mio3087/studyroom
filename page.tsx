"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut, type User,
} from "firebase/auth";
import {
  addDoc, collection, deleteDoc, doc, getCountFromServer, getDoc, getDocs,
  limit, onSnapshot, orderBy, query, setDoc, updateDoc, where, writeBatch,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { UI_LANGS, UNITS, detectLang, translator, unitLabel, type Key } from "@/lib/i18n";

/* ---------- types ---------- */
type Status = "studying" | "paused" | "finished";
interface Material {
  id: string; title: string; lang: string; unit: string; current: number; total: number;
  status: Status; finishDate?: string; dailyAmount?: number; weekdays?: number[];
  round?: number; order?: number; kind?: string; doneDates?: string[]; review?: boolean;
  createdAt?: number;
}
interface Log {
  id: string; materialId: string; title: string; lang: string; minutes: number;
  amount: number; from?: number; to?: number; unit: string; comment?: string;
  date: string; createdAt: number;
}
interface Todo {
  id: string; title: string; kind: string; date?: string; start?: string; end?: string;
  doneDates?: string[]; createdAt?: number;
}
interface Profile { name: string; country: string; comment: string; goal: string }
interface PublicLog {
  id: string; ownerId: string; ownerName: string; country: string; materialTitle: string;
  lang: string; minutes: number; amount: number; unit: string; comment?: string;
  date: string; createdAt: number;
}
interface Room { id: string; name: string; comment?: string; period: string; ownerId: string; day?: string; createdAt: number }

/* ---------- constants ---------- */
const TARGET_LANGS: [string, string][] = [
  ["ja","🇯🇵"],["en","🇬🇧"],["zh-CN","🇨🇳"],["zh-TW","🇹🇼"],["ko","🇰🇷"],["es","🇪🇸"],
  ["de","🇩🇪"],["fr","🇫🇷"],["it","🇮🇹"],["pt","🇵🇹"],["id","🇮🇩"],["vi","🇻🇳"],
  ["th","🇹🇭"],["hi","🇮🇳"],["ar","🇸🇦"],["ru","🇷🇺"],["nl","🇳🇱"],["tr","🇹🇷"],
  ["pl","🇵🇱"],["uk","🇺🇦"],["fil","🇵🇭"],["ms","🇲🇾"],["bn","🇧🇩"],["ur","🇵🇰"],
  ["fa","🇮🇷"],["sw","🇰🇪"],["sv","🇸🇪"],["el","🇬🇷"],["he","🇮🇱"],["cs","🇨🇿"],
];
const flagOf = (lang: string) => TARGET_LANGS.find(([c]) => c === lang)?.[1] ?? "🌐";
const langName = (code: string, ui: string) => {
  try { return new Intl.DisplayNames([ui], { type: "language" }).of(code) ?? code; }
  catch { return code; }
};
// ISO country codes; names come from Intl.DisplayNames so every country
// (including Panama) is selectable in the user's language.
const COUNTRY_CODES = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" ");
const countryFlag = (code: string) =>
  code.replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
const countryName = (code: string, ui: string) => {
  try { return new Intl.DisplayNames([ui], { type: "region" }).of(code) ?? code; }
  catch { return code; }
};

interface Theme { name: string; bg: string; button: string }
const THEMES: Theme[] = [
  { name: "Pink", bg: "#fdf2f5", button: "#e75480" },
  { name: "Rose", bg: "#fbeef0", button: "#8e2434" },
  { name: "Lavender", bg: "#f3f0fc", button: "#7c6bd9" },
  { name: "Plum", bg: "#f7eef8", button: "#6d2e6e" },
  { name: "Sky", bg: "#eef6fd", button: "#3d8fd1" },
  { name: "Navy", bg: "#edf0f8", button: "#22335e" },
  { name: "Mint", bg: "#ecf9f2", button: "#2fae72" },
  { name: "Emerald", bg: "#eaf6f0", button: "#0b6e4f" },
  { name: "Peach", bg: "#fff4ec", button: "#f08a4b" },
  { name: "Terracotta", bg: "#fbf0ea", button: "#b5502a" },
  { name: "Lemon", bg: "#fdfbe9", button: "#c9a227" },
  { name: "Mono", bg: "#f4f4f5", button: "#27272a" },
];

/* ---------- helpers ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dateKey(new Date());
const addDays = (key: string, n: number) => {
  const d = new Date(key + "T12:00:00"); d.setDate(d.getDate() + n); return dateKey(d);
};
const fmtMin = (min: number, t: (k: Key) => string) => {
  const m = Math.round(min);
  if (m < 60) return `${m}${t("minutes")}`;
  return `${Math.floor(m / 60)}${t("hours")}${m % 60 ? `${m % 60}${t("minutes")}` : ""}`;
};
function luminance(color: string): number {
  const hsl = color.match(/hsl\((\d+)[ ,]+(\d+)%[ ,]+(\d+)%\)/);
  if (hsl) return Number(hsl[3]) / 100;
  const hex = color.replace("#", "");
  if (hex.length < 6) return 0.5;
  const r = parseInt(hex.slice(0, 2), 16) / 255, g = parseInt(hex.slice(2, 4), 16) / 255, b = parseInt(hex.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function applyColor(bg: string, button: string) {
  const root = document.documentElement.style;
  root.setProperty("--bg", bg);
  root.setProperty("--button", button);
  root.setProperty("--on-button", luminance(button) > 0.62 ? "#27272a" : "#ffffff");
  root.setProperty("--card", luminance(bg) < 0.35 ? "#26222a" : "#ffffff");
  root.setProperty("--text", luminance(bg) < 0.35 ? "#f5f0f3" : "#2b2126");
  root.setProperty("--line", luminance(bg) < 0.35 ? "#3d3642" : "#f0dde4");
}
function dailyQuota(m: Material, today: string): number {
  const remaining = Math.max(0, m.total - m.current);
  if (m.kind === "vocab") return m.dailyAmount ?? 50;
  if (remaining <= 0) return 0;
  if (m.finishDate && m.finishDate >= today) {
    const days = m.weekdays?.length ? m.weekdays : [0, 1, 2, 3, 4, 5, 6];
    let count = 0; let cur = today;
    while (cur <= m.finishDate && count < 3660) {
      if (days.includes(new Date(cur + "T12:00:00").getDay())) count++;
      cur = addDays(cur, 1);
    }
    if (count > 0) return Math.min(remaining, Math.ceil(remaining / count));
  }
  return Math.min(remaining, m.dailyAmount ?? 0);
}
const SEED_ROOMS: Room[] = [
  { id: "seed-polyglot", name: "Polyglotを目指す", comment: "Becoming a Polyglot", period: "long", ownerId: "", createdAt: 0 },
  { id: "seed-reading", name: "読書", comment: "Reading", period: "long", ownerId: "", createdAt: 0 },
  { id: "seed-programming", name: "プログラミング", comment: "Programming", period: "long", ownerId: "", createdAt: 0 },
];

export default function Page() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<"home" | "materials" | "report" | "rooms" | "settings">("home");
  const [lang, setLang] = useState("en");
  const t = useMemo(() => translator(lang), [lang]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [profile, setProfile] = useState<Profile>({ name: "", country: "JP", comment: "", goal: "" });
  const [color, setColor] = useState({ bg: THEMES[0].bg, button: THEMES[0].button });
  const [focusMethod, setFocusMethod] = useState("pomodoro");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const today = todayKey();

  useEffect(() => {
    const saved = localStorage.getItem("gsr-lang") || detectLang();
    setLang(saved);
    const c = localStorage.getItem("gsr-color");
    if (c) { try { const p = JSON.parse(c); setColor(p); applyColor(p.bg, p.button); } catch { /* ignore */ } }
    else applyColor(THEMES[0].bg, THEMES[0].button);
    return onAuthStateChanged(auth, (u) => { setUser(u); setAuthReady(true); });
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = UI_LANGS.find((l) => l.code === lang)?.rtl ? "rtl" : "ltr";
    localStorage.setItem("gsr-lang", lang);
  }, [lang]);

  useEffect(() => {
    if (!user) return;
    const base = `users/${user.uid}`;
    const unsubs = [
      onSnapshot(collection(db, base, "materials"), (s) =>
        setMaterials(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Material, "id">) })))),
      onSnapshot(query(collection(db, base, "logs"), orderBy("createdAt", "desc"), limit(1000)), (s) =>
        setLogs(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Log, "id">) })))),
      onSnapshot(collection(db, base, "todos"), (s) =>
        setTodos(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Todo, "id">) })))),
      onSnapshot(doc(db, base, "settings", "main"), (s) => {
        const d = s.data(); if (!d) return;
        if (d.profile) setProfile(d.profile);
        if (d.lang) setLang(d.lang);
        if (d.focusMethod) setFocusMethod(d.focusMethod);
        if (d.color?.bg && d.color?.button) {
          setColor(d.color); applyColor(d.color.bg, d.color.button);
          localStorage.setItem("gsr-color", JSON.stringify(d.color));
        }
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, [user]);

  const saveSettings = useCallback(async (patch: Record<string, unknown>) => {
    if (!user) return;
    await setDoc(doc(db, `users/${user.uid}/settings/main`), patch, { merge: true });
  }, [user]);

  /* derived */
  const todayLogs = useMemo(() => logs.filter((l) => l.date === today), [logs, today]);
  const langToday = useMemo(() => {
    const map = new Map<string, number>();
    todayLogs.forEach((l) => map.set(l.lang, (map.get(l.lang) ?? 0) + l.minutes));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [todayLogs]);
  const tasks = useMemo(() => {
    const dow = new Date(today + "T12:00:00").getDay();
    return materials
      .filter((m) => m.status === "studying")
      .map((m) => ({ m, quota: dailyQuota(m, today) }))
      .filter(({ m, quota }) => quota > 0 && (!m.weekdays?.length || m.weekdays.includes(dow) || m.kind === "vocab"))
      .sort((a, b) => (a.m.order ?? 0) - (b.m.order ?? 0));
  }, [materials, today]);
  const vocab = materials.find((m) => m.kind === "vocab");
  const pace = useCallback((m: Material): number | null => {
    const mine = logs.filter((l) => l.materialId === m.id && l.amount > 0 && l.minutes > 0);
    if (mine.length) {
      const amt = mine.reduce((s, l) => s + l.amount, 0);
      const min = mine.reduce((s, l) => s + l.minutes, 0);
      return min / amt;
    }
    const same = logs.filter((l) => l.lang === m.lang && l.unit === m.unit && l.amount > 0 && l.minutes > 0);
    if (same.length >= 2) return same.reduce((s, l) => s + l.minutes, 0) / same.reduce((s, l) => s + l.amount, 0);
    return null;
  }, [logs]);

  /* focus + record state */
  const [focusMat, setFocusMat] = useState<Material | null>(null);
  const [recordMat, setRecordMat] = useState<{ m: Material; minutes: number } | null>(null);
  const ensureVocab = async (): Promise<Material | null> => {
    if (vocab) return vocab;
    if (!user) return null;
    const data = {
      title: t("vocab"), lang: TARGET_LANGS.some(([c]) => c === lang) ? lang : "en", unit: "word", current: 0, total: 0, status: "studying" as Status,
      kind: "vocab", dailyAmount: 50, order: -1, round: 1, doneDates: [], createdAt: Date.now(),
    };
    const ref = await addDoc(collection(db, `users/${user.uid}/materials`), data);
    return { id: ref.id, ...data };
  };
  const startFocus = async (m: Material | null) => {
    const mat = m ?? (await ensureVocab());
    if (mat) setFocusMat(mat);
  };

  if (!authReady) return <div className="auth"><h1>Global Study Room</h1></div>;
  if (!user) return <AuthScreen t={t} lang={lang} setLang={setLang} />;
  if (focusMat) return (
    <FocusScreen m={focusMat} t={t} lang={lang} method={focusMethod}
      setMethod={(mth) => { setFocusMethod(mth); saveSettings({ focusMethod: mth }); }}
      onClose={() => setFocusMat(null)}
      onFinish={(minutes) => { setRecordMat({ m: focusMat, minutes }); setFocusMat(null); }} />
  );

  const nav: [typeof tab, string, Key][] = [
    ["home", "🏠", "home"], ["materials", "📚", "materials"], ["report", "📊", "report"],
    ["rooms", "👥", "rooms"], ["settings", "⚙️", "settings"],
  ];
  return (
    <div className="wrap">
      {msg && <div className="ok" role="status">{msg}</div>}
      {tab === "home" && (
        <HomeTab t={t} lang={lang} today={today} tasks={tasks} todos={todos} logs={logs}
          langToday={langToday} user={user} pace={pace} startFocus={startFocus}
          setRecordMat={setRecordMat} busy={busy} setBusy={setBusy} />
      )}
      {tab === "materials" && (
        <MaterialsTab t={t} lang={lang} materials={materials} vocab={vocab} user={user}
          pace={pace} startFocus={startFocus} setRecordMat={setRecordMat}
          logs={logs} todos={todos} busy={busy} setBusy={setBusy} setMsg={setMsg} />
      )}
      {tab === "report" && <ReportTab t={t} lang={lang} logs={logs} today={today} />}
      {tab === "rooms" && <RoomsTab t={t} lang={lang} user={user} profile={profile} />}
      {tab === "settings" && (
        <SettingsTab t={t} lang={lang} setLang={(l) => { setLang(l); saveSettings({ lang: l }); }}
          user={user} profile={profile} color={color}
          setColor={(c) => { setColor(c); applyColor(c.bg, c.button); localStorage.setItem("gsr-color", JSON.stringify(c)); saveSettings({ color: c }); }}
          materials={materials} logs={logs} todos={todos} busy={busy} setBusy={setBusy} setMsg={setMsg}
          saveProfile={async (p) => {
            setProfile(p); await saveSettings({ profile: p });
            await setDoc(doc(db, "publicProfiles", user.uid), p, { merge: true });
          }} />
      )}
      {recordMat && (
        <RecordSheet m={recordMat.m} minutes0={recordMat.minutes} t={t} lang={lang} user={user}
          profile={profile} logs={logs} today={today} busy={busy} setBusy={setBusy}
          onClose={() => setRecordMat(null)} />
      )}
      <nav className="nav">
        {nav.map(([key, icon, label]) => (
          <button key={key} className={tab === key ? "on" : ""} onClick={() => setTab(key)}>
            <span className="ic">{icon}</span>{t(label)}
          </button>
        ))}
      </nav>
    </div>
  );
}

type T = (k: Key) => string;

function AuthScreen({ t, lang, setLang }: { t: T; lang: string; setLang: (l: string) => void }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"in" | "up">("in");
  const [err, setErr] = useState(""); const [info, setInfo] = useState(""); const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (busy) return; setBusy(true); setErr("");
    try {
      if (mode === "up") await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  };
  return (
    <div className="auth">
      <div style={{ fontSize: 52, textAlign: "center" }}>🌍</div>
      <h1 style={{ textAlign: "center" }}>Global Study Room</h1>
      <p className="muted" style={{ textAlign: "center" }}>{t("tagline")}</p>
      <div className="field">
        <label>{t("language")}</label>
        <select className="input" value={lang} onChange={(e) => setLang(e.target.value)}>
          {UI_LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </div>
      <div className="field"><label>{t("email")}</label>
        <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="field"><label>{t("password")}</label>
        <input className="input" type="password" autoComplete={mode === "up" ? "new-password" : "current-password"}
          value={password} onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }} /></div>
      {err && <div className="err">{err}</div>}
      {info && <div className="ok">{info}</div>}
      <button className="btn btn-block" disabled={busy || !email || password.length < 6} onClick={submit}>
        {mode === "up" ? t("signup") : t("login")}
      </button>
      <div className="row" style={{ justifyContent: "space-between", marginTop: 14 }}>
        <button className="muted" onClick={() => setMode(mode === "up" ? "in" : "up")}>
          {mode === "up" ? t("login") : t("signup")}
        </button>
        <button className="muted" onClick={async () => {
          if (!email) return;
          try { await sendPasswordResetEmail(auth, email.trim()); setInfo("✉️"); }
          catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
        }}>{t("resetPassword")}</button>
      </div>
    </div>
  );
}

function FocusScreen({ m, t, lang, method, setMethod, onClose, onFinish }: {
  m: Material; t: T; lang: string; method: string; setMethod: (m: string) => void;
  onClose: () => void; onFinish: (minutes: number) => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [targetMin, setTargetMin] = useState(25);
  const startRef = useRef(Date.now());
  const baseRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - baseRef.current * 1000;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => { clearInterval(id); baseRef.current = Math.floor((Date.now() - startRef.current) / 1000); };
  }, [running]);
  const target = method === "pomodoro" ? 25 * 60 : method === "timer" ? targetMin * 60 : 0;
  const remain = target ? Math.max(0, target - elapsed) : elapsed;
  const mm = pad(Math.floor(remain / 60)); const ss = pad(remain % 60);
  const quota = dailyQuota(m, todayKey());
  return (
    <div className="focus">
      <div>
        <div className="flag">{flagOf(m.lang)}</div>
        <h1 style={{ margin: "6px 0 2px" }}>{m.title}</h1>
        {quota > 0 && <div className="muted nowrap">{m.current + 1}〜{m.total && m.kind !== "vocab" ? Math.min(m.total, m.current + quota) : m.current + quota}{unitLabel(m.unit, lang)}</div>}
      </div>
      <div className="seg" style={{ width: "min(420px,100%)" }}>
        {(["pomodoro", "timer", "stopwatch"] as const).map((x) => (
          <button key={x} className={method === x ? "on" : ""} onClick={() => setMethod(x)}>{t(x)}</button>
        ))}
      </div>
      {method === "timer" && (
        <div className="row">
          <input className="input" style={{ width: 90, textAlign: "center" }} type="number" min={1} max={600}
            value={targetMin} onChange={(e) => setTargetMin(Math.max(1, Number(e.target.value) || 1))} />
          <span className="muted">{t("minutes")}</span>
        </div>
      )}
      <div className="circle">{mm}:{ss}</div>
      <div className="row" style={{ gap: 14 }}>
        <button className="icon-btn" style={{ width: 60, height: 60, fontSize: 24 }} onClick={() => setRunning(!running)}
          aria-label={running ? t("pause") : t("resume")}>{running ? "⏸" : "▶"}</button>
        <button className="btn" style={{ padding: "16px 28px", fontSize: 18 }}
          onClick={() => onFinish(Math.max(1, Math.ceil(elapsed / 60)))}>
          ✓ {t("recordComplete")}
        </button>
        <button className="icon-btn" style={{ width: 60, height: 60 }} onClick={onClose} aria-label={t("close")}>✕</button>
      </div>
    </div>
  );
}

function RecordSheet({ m, minutes0, t, lang, user, profile, logs, today, busy, setBusy, onClose }: {
  m: Material; minutes0: number; t: T; lang: string; user: User; profile: Profile;
  logs: Log[]; today: string; busy: boolean; setBusy: (b: boolean) => void; onClose: () => void;
}) {
  const lastTo = logs.filter((l) => l.materialId === m.id && l.to != null)
    .sort((a, b) => b.createdAt - a.createdAt)[0]?.to;
  const quota = dailyQuota(m, today) || 1;
  const from0 = (lastTo != null ? lastTo + 1 : m.current + 1);
  const [from, setFrom] = useState(from0);
  const [to, setTo] = useState(from0 + quota - 1);
  const [minutes, setMinutes] = useState(minutes0 || 1);
  const [timeMode, setTimeMode] = useState<"hm" | "min">("min");
  const [comment, setComment] = useState("");
  const [share, setShare] = useState(false);
  const amount = Math.max(0, to - from + 1);
  const save = async () => {
    if (busy) return; setBusy(true);
    try {
      const log = {
        materialId: m.id, title: m.title, lang: m.lang, minutes: Math.max(0, minutes),
        amount, from, to, unit: m.unit, comment: comment.trim(), date: today, createdAt: Date.now(),
      };
      await addDoc(collection(db, `users/${user.uid}/logs`), log);
      const newCurrent = m.kind === "vocab" ? Math.max(m.current, to) : Math.min(m.total || to, Math.max(m.current, to));
      const patch: Record<string, unknown> = { current: newCurrent };
      if (m.total > 0 && newCurrent >= m.total && m.kind !== "vocab") patch.status = "finished";
      await updateDoc(doc(db, `users/${user.uid}/materials/${m.id}`), patch);
      if (share) {
        await addDoc(collection(db, "publicLogs"), {
          ownerId: user.uid, ownerName: profile.name || "Learner", country: profile.country,
          materialTitle: m.title, lang: m.lang, minutes: log.minutes, amount, unit: m.unit,
          comment: log.comment, date: today, createdAt: Date.now(),
        });
      }
      onClose();
    } finally { setBusy(false); }
  };
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="row"><span className="flag">{flagOf(m.lang)}</span>
          <h2 className="grow" style={{ margin: 0 }}>{m.title}</h2>
          <button className="icon-btn" onClick={onClose}>✕</button></div>
        <div className="row" style={{ margin: "22px 0 6px", justifyContent: "center" }}>
          <input className="input" style={{ width: 110, textAlign: "center", fontSize: 26, fontWeight: 800 }}
            type="number" value={from} onChange={(e) => setFrom(Number(e.target.value) || 0)} aria-label={t("from")} />
          <span style={{ fontSize: 24 }}>→</span>
          <input className="input" style={{ width: 110, textAlign: "center", fontSize: 26, fontWeight: 800 }}
            type="number" value={to} onChange={(e) => setTo(Number(e.target.value) || 0)} aria-label={t("to")} />
          <span className="muted">{unitLabel(m.unit, lang)}</span>
        </div>
        <div style={{ textAlign: "center", fontSize: 20, fontWeight: 700 }} className="nowrap">
          {amount}{unitLabel(m.unit, lang)} · {fmtMin(minutes, t)}
        </div>
        <div className="field" style={{ marginTop: 18 }}>
          <div className="seg">
            <button className={timeMode === "hm" ? "on" : ""} onClick={() => setTimeMode("hm")}>{t("hours")}{t("andMinutes")}</button>
            <button className={timeMode === "min" ? "on" : ""} onClick={() => setTimeMode("min")}>{t("onlyMinutes")}</button>
          </div>
        </div>
        {timeMode === "hm" ? (
          <div className="row">
            <input className="input" type="number" min={0} value={Math.floor(minutes / 60)}
              onChange={(e) => setMinutes((Number(e.target.value) || 0) * 60 + (minutes % 60))} aria-label={t("hours")} />
            <span>{t("hours")}</span>
            <input className="input" type="number" min={0} max={59} value={minutes % 60}
              onChange={(e) => setMinutes(Math.floor(minutes / 60) * 60 + (Number(e.target.value) || 0))} aria-label={t("minutes")} />
            <span>{t("minutes")}</span>
            <span className="muted nowrap">= {minutes}{t("minutes")}</span>
          </div>
        ) : (
          <div className="row">
            <input className="input" type="number" min={0} value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value) || 0)} aria-label={t("minutes")} />
            <span>{t("minutes")}</span>
            <span className="muted nowrap">= {fmtMin(minutes, t)}</span>
          </div>
        )}
        <div className="field" style={{ marginTop: 14 }}>
          <input className="input" placeholder={t("comment")} value={comment} maxLength={200}
            onChange={(e) => setComment(e.target.value)} />
        </div>
        <label className="row" style={{ margin: "6px 0 16px" }}>
          <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
          <span>{t("sharePublic")}</span>
        </label>
        <button className="btn btn-block" style={{ padding: 17, fontSize: 17 }} disabled={busy} onClick={save}>
          ✓ {t("recordComplete")}
        </button>
      </div>
    </div>
  );
}

function LanguagesToday({ t, lang, langToday }: { t: T; lang: string; langToday: [string, number][] }) {
  return (
    <div className="card">
      <div className="row">
        <span style={{ fontSize: 30, fontWeight: 800 }} className="nowrap">
          {t("today")} {langToday.length} {t("language")}
        </span>
      </div>
      {langToday.length > 0 && (
        <div className="row" style={{ flexWrap: "wrap", marginTop: 8 }}>
          {langToday.map(([code, min]) => (
            <span key={code} className="chip nowrap">{flagOf(code)} {langName(code, lang)} {fmtMin(min, t)}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function HomeTab({ t, lang, today, tasks, todos, logs, langToday, user, pace, startFocus, setRecordMat, busy, setBusy }: {
  t: T; lang: string; today: string;
  tasks: { m: Material; quota: number }[]; todos: Todo[]; logs: Log[];
  langToday: [string, number][]; user: User; pace: (m: Material) => number | null;
  startFocus: (m: Material | null) => void;
  setRecordMat: (r: { m: Material; minutes: number }) => void;
  busy: boolean; setBusy: (b: boolean) => void;
}) {
  const [todoTitle, setTodoTitle] = useState("");
  const [todoKind, setTodoKind] = useState("today");
  const [todoDate, setTodoDate] = useState(today);
  const [todoEnd, setTodoEnd] = useState(addDays(today, 2));
  const [showAdd, setShowAdd] = useState(false);
  const doneCount = tasks.filter(({ m }) => (m.doneDates ?? []).includes(today)
    || logs.some((l) => l.materialId === m.id && l.date === today)).length;
  const totalMin = tasks.reduce((s, { m, quota }) => s + (pace(m) ? Math.round((pace(m) as number) * quota) : 0), 0);
  const visibleTodos = todos.filter((td) =>
    td.kind === "today" ? td.date === today
    : td.kind === "tomorrow" ? td.date === today
    : td.kind === "date" ? td.date === today
    : (td.start ?? "") <= today && today <= (td.end ?? ""));
  const toggleTask = async (m: Material) => {
    const done = (m.doneDates ?? []).includes(today);
    await updateDoc(doc(db, `users/${user.uid}/materials/${m.id}`), {
      doneDates: done ? (m.doneDates ?? []).filter((d) => d !== today) : [...(m.doneDates ?? []), today],
    });
  };
  const addTodo = async () => {
    if (!todoTitle.trim() || busy) return; setBusy(true);
    try {
      const data: Record<string, unknown> = { title: todoTitle.trim(), kind: todoKind, doneDates: [], createdAt: Date.now() };
      if (todoKind === "today") data.date = today;
      else if (todoKind === "tomorrow") data.date = addDays(today, 1);
      else if (todoKind === "date") data.date = todoDate;
      else { data.start = todoDate; data.end = todoEnd; }
      await addDoc(collection(db, `users/${user.uid}/todos`), data);
      setTodoTitle(""); setShowAdd(false);
    } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="row">
        <h1 className="grow">{t("today")}</h1>
        <span className="muted nowrap">{doneCount}/{tasks.length}{totalMin ? ` · ${fmtMin(totalMin, t)}` : ""}</span>
      </div>
      <LanguagesToday t={t} lang={lang} langToday={langToday} />
      <h2>{t("tasks")}</h2>
      {tasks.length === 0 && <div className="card muted">{t("tasksEmpty")}</div>}
      {tasks.map(({ m, quota }) => {
        const done = (m.doneDates ?? []).includes(today) || logs.some((l) => l.materialId === m.id && l.date === today);
        const est = pace(m) ? Math.round((pace(m) as number) * quota) : null;
        const to = m.total && m.kind !== "vocab" ? Math.min(m.total, m.current + quota) : m.current + quota;
        return (
          <div className="card row" key={m.id}>
            <button className={`check ${done ? "on" : ""}`} onClick={() => toggleTask(m)} aria-label={t("done")}>{done ? "✓" : ""}</button>
            <div className="cover"><span className="flag">{flagOf(m.lang)}</span><small>{m.title}</small></div>
            <div className="grow">
              <div style={{ fontWeight: 700 }}>{m.title}</div>
              <div className="muted nowrap">{m.current + 1}〜{to}{unitLabel(m.unit, lang)}{est ? ` · ${fmtMin(est, t)}` : ""}</div>
            </div>
            <button className="icon-btn" onClick={() => setRecordMat({ m, minutes: est ?? 1 })} aria-label={t("manualRecord")}>✎</button>
            <button className="play" onClick={() => startFocus(m)} aria-label={t("start")}>▶</button>
          </div>
        );
      })}
      <div className="row" style={{ marginTop: 22 }}>
        <h2 className="grow" style={{ margin: 0 }}>{t("todo")}</h2>
        <button className="icon-btn" onClick={() => setShowAdd(!showAdd)} aria-label={t("add")}>＋</button>
      </div>
      {showAdd && (
        <div className="card">
          <div className="field"><input className="input" value={todoTitle} maxLength={100}
            onChange={(e) => setTodoTitle(e.target.value)} placeholder={t("title")} /></div>
          <div className="chips">
            {(["today", "tomorrow", "date", "period"] as const).map((k) => (
              <button key={k} className={`chip ${todoKind === k ? "on" : ""}`} onClick={() => setTodoKind(k)}>
                {k === "today" ? t("todayOnly") : k === "tomorrow" ? t("tomorrow") : k === "date" ? t("date") : t("period")}
              </button>
            ))}
          </div>
          {(todoKind === "date" || todoKind === "period") && (
            <div className="row">
              <input className="input" type="date" value={todoDate} onChange={(e) => setTodoDate(e.target.value)} />
              {todoKind === "period" && <>
                <span>〜</span>
                <input className="input" type="date" value={todoEnd} onChange={(e) => setTodoEnd(e.target.value)} />
              </>}
            </div>
          )}
          <button className="btn btn-block" style={{ marginTop: 12 }} disabled={busy || !todoTitle.trim()} onClick={addTodo}>{t("add")}</button>
        </div>
      )}
      {visibleTodos.map((td) => {
        const done = (td.doneDates ?? []).includes(today);
        return (
          <div className="card row" key={td.id}>
            <button className={`check ${done ? "on" : ""}`} aria-label={t("done")} onClick={async () => {
              await updateDoc(doc(db, `users/${user.uid}/todos/${td.id}`), {
                doneDates: done ? (td.doneDates ?? []).filter((d) => d !== today) : [...(td.doneDates ?? []), today],
              });
            }}>{done ? "✓" : ""}</button>
            <span className="grow" style={{ textDecoration: done ? "line-through" : "none" }}>{td.title}</span>
            <button className="icon-btn" aria-label={t("delete")}
              onClick={() => deleteDoc(doc(db, `users/${user.uid}/todos/${td.id}`))}>✕</button>
          </div>
        );
      })}
      <CalendarCard t={t} lang={lang} today={today} logs={logs} todos={todos} tasks={tasks} />
    </div>
  );
}

function CalendarCard({ t, lang, today, logs, todos, tasks }: {
  t: T; lang: string; today: string; logs: Log[]; todos: Todo[];
  tasks: { m: Material; quota: number }[];
}) {
  const [cursor, setCursor] = useState(today.slice(0, 7));
  const [sel, setSel] = useState(today);
  const [y, mo] = cursor.split("-").map(Number);
  const first = new Date(y, mo - 1, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(y, mo, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => dateKey(new Date(y, mo - 1, i + 1))),
  ];
  const dowFmt = new Intl.DateTimeFormat(lang, { weekday: "narrow" });
  const dows = Array.from({ length: 7 }, (_, i) => dowFmt.format(new Date(2024, 0, 1 + i)));
  const dotsFor = (key: string) => {
    const dots: string[] = [];
    const dow = new Date(key + "T12:00:00").getDay();
    if (tasks.some(({ m }) => !m.weekdays?.length || m.weekdays.includes(dow))) dots.push("#3d8fd1");
    const reviewDays = logs.filter((l) => l.date < key).some((l) => [1, 3, 7].includes(
      Math.round((new Date(key).getTime() - new Date(l.date).getTime()) / 86400000)));
    if (reviewDays && tasks.some(({ m }) => m.review)) dots.push("#2fae72");
    if (todos.some((td) => td.date === key || ((td.start ?? "") <= key && key <= (td.end ?? "")))) dots.push("#8b5cf6");
    if (logs.some((l) => l.date === key)) dots.push("#9ca3af");
    return dots;
  };
  const move = (n: number) => {
    const d = new Date(y, mo - 1 + n, 1);
    setCursor(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  };
  const selLogs = logs.filter((l) => l.date === sel);
  const selTodos = todos.filter((td) => td.date === sel || ((td.start ?? "") <= sel && sel <= (td.end ?? "")));
  return (
    <div className="card" style={{ marginTop: 22 }}>
      <div className="row">
        <button className="icon-btn" onClick={() => move(-1)} aria-label={t("prev")}>‹</button>
        <div className="grow" style={{ textAlign: "center", fontWeight: 800, fontSize: 18 }}>
          {new Intl.DateTimeFormat(lang, { year: "numeric", month: "long" }).format(first)}
        </div>
        <button className="icon-btn" onClick={() => move(1)} aria-label={t("next")}>›</button>
      </div>
      <div className="cal">
        {dows.map((d, i) => <div className="dow" key={i}>{d}</div>)}
        {cells.map((key, i) => key === null ? <div key={i} /> : (
          <button key={key} className={`day ${key === today ? "today" : ""} ${key === sel ? "sel" : ""}`}
            onClick={() => setSel(key)}>
            {Number(key.slice(8))}
            <span className="dots">{dotsFor(key).map((c, j) => <span className="dot" key={j} style={{ background: c }} />)}</span>
          </button>
        ))}
      </div>
      <div className="muted" style={{ marginTop: 8 }}>
        {new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", weekday: "short" }).format(new Date(sel + "T12:00:00"))}
      </div>
      {selLogs.map((l) => (
        <div className="row" key={l.id} style={{ padding: "6px 0" }}>
          <span>{flagOf(l.lang)}</span><span className="grow">{l.title}</span>
          <span className="muted nowrap">{l.amount}{unitLabel(l.unit, lang)} · {fmtMin(l.minutes, t)}</span>
        </div>
      ))}
      {selTodos.map((td) => <div key={td.id} style={{ padding: "6px 0" }}>🟣 {td.title}</div>)}
      {selLogs.length === 0 && selTodos.length === 0 && <div className="muted">{t("noRecords")}</div>}
    </div>
  );
}

function MaterialsTab({ t, lang, materials, vocab, user, pace, startFocus, setRecordMat, logs, todos, busy, setBusy, setMsg }: {
  t: T; lang: string; materials: Material[]; vocab?: Material; user: User;
  pace: (m: Material) => number | null; startFocus: (m: Material | null) => void;
  setRecordMat: (r: { m: Material; minutes: number }) => void;
  logs: Log[]; todos: Todo[]; busy: boolean; setBusy: (b: boolean) => void; setMsg: (s: string) => void;
}) {
  const [status, setStatus] = useState<"studying" | "paused" | "finished" | "all">("studying");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [adding, setAdding] = useState(false);
  const [detail, setDetail] = useState<Material | null>(null);
  const [reordering, setReordering] = useState(false);
  const today = todayKey();
  const list = materials.filter((m) => m.kind !== "vocab")
    .filter((m) => status === "all" || m.status === status)
    .filter((m) => !search || m.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.createdAt ?? 0) - (b.createdAt ?? 0));
  const groups = useMemo(() => {
    const map = new Map<string, Material[]>();
    list.forEach((m) => { const a = map.get(m.lang) ?? []; a.push(m); map.set(m.lang, a); });
    return [...map.entries()];
  }, [list]);
  const move = async (m: Material, dir: number) => {
    const idx = list.findIndex((x) => x.id === m.id);
    const other = list[idx + dir]; if (!other) return;
    const batch = writeBatch(db);
    batch.update(doc(db, `users/${user.uid}/materials/${m.id}`), { order: other.order ?? idx + dir });
    batch.update(doc(db, `users/${user.uid}/materials/${other.id}`), { order: m.order ?? idx });
    await batch.commit();
  };
  const detailLive = detail ? materials.find((m) => m.id === detail.id) ?? detail : null;
  return (
    <div>
      <div className="row">
        <h1 className="grow">{t("materials")}</h1>
        <button className="icon-btn" onClick={() => setShowSearch(!showSearch)} aria-label={t("search")}>🔍</button>
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label="…">…</button>
        <button className="icon-btn" onClick={() => setAdding(true)} aria-label={t("add")}>＋</button>
      </div>
      {showSearch && <div className="field"><input className="input" value={search} autoFocus
        placeholder={t("search")} onChange={(e) => setSearch(e.target.value)} /></div>}
      {/* vocabulary: same shape as other materials, always at the top */}
      <div className="card row">
        <div className="cover"><span className="flag">🔤</span><small>{t("vocab")}</small></div>
        <div className="grow">
          <div style={{ fontWeight: 700 }}>{t("vocab")}</div>
          <div className="muted nowrap">
            {t("today")} {vocab?.dailyAmount ?? 50}{unitLabel("word", lang)} · {t("continueFrom")}
            {vocab ? ` ${(vocab.current ?? 0) + 1}〜` : ""}
          </div>
        </div>
        <button className="play" onClick={() => startFocus(vocab ?? null)} aria-label={t("start")}>▶</button>
      </div>
      <div className="chips">
        {(["studying", "paused", "finished", "all"] as const).map((s) => (
          <button key={s} className={`chip ${status === s ? "on" : ""}`} onClick={() => setStatus(s)}>{t(s)}</button>
        ))}
      </div>
      {list.length === 0 && <div className="card muted">{t("materialsEmpty")}</div>}
      {reordering ? (
        list.map((m) => (
          <div className="card row" key={m.id}>
            <span className="flag">{flagOf(m.lang)}</span>
            <span className="grow">{m.title}</span>
            <button className="icon-btn" onClick={() => move(m, -1)}>↑</button>
            <button className="icon-btn" onClick={() => move(m, 1)}>↓</button>
          </div>
        ))
      ) : groups.map(([code, items]) => (
        <div key={code}>
          <h2>{flagOf(code)} {langName(code, lang)}</h2>
          <div className="grid">
            {items.map((m) => (
              <button className="cell" key={m.id} onClick={() => setDetail(m)}>
                <div className="cover"><span className="flag">{flagOf(m.lang)}</span><small>{m.title}</small></div>
                <span>{m.title}</span>
                <small className="muted nowrap">{m.current}/{m.total}{unitLabel(m.unit, lang)}</small>
              </button>
            ))}
          </div>
        </div>
      ))}
      {menu && (
        <Sheet onClose={() => setMenu(false)}>
          <button className="menu-item" onClick={() => { setReordering(!reordering); setMenu(false); }}>
            {t("reorder")}<span>{reordering ? "✓" : ""}</span></button>
          <ImportExport t={t} user={user} materials={materials} logs={logs} todos={todos}
            busy={busy} setBusy={setBusy} setMsg={setMsg} />
        </Sheet>
      )}
      {adding && <MaterialForm t={t} lang={lang} user={user} busy={busy} setBusy={setBusy}
        onClose={() => setAdding(false)} />}
      {detailLive && (
        <MaterialDetail m={detailLive} t={t} lang={lang} user={user} pace={pace}
          busy={busy} setBusy={setBusy} onClose={() => setDetail(null)}
          startFocus={(m) => { setDetail(null); startFocus(m); }}
          setRecordMat={(r) => { setDetail(null); setRecordMat(r); }} />
      )}
      <span className="muted">{today}</span>
    </div>
  );
}

function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function MaterialForm({ t, lang, user, initial, busy, setBusy, onClose }: {
  t: T; lang: string; user: User; initial?: Material;
  busy: boolean; setBusy: (b: boolean) => void; onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [mLang, setMLang] = useState(initial?.lang ?? "en");
  const [unit, setUnit] = useState(initial?.unit ?? "page");
  const [current, setCurrent] = useState(initial?.current ?? 0);
  const [total, setTotal] = useState(initial?.total ?? 100);
  const [finishDate, setFinishDate] = useState(initial?.finishDate ?? "");
  const [dailyAmount, setDailyAmount] = useState(initial?.dailyAmount ?? 0);
  const [status, setStatus] = useState<Status>(initial?.status ?? "studying");
  const [weekdays, setWeekdays] = useState<number[]>(initial?.weekdays ?? [0, 1, 2, 3, 4, 5, 6]);
  const [review, setReview] = useState(initial?.review ?? false);
  const dowFmt = new Intl.DateTimeFormat(lang, { weekday: "narrow" });
  const save = async () => {
    if (!title.trim() || busy) return; setBusy(true);
    try {
      const data = {
        title: title.trim(), lang: mLang, unit, current: Number(current) || 0,
        total: Number(total) || 0, finishDate: finishDate || "", dailyAmount: Number(dailyAmount) || 0,
        status, weekdays, review,
      };
      if (initial) await updateDoc(doc(db, `users/${user.uid}/materials/${initial.id}`), data);
      else await addDoc(collection(db, `users/${user.uid}/materials`),
        { ...data, kind: "book", round: 1, order: Date.now(), doneDates: [], createdAt: Date.now() });
      onClose();
    } finally { setBusy(false); }
  };
  return (
    <Sheet onClose={onClose}>
      <div className="row"><h2 className="grow" style={{ margin: 0 }}>{initial ? t("edit") : t("add")}</h2>
        <button className="icon-btn" onClick={onClose}>✕</button></div>
      <div className="field" style={{ marginTop: 14 }}><label>{t("title")}</label>
        <input className="input" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="field"><label>{t("language")}</label>
        <select className="input" value={mLang} onChange={(e) => setMLang(e.target.value)}>
          {TARGET_LANGS.map(([code, flag]) => (
            <option key={code} value={code}>{flag} {langName(code, lang)}</option>))}
        </select></div>
      <div className="row">
        <div className="field grow"><label>{t("current")}</label>
          <input className="input" type="number" min={0} value={current} onChange={(e) => setCurrent(Number(e.target.value) || 0)} /></div>
        <div className="field grow"><label>{t("total")}</label>
          <input className="input" type="number" min={0} value={total} onChange={(e) => setTotal(Number(e.target.value) || 0)} /></div>
        <div className="field grow"><label>{t("unit")}</label>
          <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {UNITS.map((u) => <option key={u} value={u}>{unitLabel(u, lang)}</option>)}
          </select></div>
      </div>
      <div className="row">
        <div className="field grow"><label>{t("finishDate")}</label>
          <input className="input" type="date" value={finishDate} onChange={(e) => setFinishDate(e.target.value)} /></div>
        <div className="field grow"><label>{t("dailyAmount")}</label>
          <input className="input" type="number" min={0} value={dailyAmount}
            onChange={(e) => setDailyAmount(Number(e.target.value) || 0)} /></div>
      </div>
      <div className="field"><label>{t("weekdays")}</label>
        <div className="chips">
          {[1, 2, 3, 4, 5, 6, 0].map((d) => (
            <button key={d} className={`chip ${weekdays.includes(d) ? "on" : ""}`}
              onClick={() => setWeekdays(weekdays.includes(d) ? weekdays.filter((x) => x !== d) : [...weekdays, d])}>
              {dowFmt.format(new Date(2024, 0, d))}
            </button>
          ))}
        </div></div>
      <div className="field"><label>{t("status")}</label>
        <div className="seg">
          {(["studying", "paused", "finished"] as const).map((s) => (
            <button key={s} className={status === s ? "on" : ""} onClick={() => setStatus(s)}>{t(s)}</button>
          ))}
        </div></div>
      <label className="row" style={{ marginBottom: 16 }}>
        <input type="checkbox" checked={review} onChange={(e) => setReview(e.target.checked)} />
        <span>{t("review")}</span>
      </label>
      <button className="btn btn-block" disabled={busy || !title.trim()} onClick={save}>{t("save")}</button>
    </Sheet>
  );
}

function MaterialDetail({ m, t, lang, user, pace, busy, setBusy, onClose, startFocus, setRecordMat }: {
  m: Material; t: T; lang: string; user: User; pace: (m: Material) => number | null;
  busy: boolean; setBusy: (b: boolean) => void; onClose: () => void;
  startFocus: (m: Material) => void; setRecordMat: (r: { m: Material; minutes: number }) => void;
}) {
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const pct = m.total > 0 ? Math.min(100, Math.round((m.current / m.total) * 100)) : 0;
  const p = pace(m);
  const remainMin = p != null && m.total > m.current ? Math.round(p * (m.total - m.current)) : null;
  const quota = dailyQuota(m, todayKey());
  const patch = async (data: Record<string, unknown>) =>
    updateDoc(doc(db, `users/${user.uid}/materials/${m.id}`), data);
  if (editing) return <MaterialForm t={t} lang={lang} user={user} initial={m} busy={busy}
    setBusy={setBusy} onClose={() => { setEditing(false); onClose(); }} />;
  return (
    <Sheet onClose={onClose}>
      <div className="row">
        <div className="cover" style={{ width: 72, height: 92 }}>
          <span className="flag">{flagOf(m.lang)}</span><small>{m.title}</small>
        </div>
        <div className="grow">
          <h2 style={{ margin: "0 0 4px" }}>{m.title}</h2>
          <div className="muted">{flagOf(m.lang)} {langName(m.lang, lang)}{(m.round ?? 1) > 1 ? ` · ${m.round}` : ""}</div>
          <div style={{ fontSize: 26, fontWeight: 800 }} className="nowrap">
            {m.current}/{m.total}{unitLabel(m.unit, lang)} · {pct}%
          </div>
        </div>
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label="…">…</button>
        <button className="icon-btn" onClick={onClose} aria-label={t("close")}>✕</button>
      </div>
      <div className="bar" style={{ margin: "16px 0" }}><i style={{ width: `${pct}%` }} /></div>
      <div className="stat-grid">
        <div className="stat"><span className="muted">{t("remaining")}</span>
          <b>{remainMin != null ? fmtMin(remainMin, t) : t("measuring")}</b></div>
        <div className="stat"><span className="muted">{t("today")}</span>
          <b>{quota}{unitLabel(m.unit, lang)}</b></div>
        <div className="stat"><span className="muted">{t("finishDate")}</span>
          <b style={{ fontSize: 16 }}>{m.finishDate || "—"}</b></div>
      </div>
      <button className="btn btn-block" style={{ marginTop: 18, padding: 17, fontSize: 17 }}
        onClick={() => startFocus(m)}>▶ {t("start")}</button>
      {menu && (
        <Sheet onClose={() => setMenu(false)}>
          <button className="menu-item" onClick={() => setRecordMat({ m, minutes: 1 })}>{t("manualRecord")}</button>
          <button className="menu-item" onClick={() => { setMenu(false); setEditing(true); }}>{t("edit")} / {t("plan")}</button>
          {m.status !== "paused" && <button className="menu-item" onClick={async () => { await patch({ status: "paused" }); setMenu(false); }}>{t("pause")}</button>}
          {m.status === "paused" && <button className="menu-item" onClick={async () => { await patch({ status: "studying" }); setMenu(false); }}>{t("resume")}</button>}
          <button className="menu-item" onClick={async () => { await patch({ status: "finished" }); setMenu(false); }}>{t("markComplete")}</button>
          {pct >= 100 && (
            <button className="menu-item" onClick={async () => {
              await patch({ current: 0, status: "studying", round: (m.round ?? 1) + 1, doneDates: [] });
              setMenu(false);
            }}>{t("again")}</button>
          )}
          <button className="menu-item danger" onClick={async () => {
            if (!window.confirm(t("confirmDelete"))) return;
            await deleteDoc(doc(db, `users/${user.uid}/materials/${m.id}`)); onClose();
          }}>{t("delete")}</button>
          <button className="menu-item" onClick={() => setMenu(false)}>{t("cancel")}</button>
        </Sheet>
      )}
    </Sheet>
  );
}

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

function ImportExport({ t, user, materials, logs, todos, busy, setBusy, setMsg }: {
  t: T; user: User; materials: Material[]; logs: Log[]; todos: Todo[];
  busy: boolean; setBusy: (b: boolean) => void; setMsg: (s: string) => void;
}) {
  const [preview, setPreview] = useState<{ mats: Partial<Material>[]; raw: string } | null>(null);
  const [backedUp, setBackedUp] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const backup = () => {
    download(`global-study-room-backup-${todayKey()}.json`,
      JSON.stringify({ exportedAt: new Date().toISOString(), materials, logs, todos }, null, 2));
    setBackedUp(true);
  };
  const onFile = async (f: File) => {
    const text = await f.text();
    let mats: Partial<Material>[] = [];
    try {
      if (f.name.toLowerCase().endsWith(".csv")) {
        const lines = text.split(/\r?\n/).filter(Boolean);
        const head = lines[0].toLowerCase();
        const start = head.includes("title") ? 1 : 0;
        mats = lines.slice(start).map((line) => {
          const [title, lang, total, current] = line.split(",").map((x) => x.trim());
          return { title, lang: lang || "en", total: Number(total) || 0, current: Number(current) || 0, unit: "page", status: "studying" as Status };
        }).filter((m) => m.title);
      } else {
        const data = JSON.parse(text);
        const arr = Array.isArray(data) ? data : data.materials ?? [];
        mats = arr.filter((m: Partial<Material>) => m && m.title);
      }
    } catch { setMsg("⚠ JSON / CSV"); return; }
    setPreview({ mats, raw: text });
  };
  const apply = async (replace: boolean) => {
    if (!preview || busy) return;
    if (replace && !backedUp) { setMsg(t("backupFirst")); return; }
    setBusy(true);
    try {
      const batch = writeBatch(db);
      if (replace) materials.forEach((m) => batch.delete(doc(db, `users/${user.uid}/materials/${m.id}`)));
      preview.mats.slice(0, 400).forEach((m, i) => {
        const ref = doc(collection(db, `users/${user.uid}/materials`));
        batch.set(ref, {
          title: String(m.title).slice(0, 120), lang: m.lang || "en", unit: m.unit || "page",
          current: Number(m.current) || 0, total: Number(m.total) || 0,
          status: m.status || "studying", finishDate: m.finishDate || "",
          dailyAmount: Number(m.dailyAmount) || 0, weekdays: m.weekdays ?? [0, 1, 2, 3, 4, 5, 6],
          kind: m.kind === "vocab" ? "vocab" : "book", round: m.round ?? 1,
          order: Date.now() + i, doneDates: [], createdAt: Date.now(),
        });
      });
      await batch.commit();
      setMsg(`✓ ${preview.mats.length}`);
      setPreview(null);
    } finally { setBusy(false); }
  };
  return (
    <div style={{ marginTop: 10 }}>
      <button className="menu-item" onClick={backup}>{t("backup")} / {t("exportData")}<span>⬇</span></button>
      <button className="menu-item" onClick={() => fileRef.current?.click()}>{t("importData")} / {t("restore")}<span>⬆</span></button>
      <input ref={fileRef} type="file" accept=".json,.csv,application/json,text/csv" hidden
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
      {preview && (
        <div className="card" style={{ marginTop: 12 }}>
          <div style={{ fontWeight: 700 }}>{t("preview")}: {preview.mats.length} {t("materials")}</div>
          <div className="muted" style={{ margin: "6px 0" }}>
            {preview.mats.slice(0, 5).map((m) => m.title).join(" / ")}{preview.mats.length > 5 ? " …" : ""}
          </div>
          <div className="row">
            <button className="btn grow" disabled={busy} onClick={() => apply(false)}>{t("addAsNew")}</button>
            <button className="btn btn-danger grow" disabled={busy} onClick={() => apply(true)}>{t("replaceAll")}</button>
          </div>
          {!backedUp && <div className="muted" style={{ marginTop: 8 }}>{t("backupFirst")}</div>}
        </div>
      )}
    </div>
  );
}

function ReportTab({ t, lang, logs, today }: { t: T; lang: string; logs: Log[]; today: string }) {
  const [mode, setMode] = useState<"day" | "week" | "month">("week");
  const [offset, setOffset] = useState(0);
  const range = useMemo(() => {
    if (mode === "day") { const d = addDays(today, offset); return { from: d, to: d }; }
    if (mode === "week") {
      const dow = (new Date(today + "T12:00:00").getDay() + 6) % 7;
      const monday = addDays(today, -dow + offset * 7);
      return { from: monday, to: addDays(monday, 6) };
    }
    const d = new Date(today + "T12:00:00");
    const first = new Date(d.getFullYear(), d.getMonth() + offset, 1);
    const last = new Date(d.getFullYear(), d.getMonth() + offset + 1, 0);
    return { from: dateKey(first), to: dateKey(last) };
  }, [mode, offset, today]);
  const inRange = logs.filter((l) => range.from <= l.date && l.date <= range.to);
  const sum = (arr: Log[]) => arr.reduce((s, l) => s + l.minutes, 0);
  const todayMin = sum(logs.filter((l) => l.date === today));
  const weekFrom = addDays(today, -6);
  const langMap = new Map<string, number>();
  logs.filter((l) => l.date === today).forEach((l) => langMap.set(l.lang, (langMap.get(l.lang) ?? 0) + l.minutes));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(range.to > today ? today : range.to, i - 6);
    return { key, min: sum(logs.filter((l) => l.date === key)) };
  });
  const maxBar = Math.max(1, ...last7.map((d) => d.min));
  const breakdown = useMemo(() => {
    const map = new Map<string, { title: string; lang: string; unit: string; min: number; amount: number; todayMin: number }>();
    inRange.forEach((l) => {
      const cur = map.get(l.materialId) ?? { title: l.title, lang: l.lang, unit: l.unit, min: 0, amount: 0, todayMin: 0 };
      cur.min += l.minutes; cur.amount += l.amount;
      if (l.date === today) cur.todayMin += l.minutes;
      map.set(l.materialId, cur);
    });
    return [...map.values()].sort((a, b) => b.min - a.min);
  }, [inRange, today]);
  const dowFmt = new Intl.DateTimeFormat(lang, { weekday: "narrow" });
  return (
    <div>
      <h1>{t("report")}</h1>
      <div className="card" style={{ textAlign: "center" }}>
        <div className="muted">{t("today")}</div>
        <div className="big">{fmtMin(todayMin, t)}</div>
        <div style={{ fontWeight: 700, marginTop: 6 }} className="nowrap">
          {t("today")} {langMap.size} {t("language")}
        </div>
        <div className="row" style={{ flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
          {[...langMap.entries()].map(([code, min]) => (
            <span key={code} className="chip nowrap">{flagOf(code)} {langName(code, lang)} {fmtMin(min, t)}</span>
          ))}
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat"><span className="muted">{t("week")}</span>
          <b>{fmtMin(sum(logs.filter((l) => weekFrom <= l.date && l.date <= today)), t)}</b></div>
        <div className="stat"><span className="muted">{t("month")}</span>
          <b>{fmtMin(sum(logs.filter((l) => l.date.slice(0, 7) === today.slice(0, 7))), t)}</b></div>
        <div className="stat"><span className="muted">{t("cumulative")}</span>
          <b>{fmtMin(sum(logs), t)}</b></div>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <div className="chart">
          {last7.map((d) => (
            <div className="col" key={d.key}>
              <small>{d.min ? fmtMin(d.min, t) : ""}</small>
              <div className="colbar" style={{ height: `${Math.max(3, (d.min / maxBar) * 82)}%` }} />
              <small>{Number(d.key.slice(8))} {dowFmt.format(new Date(d.key + "T12:00:00"))}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="row" style={{ margin: "16px 0 10px" }}>
        <div className="seg grow">
          {(["day", "week", "month"] as const).map((m) => (
            <button key={m} className={mode === m ? "on" : ""} onClick={() => { setMode(m); setOffset(0); }}>{t(m)}</button>
          ))}
        </div>
        <button className="icon-btn" onClick={() => setOffset(offset - 1)} aria-label={t("prev")}>‹</button>
        <button className="icon-btn" onClick={() => setOffset(Math.min(0, offset + 1))} aria-label={t("next")}>›</button>
      </div>
      <div className="muted nowrap" style={{ marginBottom: 10 }}>{range.from} 〜 {range.to} · {fmtMin(sum(inRange), t)}</div>
      <h2>{t("breakdown")}</h2>
      {breakdown.length === 0 && <div className="card muted">{t("noRecords")}</div>}
      {breakdown.map((b, i) => (
        <div className="card row" key={i}>
          <span className="flag">{flagOf(b.lang)}</span>
          <div className="grow">
            <div style={{ fontWeight: 700 }}>{b.title}</div>
            <div className="muted nowrap">{t("today")} {fmtMin(b.todayMin, t)} · {b.amount}{unitLabel(b.unit, lang)}</div>
          </div>
          <b className="nowrap">{fmtMin(b.min, t)}</b>
        </div>
      ))}
    </div>
  );
}

function RoomsTab({ t, lang, user, profile }: { t: T; lang: string; user: User; profile: Profile }) {
  const [publicLogs, setPublicLogs] = useState<PublicLog[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [joined, setJoined] = useState<Set<string>>(new Set());
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [comments, setComments] = useState<{ id: string; ownerName: string; text: string }[]>([]);
  const [commentText, setCommentText] = useState("");
  const [creating, setCreating] = useState(false);
  const [roomName, setRoomName] = useState(""); const [roomComment, setRoomComment] = useState("");
  const [roomPeriod, setRoomPeriod] = useState("long");
  const [countryQ, setCountryQ] = useState("");
  const today = todayKey();

  useEffect(() => {
    const u1 = onSnapshot(query(collection(db, "publicLogs"), orderBy("createdAt", "desc"), limit(50)), (s) =>
      setPublicLogs(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PublicLog, "id">) }))));
    const u2 = onSnapshot(query(collection(db, "rooms"), orderBy("createdAt", "desc"), limit(100)), (s) =>
      setRooms(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Room, "id">) }))));
    return () => { u1(); u2(); };
  }, []);
  useEffect(() => {
    publicLogs.forEach(async (l) => {
      try {
        const c = await getCountFromServer(collection(db, `publicLogs/${l.id}/likes`));
        setLikeCounts((prev) => ({ ...prev, [l.id]: c.data().count }));
        const mine = await getDoc(doc(db, `publicLogs/${l.id}/likes/${user.uid}`));
        if (mine.exists()) setLiked((prev) => new Set(prev).add(l.id));
      } catch { /* ignore */ }
    });
  }, [publicLogs, user.uid]);
  useEffect(() => {
    (async () => {
      const found = new Set<string>();
      for (const r of rooms) {
        try {
          const m = await getDoc(doc(db, `rooms/${r.id}/members/${user.uid}`));
          if (m.exists()) {
            found.add(r.id);
            const seed = SEED_ROOMS.find((x) => x.name === r.name);
            if (seed) found.add(seed.id);
          }
        } catch { /* ignore */ }
      }
      if (found.size) setJoined(found);
    })();
  }, [rooms, user.uid]);
  const visibleRooms = [
    ...SEED_ROOMS,
    ...rooms.filter((r) => r.period !== "today" || r.day === today),
  ];
  const toggleJoin = async (room: Room) => {
    const isIn = joined.has(room.id);
    let roomId = room.id;
    if (room.id.startsWith("seed-")) {
      const existing = rooms.find((r) => r.name === room.name);
      if (existing) roomId = existing.id;
      else {
        const ref = await addDoc(collection(db, "rooms"), {
          name: room.name, comment: room.comment ?? "", period: "long",
          ownerId: user.uid, createdAt: Date.now(),
        });
        roomId = ref.id;
      }
    }
    if (isIn) await deleteDoc(doc(db, `rooms/${roomId}/members/${user.uid}`));
    else await setDoc(doc(db, `rooms/${roomId}/members/${user.uid}`),
      { name: profile.name || "Learner", country: profile.country, joinedAt: Date.now() });
    setJoined((prev) => { const n = new Set(prev); if (isIn) n.delete(room.id); else n.add(room.id); return n; });
  };
  const toggleLike = async (l: PublicLog) => {
    const ref = doc(db, `publicLogs/${l.id}/likes/${user.uid}`);
    if (liked.has(l.id)) {
      await deleteDoc(ref);
      setLiked((p) => { const n = new Set(p); n.delete(l.id); return n; });
      setLikeCounts((p) => ({ ...p, [l.id]: Math.max(0, (p[l.id] ?? 1) - 1) }));
    } else {
      await setDoc(ref, { at: Date.now() });
      setLiked((p) => new Set(p).add(l.id));
      setLikeCounts((p) => ({ ...p, [l.id]: (p[l.id] ?? 0) + 1 }));
    }
  };
  const loadComments = async (logId: string) => {
    setOpenComments(openComments === logId ? null : logId);
    const s = await getDocs(query(collection(db, `publicLogs/${logId}/comments`), orderBy("createdAt", "asc"), limit(50)));
    setComments(s.docs.map((d) => ({ id: d.id, ...(d.data() as { ownerName: string; text: string }) })));
  };
  const recentCountries = useMemo(() => {
    const cutoff = Date.now() - 86400000;
    const map = new Map<string, number>();
    publicLogs.filter((l) => l.createdAt >= cutoff)
      .forEach((l) => map.set(l.country || "JP", (map.get(l.country || "JP") ?? 0) + 1));
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [publicLogs]);
  const cities: [string, string][] = [
    ["JP", "Asia/Tokyo"], ["GB", "Europe/London"], ["DE", "Europe/Berlin"],
    ["US", "America/New_York"], ["BR", "America/Sao_Paulo"], ["AU", "Australia/Sydney"],
    ["CN", "Asia/Shanghai"], ["IN", "Asia/Kolkata"],
  ];
  const countryResults = countryQ
    ? COUNTRY_CODES.filter((c) => countryName(c, lang).toLowerCase().includes(countryQ.toLowerCase())
      || countryName(c, "en").toLowerCase().includes(countryQ.toLowerCase()) || c === countryQ.toUpperCase()).slice(0, 8)
    : [];
  return (
    <div>
      <h1>{t("rooms")}</h1>
      <div className="card">
        <div style={{ fontWeight: 800 }}>🌍 {t("worldNow")}</div>
        <div className="row" style={{ flexWrap: "wrap", marginTop: 10 }}>
          {recentCountries.length === 0 && <span className="muted">{t("noRecords")}</span>}
          {recentCountries.map(([code, n]) => (
            <span key={code} className="chip nowrap" style={{ boxShadow: "0 0 12px var(--button)" }}>
              {countryFlag(code)} {countryName(code, lang)} · {n}
            </span>
          ))}
        </div>
        <div className="row" style={{ flexWrap: "wrap", marginTop: 12 }}>
          {cities.map(([code, tz]) => (
            <span key={tz} className="muted nowrap">
              {countryFlag(code)} {new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZone: tz }).format(new Date())}
            </span>
          ))}
        </div>
        <div className="field" style={{ marginTop: 12, marginBottom: 0 }}>
          <input className="input" placeholder={t("searchCountry")} value={countryQ}
            onChange={(e) => setCountryQ(e.target.value)} />
        </div>
        {countryResults.map((c) => (
          <div key={c} className="row" style={{ padding: "8px 0" }}>
            <span>{countryFlag(c)}</span><span className="grow">{countryName(c, lang)}</span>
            <span className="muted">{recentCountries.find(([x]) => x === c)?.[1] ?? 0}</span>
          </div>
        ))}
      </div>
      <div className="row">
        <h2 className="grow">{t("rooms")}</h2>
        <button className="icon-btn" onClick={() => setCreating(true)} aria-label={t("createRoom")}>＋</button>
      </div>
      {visibleRooms.map((r) => (
        <div className="card row" key={r.id}>
          <span className="flag">🚪</span>
          <div className="grow">
            <div style={{ fontWeight: 700 }}>{r.name}</div>
            <div className="muted">{r.comment} · {r.period === "today" ? t("todayOnly") : t("longTerm")}</div>
          </div>
          <button className={`btn ${joined.has(r.id) ? "btn-soft" : ""}`} onClick={() => toggleJoin(r)}>
            {joined.has(r.id) ? t("leave") : t("join")}
          </button>
        </div>
      ))}
      <h2>{t("timeline")}</h2>
      {publicLogs.length === 0 && <div className="card muted">{t("noRecords")}</div>}
      {publicLogs.map((l) => (
        <div className="card" key={l.id}>
          <div className="row">
            <span>{countryFlag(l.country || "JP")}</span>
            <b className="grow">{l.ownerName}</b>
            <span className="muted nowrap">{l.date}</span>
          </div>
          <div style={{ margin: "8px 0" }}>
            {flagOf(l.lang)} {l.materialTitle} · {l.amount}{unitLabel(l.unit, lang)} · {fmtMin(l.minutes, t)}
          </div>
          {l.comment && <div className="muted">{l.comment}</div>}
          <div className="row" style={{ marginTop: 10 }}>
            <button className="chip" onClick={() => toggleLike(l)}>
              {liked.has(l.id) ? "❤️" : "🤍"} {t("like")} {likeCounts[l.id] ?? 0}
            </button>
            <button className="chip" onClick={() => loadComments(l.id)}>💬 {t("comment")}</button>
            {l.ownerId === user.uid && (
              <button className="chip" onClick={() => deleteDoc(doc(db, `publicLogs/${l.id}`))}>{t("delete")}</button>
            )}
          </div>
          {openComments === l.id && (
            <div style={{ marginTop: 12 }}>
              {comments.map((c) => <div key={c.id} style={{ padding: "4px 0" }}><b>{c.ownerName}</b> {c.text}</div>)}
              <div className="row" style={{ marginTop: 8 }}>
                <input className="input grow" value={commentText} maxLength={200} placeholder={t("comment")}
                  onChange={(e) => setCommentText(e.target.value)} />
                <button className="btn" disabled={!commentText.trim()} onClick={async () => {
                  await addDoc(collection(db, `publicLogs/${l.id}/comments`), {
                    ownerId: user.uid, ownerName: profile.name || "Learner",
                    text: commentText.trim(), createdAt: Date.now(),
                  });
                  setCommentText(""); loadComments(l.id); setOpenComments(l.id);
                }}>{t("send")}</button>
              </div>
            </div>
          )}
        </div>
      ))}
      {creating && (
        <Sheet onClose={() => setCreating(false)}>
          <h2 style={{ marginTop: 0 }}>{t("createRoom")}</h2>
          <div className="field"><label>{t("roomName")}</label>
            <input className="input" value={roomName} maxLength={60} onChange={(e) => setRoomName(e.target.value)} /></div>
          <div className="field"><label>{t("roomComment")}</label>
            <input className="input" value={roomComment} maxLength={120} onChange={(e) => setRoomComment(e.target.value)} /></div>
          <div className="seg" style={{ marginBottom: 16 }}>
            <button className={roomPeriod === "today" ? "on" : ""} onClick={() => setRoomPeriod("today")}>{t("todayOnly")}</button>
            <button className={roomPeriod === "long" ? "on" : ""} onClick={() => setRoomPeriod("long")}>{t("longTerm")}</button>
          </div>
          <button className="btn btn-block" disabled={!roomName.trim()} onClick={async () => {
            await addDoc(collection(db, "rooms"), {
              name: roomName.trim(), comment: roomComment.trim(), period: roomPeriod,
              ownerId: user.uid, day: today, createdAt: Date.now(),
            });
            setRoomName(""); setRoomComment(""); setCreating(false);
          }}>{t("createRoom")}</button>
        </Sheet>
      )}
    </div>
  );
}

function SettingsTab({ t, lang, setLang, user, profile, color, setColor, materials, logs, todos, busy, setBusy, setMsg, saveProfile }: {
  t: T; lang: string; setLang: (l: string) => void; user: User; profile: Profile;
  color: { bg: string; button: string }; setColor: (c: { bg: string; button: string }) => void;
  materials: Material[]; logs: Log[]; todos: Todo[];
  busy: boolean; setBusy: (b: boolean) => void; setMsg: (s: string) => void;
  saveProfile: (p: Profile) => Promise<void>;
}) {
  const [p, setP] = useState(profile);
  useEffect(() => setP(profile), [profile]);
  const [preview, setPreview] = useState(color);
  const [target, setTarget] = useState<"bg" | "button">("bg");
  const [hsl, setHsl] = useState({ h: 340, s: 70, l: 95 });
  const [countryQ, setCountryQ] = useState("");
  const applyPreview = (c: { bg: string; button: string }) => { setPreview(c); applyColor(c.bg, c.button); };
  const slider = (key: "h" | "s" | "l", value: number) => {
    const next = { ...hsl, [key]: value }; setHsl(next);
    const c = `hsl(${next.h}, ${next.s}%, ${next.l}%)`;
    applyPreview(target === "bg" ? { ...preview, bg: c } : { ...preview, button: c });
  };
  const countries = COUNTRY_CODES
    .map((c) => ({ c, name: countryName(c, lang) }))
    .filter(({ c, name }) => !countryQ || name.toLowerCase().includes(countryQ.toLowerCase())
      || countryName(c, "en").toLowerCase().includes(countryQ.toLowerCase()) || c === countryQ.toUpperCase())
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  return (
    <div>
      <h1>{t("settings")}</h1>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t("profile")}</h2>
        <div className="field"><label>{t("name")}</label>
          <input className="input" value={p.name} maxLength={40} onChange={(e) => setP({ ...p, name: e.target.value })} /></div>
        <div className="field"><label>{t("country")} {countryFlag(p.country)}</label>
          <input className="input" placeholder={t("searchCountry")} value={countryQ}
            onChange={(e) => setCountryQ(e.target.value)} style={{ marginBottom: 8 }} />
          <select className="input" value={p.country} onChange={(e) => setP({ ...p, country: e.target.value })}>
            {countries.map(({ c, name }) => <option key={c} value={c}>{countryFlag(c)} {name}</option>)}
          </select></div>
        <div className="field"><label>{t("commentHint")}</label>
          <textarea className="input" value={p.comment} maxLength={200} onChange={(e) => setP({ ...p, comment: e.target.value })} /></div>
        <div className="field"><label>{t("goalHint")}</label>
          <input className="input" value={p.goal} maxLength={120} onChange={(e) => setP({ ...p, goal: e.target.value })} /></div>
        <button className="btn btn-block" disabled={busy} onClick={async () => {
          setBusy(true); try { await saveProfile(p); setMsg(`✓ ${t("save")}`); } finally { setBusy(false); }
        }}>{t("save")}</button>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t("language")}</h2>
        <select className="input" value={lang} onChange={(e) => setLang(e.target.value)}>
          {UI_LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t("appColor")}</h2>
        <div className="swatches">
          {THEMES.map((th) => (
            <button key={th.name} className={`swatch ${preview.button === th.button && preview.bg === th.bg ? "on" : ""}`}
              style={{ background: `linear-gradient(135deg, ${th.bg} 50%, ${th.button} 50%)` }}
              aria-label={th.name} title={th.name}
              onClick={() => applyPreview({ bg: th.bg, button: th.button })} />
          ))}
        </div>
        <div className="seg" style={{ margin: "18px 0 12px" }}>
          <button className={target === "bg" ? "on" : ""} onClick={() => { setTarget("bg"); setHsl({ ...hsl, l: 95 }); }}>{t("background")}</button>
          <button className={target === "button" ? "on" : ""} onClick={() => { setTarget("button"); setHsl({ ...hsl, l: 55 }); }}>{t("button")}</button>
        </div>
        {(["h", "s", "l"] as const).map((k) => (
          <input key={k} type="range" min={0} max={k === "h" ? 360 : 100} value={hsl[k]}
            onChange={(e) => slider(k, Number(e.target.value))} aria-label={k} />
        ))}
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn grow" onClick={() => { setColor(preview); setMsg(`✓ ${t("useColor")}`); }}>{t("useColor")}</button>
          <button className="btn btn-soft grow" onClick={() => applyPreview(color)}>{t("revert")}</button>
        </div>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{t("backup")}</h2>
        <ImportExport t={t} user={user} materials={materials} logs={logs} todos={todos}
          busy={busy} setBusy={setBusy} setMsg={setMsg} />
      </div>
      <div className="card">
        <button className="btn btn-soft btn-block" onClick={async () => {
          const text = `Global Study Room — ${t("tagline")}\n${window.location.origin}`;
          try { await navigator.clipboard.writeText(text); setMsg(`✓ ${t("copied")}`); }
          catch { setMsg(text); }
        }}>✉️ {t("invite")} · {t("copy")}</button>
        <button className="btn btn-block" style={{ marginTop: 12 }} onClick={() => signOut(auth)}>{t("logout")}</button>
        <div className="muted" style={{ marginTop: 10, textAlign: "center" }}>{user.email}</div>
      </div>
    </div>
  );
}
