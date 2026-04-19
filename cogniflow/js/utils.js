// ============================================================
// utils.js
// Shared helper functions imported by every page.
// ============================================================

// ── Toast notifications ──────────────────────────────────────
// Shows a small pop-up message in the bottom-right corner.
// type can be 'success', 'warning', 'error', or 'info'
export function showToast(message, type = 'success') {
  const icons = { success: '✅', warning: '⚠️', error: '❌', info: 'ℹ️' };

  // Create or reuse the container div that holds all toasts
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || 'ℹ️'}</span>
                     <span class="toast-message">${message}</span>`;
  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => toast.classList.add('show'));

  // Remove after 3.5 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ── Auth guard ───────────────────────────────────────────────
// Call this at the top of every protected page.
// Redirects to login if no user is signed in.
export function requireAuth(auth, callback) {
  const { onAuthStateChanged } = window._firebaseAuth || {};
  // We import this dynamically to keep the function self-contained
  import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js')
    .then(({ onAuthStateChanged }) => {
      onAuthStateChanged(auth, user => {
        if (!user) {
          window.location.href = '../index.html';
        } else {
          callback(user);
        }
      });
    });
}

// ── Date helpers ─────────────────────────────────────────────
export function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 21) return 'evening';
  return 'night';
}

export function getDayName() {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long' });
}

export function formatDate(ts) {
  const d = ts?.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatMinsToTime(secs) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0');
  const s = (secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ── Greeting ─────────────────────────────────────────────────
export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ── Rule-based analytics engine ──────────────────────────────
// Takes an array of session objects and returns an array of
// insight objects. Each insight is backed by academic literature.
export function runAnalyticsEngine(sessions) {
  if (!sessions || sessions.length < 3) return [];

  const insights = [];
  const total   = sessions.length;

  // Calculate overall average focus score
  const avgFocus = sessions.reduce((s, x) => s + x.focusScore, 0) / total;

  // Count total distractions across all sessions
  const totalDistr = sessions.reduce((s, x) => s + (x.distractionCount || 0), 0);

  // Group sessions by time of day and calculate average focus per group
  const timeGroups = { morning: [], afternoon: [], evening: [], night: [] };
  sessions.forEach(s => { if (timeGroups[s.timeOfDay]) timeGroups[s.timeOfDay].push(s.focusScore); });

  const timeAvg = {};
  Object.keys(timeGroups).forEach(t => {
    if (timeGroups[t].length) {
      timeAvg[t] = timeGroups[t].reduce((a, b) => a + b, 0) / timeGroups[t].length;
    }
  });

  // Find the time of day with the highest average focus
  const bestTime = Object.keys(timeAvg).sort((a, b) => timeAvg[b] - timeAvg[a])[0];

  // Separate long (≥45 min) and short (<45 min) sessions
  const longSess  = sessions.filter(s => s.duration >= 45);
  const shortSess = sessions.filter(s => s.duration < 45);
  const longAvg   = longSess.length  ? longSess.reduce((s, x) => s + x.focusScore, 0)  / longSess.length  : 0;
  const shortAvg  = shortSess.length ? shortSess.reduce((s, x) => s + x.focusScore, 0) / shortSess.length : 0;

  // Calculate scroll rate (proportion of sessions with moderate or high scrolling)
  const highScroll  = sessions.filter(s => s.scrollAmount === 'high' || s.scrollAmount === 'moderate');
  const scrollRate  = highScroll.length / total;

  // Calculate average focus per subject
  const subGroups = {};
  sessions.forEach(s => { if (!subGroups[s.subject]) subGroups[s.subject] = []; subGroups[s.subject].push(s.focusScore); });
  const subAvg = {};
  Object.keys(subGroups).forEach(k => { subAvg[k] = subGroups[k].reduce((a, b) => a + b, 0) / subGroups[k].length; });
  const lowestSub = Object.keys(subAvg).sort((a, b) => subAvg[a] - subAvg[b])[0];

  // ── RULE 1: Low overall focus ────────────────────────────
  // Siebers et al. (2023) identify focus scores below 3 as
  // indicating attentional fragmentation needing intervention
  if (avgFocus < 3) {
    insights.push({
      type: 'warning', icon: '⚠️',
      title: 'Focus Score Below Threshold',
      body: `Your average focus score is ${avgFocus.toFixed(1)}/5, below the recommended threshold of 3. Research shows fragmented phone use before sessions significantly predicts attentional failure (Siebers et al., 2023).`,
      rule: 'Rule 1 — Low focus threshold (avg < 3)',
      source: 'Siebers et al. (2023); Ward et al. (2017)'
    });
  }

  // ── RULE 2: Peak time of day ─────────────────────────────
  // Murnane et al. (2016) found alertness varies significantly
  // by time of day — scheduling matters for cognitive performance
  if (bestTime && Object.keys(timeAvg).length >= 2) {
    insights.push({
      type: 'success', icon: '⏰',
      title: `Your Peak Focus Window: ${bestTime.charAt(0).toUpperCase() + bestTime.slice(1)}`,
      body: `Your focus averages ${timeAvg[bestTime]?.toFixed(1)}/5 in the ${bestTime}. Scheduling your most demanding tasks during this window maximises cognitive resource availability.`,
      rule: 'Rule 2 — Circadian focus optimisation',
      source: 'Murnane et al. (2016)'
    });
  }

  // ── RULE 3: Session length ────────────────────────────────
  // Sweller (2023) argues structured longer sessions reduce
  // extraneous cognitive load caused by frequent task-switching
  if (longSess.length >= 2 && longAvg > shortAvg + 0.4) {
    insights.push({
      type: 'info', icon: '📈',
      title: 'Longer Sessions Improve Your Focus',
      body: `Sessions ≥45 min average ${longAvg.toFixed(1)}/5 vs ${shortAvg.toFixed(1)}/5 for shorter ones. Longer blocks reduce the extraneous cognitive load of repeated task re-initiation (Sweller, 2023).`,
      rule: 'Rule 3 — Session length threshold (≥45 min)',
      source: 'Sweller (2023); Skulmowski & Xu (2021)'
    });
  }

  // ── RULE 4: Doomscrolling frequency ──────────────────────
  // Samuel & Selvam (2025) link compulsive scrolling to
  // cognitive overload and impaired task re-engagement
  if (scrollRate > 0.5) {
    insights.push({
      type: 'danger', icon: '📱',
      title: 'High Doomscrolling Rate Detected',
      body: `${Math.round(scrollRate * 100)}% of your sessions involved moderate-high scrolling. This is associated with cognitive overload and difficulty returning to study tasks (Samuel & Selvam, 2025).`,
      rule: 'Rule 4 — Scroll frequency threshold (>50% of sessions)',
      source: 'Samuel & Selvam (2025); Yousef et al. (2025)'
    });
  }

  // ── RULE 5: Subject difficulty ────────────────────────────
  // CLT (Sweller, 2023) — intrinsic cognitive load varies by
  // subject complexity and benefits from targeted intervention
  if (lowestSub && subAvg[lowestSub] < 3 && Object.keys(subAvg).length >= 2) {
    insights.push({
      type: 'gold', icon: '🎯',
      title: `Targeted Support Recommended: ${lowestSub}`,
      body: `Your focus for ${lowestSub} averages ${subAvg[lowestSub]?.toFixed(1)}/5, the lowest of your subjects. Schedule it during your peak ${bestTime || 'focus'} window in 25-minute Pomodoro blocks to reduce intrinsic load.`,
      rule: 'Rule 5 — Subject focus deficit (avg < 3)',
      source: 'Sweller (2023) — intrinsic load by domain complexity'
    });
  }

  // ── RULE 6: Distraction recovery ─────────────────────────
  // Throuvala et al. (2021) — high distraction events require
  // structured recovery protocols before subsequent sessions
  if (totalDistr / total > 3) {
    insights.push({
      type: 'warning', icon: '🌬️',
      title: 'High Distraction Rate — Recovery Suggested',
      body: `You average ${(totalDistr / total).toFixed(1)} distractions per session. A 2-minute breathing exercise before each session can significantly reduce subsequent distraction frequency (Throuvala et al., 2021).`,
      rule: 'Rule 6 — Distraction rate threshold (>3 per session)',
      source: 'Throuvala et al. (2021)'
    });
  }

  return insights;
}

// ── Achievements engine ───────────────────────────────────────
// Calculates which achievements are unlocked based on session data
export function calcAchievements(sessions, streakDays) {
  const total      = sessions.length;
  const totalHours = sessions.reduce((s, x) => s + x.duration / 60, 0);
  const avgFocus   = total ? sessions.reduce((s, x) => s + x.focusScore, 0) / total : 0;
  const noScroll   = sessions.filter(s => s.scrollAmount === 'none').length;

  return [
    { icon: '📚', name: 'First Session',   desc: 'Logged your first study session',      unlocked: total >= 1 },
    { icon: '🔥', name: '3-Day Streak',    desc: 'Studied 3 days in a row',              unlocked: streakDays >= 3 },
    { icon: '⚡', name: '7-Day Streak',    desc: 'Studied 7 days in a row',              unlocked: streakDays >= 7 },
    { icon: '🎯', name: 'Goal Getter',     desc: 'Accumulated 4+ hours of study',        unlocked: totalHours >= 4 },
    { icon: '🧠', name: 'Focus Master',    desc: 'Averaged 4+ focus score',              unlocked: avgFocus >= 4 },
    { icon: '📵', name: 'Scroll-Free',     desc: '5 sessions with no scrolling',         unlocked: noScroll >= 5 },
    { icon: '🏆', name: 'Committed',       desc: 'Logged 10 study sessions',             unlocked: total >= 10 },
    { icon: '🌙', name: 'Night Owl',       desc: 'Completed 3 evening/night sessions',   unlocked: sessions.filter(s => s.timeOfDay === 'evening' || s.timeOfDay === 'night').length >= 3 },
    { icon: '⏱️', name: 'Marathon',        desc: 'Completed a 90-minute session',        unlocked: sessions.some(s => s.duration >= 90) },
  ];
}

// ── Dummy data for viva demonstration ────────────────────────
// Call this once for a new demo account to pre-populate
// realistic session data so your charts are not empty
export const DUMMY_SESSIONS = [
  { subject: 'Data Analytics',      duration: 60,  focusScore: 4, scrollAmount: 'low',      distractionCount: 1, timeOfDay: 'morning',   dayOfWeek: 'Monday',    notes: 'Good session, stayed focused' },
  { subject: 'Business Computing',  duration: 45,  focusScore: 2, scrollAmount: 'high',     distractionCount: 7, timeOfDay: 'afternoon', dayOfWeek: 'Tuesday',   notes: 'Got distracted by phone a lot' },
  { subject: 'Project Work',        duration: 90,  focusScore: 5, scrollAmount: 'none',     distractionCount: 0, timeOfDay: 'morning',   dayOfWeek: 'Wednesday', notes: 'Best session this week!' },
  { subject: 'Statistics',          duration: 30,  focusScore: 2, scrollAmount: 'moderate', distractionCount: 5, timeOfDay: 'evening',   dayOfWeek: 'Thursday',  notes: '' },
  { subject: 'Data Analytics',      duration: 75,  focusScore: 4, scrollAmount: 'low',      distractionCount: 2, timeOfDay: 'morning',   dayOfWeek: 'Friday',    notes: 'Solid revision session' },
  { subject: 'Revision',            duration: 50,  focusScore: 3, scrollAmount: 'moderate', distractionCount: 3, timeOfDay: 'afternoon', dayOfWeek: 'Saturday',  notes: '' },
  { subject: 'Project Work',        duration: 55,  focusScore: 4, scrollAmount: 'low',      distractionCount: 1, timeOfDay: 'morning',   dayOfWeek: 'Sunday',    notes: 'Good progress on CogniFlow docs' },
  { subject: 'Business Computing',  duration: 60,  focusScore: 3, scrollAmount: 'low',      distractionCount: 2, timeOfDay: 'afternoon', dayOfWeek: 'Monday',    notes: '' },
  { subject: 'Statistics',          duration: 45,  focusScore: 5, scrollAmount: 'none',     distractionCount: 0, timeOfDay: 'morning',   dayOfWeek: 'Tuesday',   notes: 'Felt really sharp today' },
  { subject: 'Data Analytics',      duration: 90,  focusScore: 4, scrollAmount: 'low',      distractionCount: 1, timeOfDay: 'morning',   dayOfWeek: 'Wednesday', notes: 'Long but productive' },
];
