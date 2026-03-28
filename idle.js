// ─── idle.js — shared utilities ───────────────────────────────────────────

const DB_KEY = 'idle_data';

// ── Data helpers ──────────────────────────────────────────────────────────

function getData() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY)) || { name: null, sessions: [] };
  } catch {
    return { name: null, sessions: [] };
  }
}

function saveData(data) {
  localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function addSession(session) {
  const data = getData();
  data.sessions.push(session);
  saveData(data);
}

function getName() {
  return getData().name;
}

function setName(name) {
  const data = getData();
  data.name = name.trim();
  saveData(data);
}

// ── Time helpers ──────────────────────────────────────────────────────────

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

function formatHours(seconds) {
  const h = seconds / 3600;
  if (h < 1) return `${Math.round(h * 60)}m`;
  return `${h.toFixed(1)}h`;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getLastSession() {
  const { sessions } = getData();
  if (!sessions.length) return null;
  return sessions[sessions.length - 1];
}

function getTodaySessions() {
  const today = todayKey();
  return getData().sessions.filter(s => s.date === today);
}

function getTotalToday() {
  return getTodaySessions().reduce((sum, s) => sum + (s.duration || 0), 0);
}

// ── Greeting builder ──────────────────────────────────────────────────────

function buildGreeting(name) {
  const data = getData();
  const sessions = data.sessions;
  const tod = getTimeOfDay();
  const todaySessions = getTodaySessions();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = yesterday.toISOString().slice(0, 10);
  const readYesterday = sessions.some(s => s.date === yKey);
  const totalSessions = sessions.length;

  if (todaySessions.length > 0) {
    const todayTime = formatDuration(getTotalToday());
    return [`Welcome back, ${name}.`, `${todayTime} read today so far.`];
  }

  if (readYesterday) {
    return [`You read yesterday, ${name}.`, `Let's keep it going.`];
  }

  if (totalSessions > 10) {
    return [`Good ${tod}, ${name}.`, `${totalSessions} sessions and counting.`];
  }

  const greetings = {
    morning: [`Good morning, ${name}.`, `A quiet hour before the world wakes.`],
    afternoon: [`Good afternoon, ${name}.`, `A good time to disappear into a book.`],
    evening: [`Good evening, ${name}.`, `The perfect time to slow down.`],
  };

  return greetings[tod];
}

// ── Navigation with fade ──────────────────────────────────────────────────

function navigateTo(url) {
  document.querySelector('.page')?.classList.add('page-exit');
  setTimeout(() => { window.location.href = url; }, 380);
}

// ── Session state (for timer persistence across refresh) ──────────────────

const SESSION_KEY = 'idle_active_session';

function saveActiveSession(data) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
}

function loadActiveSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function clearActiveSession() {
  localStorage.removeItem(SESSION_KEY);
}
