// _nav.js  — injected at top of every page's <script type="module">
// Usage:  import { injectNav, requireAuth } from '../js/_nav.js';
//         injectNav('dashboard');   // pass the active page key

export function injectNav(activePage) {
  const LINKS = [
    { key:'home',      icon:'🏠',  label:'Home',          href:'home.html' },
    { key:'session',   icon:'⏱️',  label:'Study Session', href:'session.html' },
    { key:'log',       icon:'✏️',  label:'Log Session',   href:'log.html' },
    { key:'dashboard', icon:'📊',  label:'Dashboard',     href:'dashboard.html' },
    { key:'insights',  icon:'💡',  label:'Insights',      href:'insights.html' },
    { key:'planner',   icon:'📅',  label:'Study Planner', href:'planner.html' },
    { key:'calendar',  icon:'🗓️',  label:'Calendar',      href:'calendar.html' },
    { key:'profile',   icon:'👤',  label:'Profile',       href:'profile.html' },
  ];

  const SECTIONS = {
    home:    'Main',
    session: null,
    log:     null,
    dashboard:'Analytics',
    insights: null,
    planner:  'Planning',
    calendar: null,
    profile:  'Personal',
  };

  let sidebarHtml = '';
  let lastSection = '';
  LINKS.forEach(l => {
    const sec = SECTIONS[l.key];
    if (sec && sec !== lastSection) {
      sidebarHtml += `<p class="sidebar-label">${sec}</p>`;
      lastSection = sec;
    }
    sidebarHtml += `<a class="nav-link${activePage===l.key?' active':''}" href="${l.href}"><span class="ni">${l.icon}</span> ${l.label}</a>`;
  });

  const navHtml = `
<div id="interrupt-overlay">
  <div class="interrupt-card">
    <span class="interrupt-emoji">📵</span>
    <h2 class="interrupt-title">Welcome Back</h2>
    <p class="interrupt-sub">You switched away. Ready to refocus on what matters?</p>
    <div class="interrupt-focus-msg">
      <p id="interrupt-quote">"Focus is not about saying yes — it's about saying no to everything else."</p>
      <span id="interrupt-author">— Steve Jobs</span>
    </div>
    <div class="interrupt-actions">
      <button class="btn-interrupt-primary" onclick="window._dismissInterrupt()">✓ I'm ready to refocus</button>
      <button class="btn-interrupt-ghost"   onclick="window._dismissInterrupt()">Dismiss</button>
    </div>
  </div>
</div>

<nav class="navbar">
  <a href="../index.html" class="brand">
    <img src="../images/CFlogo.png" alt="CogniFlow" class="brand-logo-img" onerror="this.style.display='none'">
    <span class="brand-name">CogniFlow</span>
  </a>
  <div class="navbar-right">
    <div class="nav-user">
      <div class="nav-avatar" id="nav-avatar">?</div>
      <span id="nav-name">Loading…</span>
    </div>
    <button class="btn btn-ghost btn-sm" id="logout-btn">Sign Out</button>
  </div>
</nav>

<div class="app-layout">
  <aside class="sidebar">${sidebarHtml}</aside>
  <main class="main-content" id="main-content">`;

  // Write into the placeholder div
  const mount = document.getElementById('nav-mount');
  if (mount) mount.innerHTML = navHtml;
}

export function closeNav() {
  // Close the app-layout divs after page content
  const mc = document.getElementById('main-content');
  if (mc) mc.insertAdjacentHTML('afterend', '</div>');
}

const FOCUS_QUOTES = [
  { q: '"Focus is not about saying yes — it\'s about saying no to everything else."', a: '— Steve Jobs' },
  { q: '"Concentrate all your thoughts upon the work at hand."',                     a: '— Alexander Graham Bell' },
  { q: '"The secret of getting ahead is getting started."',                          a: '— Mark Twain' },
  { q: '"You don\'t have to be great to start, but you have to start to be great."', a: '— Zig Ziglar' },
  { q: '"Do something today that your future self will thank you for."',             a: '— Sean Patrick Flanery' },
];

export function initInterrupt() {
  window._dismissInterrupt = () => {
    document.getElementById('interrupt-overlay')?.classList.remove('active');
  };

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const q = FOCUS_QUOTES[Math.floor(Math.random() * FOCUS_QUOTES.length)];
      const qEl = document.getElementById('interrupt-quote');
      const aEl = document.getElementById('interrupt-author');
      if (qEl) qEl.textContent = q.q;
      if (aEl) aEl.textContent = q.a;
      document.getElementById('interrupt-overlay')?.classList.add('active');
    }
  });
}

export function requireAuth(auth, onAuthFn) {
  return new Promise(resolve => {
    import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js').then(({ onAuthStateChanged }) => {
      onAuthStateChanged(auth, user => {
        if (!user) { window.location.href = '../index.html'; return; }
        if (onAuthFn) onAuthFn(user);
        resolve(user);
      });
    });
  });
}
