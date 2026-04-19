// firebase-init.js  — loaded by every page before its own <script>
// IMPORTANT: uses 'var' everywhere so auth/db become true window globals
// accessible by all subsequent <script> tags on the same page.

var firebaseConfig = {
  apiKey:            "AIzaSyCqqwqP0fj9ahNykQzlBhGB7Tkt9rTU56g",
  authDomain:        "cogniflow-dashboard.firebaseapp.com",
  projectId:         "cogniflow-dashboard",
  storageBucket:     "cogniflow-dashboard.appspot.com",
  messagingSenderId: "950206007793",
  appId:             "1:950206007793:web:bb94877fac3a8efde79c50"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// These MUST be var — const/let don't become window properties in regular scripts
var auth = firebase.auth();
var db   = firebase.firestore();

// ── Toast ─────────────────────────────────────────────────
function showToast(msg, type) {
  type = type || 'success';
  var icons = { success:'✅', warning:'⚠️', error:'❌', info:'ℹ️' };
  var container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  var t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = '<span class="toast-icon">' + (icons[type]||'ℹ️') + '</span>' +
                '<span class="toast-message">' + msg + '</span>';
  container.appendChild(t);
  requestAnimationFrame(function() { t.classList.add('show'); });
  setTimeout(function() {
    t.classList.remove('show');
    setTimeout(function() { t.remove(); }, 400);
  }, 3500);
}

function showFirestoreError(err, context) {
  context = context || 'Firestore';
  var code = err && err.code ? err.code : '';
  var hint = '';
  if (code === 'permission-denied') {
    hint = ' Rules are blocking access. Firebase Console → Firestore → Rules: use the rules in firestore.rules in this project, then Publish.';
  } else if (code === 'failed-precondition') {
    hint = ' An index may be required — open the link in the browser console (F12).';
  } else if (code === 'unavailable') {
    hint = ' Network or Firestore unavailable.';
  }
  showToast(context + ' failed' + (code ? ' (' + code + ').' : '.') + hint, 'error');
  console.error('[CogniFlow]', context, err);
}

// Prevent UI buttons from hanging forever on unresolved network writes.
function withTimeout(promise, ms, message) {
  ms = ms || 12000;
  return Promise.race([
    promise,
    new Promise(function(_, reject) {
      setTimeout(function() {
        var e = new Error(message || 'Operation timed out');
        e.code = 'timeout';
        reject(e);
      }, ms);
    })
  ]);
}

function hydrateNavFromUserDoc(user, snap) {
  var name = (snap && snap.exists && snap.data().name) ||
    (user.email && user.email.split('@')[0]) || 'Student';
  var nav = document.getElementById('nav-name');
  var av = document.getElementById('nav-avatar');
  if (nav) nav.textContent = name;
  if (av) av.textContent = (name[0] || '?').toUpperCase();
}

/** Load Firestore user profile and fill nav; on error still sets nav from auth email. Returns the user-doc snapshot or null. */
function hydrateNavFromFirestore(user) {
  return db.collection('users').doc(user.uid).get().then(function (snap) {
    hydrateNavFromUserDoc(user, snap);
    return snap;
  }).catch(function (e) {
    console.warn('[CogniFlow] hydrateNavFromFirestore', e);
    hydrateNavFromUserDoc(user, null);
    return null;
  });
}

// ── Auth guard — redirects to index if not logged in ──────
function requireAuth(callback) {
  var redirectTimer = null;
  var unsub = auth.onAuthStateChanged(function(user) {
    if (user) {
      if (redirectTimer) {
        clearTimeout(redirectTimer);
        redirectTimer = null;
      }
      unsub();
      callback(user);
      return;
    }
    if (redirectTimer) clearTimeout(redirectTimer);
    redirectTimer = setTimeout(function() {
      redirectTimer = null;
      if (!auth.currentUser) {
        window.location.href = getRoot() + 'index.html';
      }
    }, 500);
  });
}

// ── Detect whether we're in /pages/ subfolder ─────────────
function getRoot() {
  return window.location.pathname.indexOf('/pages/') !== -1 ? '../' : './';
}

// ── Greeting helpers ──────────────────────────────────────
function getGreeting() {
  var h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
function getTimeOfDay() {
  var h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 21) return 'evening';
  return 'night';
}
function getDayName() {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long' });
}

// ── XP calculation ────────────────────────────────────────
function calcXP(session) {
  var xp = (session.duration || 0) * 2;
  xp += (session.focusScore || 0) * 20;
  if (session.scrollAmount === 'none') xp += 50;
  if (session.scrollAmount === 'low')  xp += 25;
  if ((session.distractionCount || 0) === 0) xp += 30;
  return Math.round(xp);
}

// ── Demo data seed ────────────────────────────────────────
function seedDemoData(uid) {
  var SAMPLES = [
    { subject:'Data Analytics',     duration:60, focusScore:4, scrollAmount:'low',      distractionCount:1, timeOfDay:'morning',   dayOfWeek:'Monday' },
    { subject:'Business Computing', duration:45, focusScore:2, scrollAmount:'high',     distractionCount:7, timeOfDay:'afternoon', dayOfWeek:'Tuesday' },
    { subject:'Project Work',       duration:90, focusScore:5, scrollAmount:'none',     distractionCount:0, timeOfDay:'morning',   dayOfWeek:'Wednesday' },
    { subject:'Statistics',         duration:30, focusScore:2, scrollAmount:'moderate', distractionCount:5, timeOfDay:'evening',   dayOfWeek:'Thursday' },
    { subject:'Data Analytics',     duration:75, focusScore:4, scrollAmount:'low',      distractionCount:2, timeOfDay:'morning',   dayOfWeek:'Friday' },
    { subject:'Revision',           duration:50, focusScore:3, scrollAmount:'moderate', distractionCount:3, timeOfDay:'afternoon', dayOfWeek:'Saturday' },
    { subject:'Project Work',       duration:55, focusScore:4, scrollAmount:'low',      distractionCount:1, timeOfDay:'morning',   dayOfWeek:'Sunday' },
    { subject:'Statistics',         duration:45, focusScore:5, scrollAmount:'none',     distractionCount:0, timeOfDay:'morning',   dayOfWeek:'Tuesday' },
    { subject:'Data Analytics',     duration:90, focusScore:4, scrollAmount:'low',      distractionCount:1, timeOfDay:'morning',   dayOfWeek:'Wednesday' },
    { subject:'Business Computing', duration:60, focusScore:3, scrollAmount:'low',      distractionCount:2, timeOfDay:'afternoon', dayOfWeek:'Monday' },
  ];
  var ref = db.collection('users').doc(uid).collection('sessions');
  var promises = SAMPLES.map(function(s) {
    return ref.add(Object.assign({}, s, {
      notes: '', userId: uid,
      timestamp: firebase.firestore.Timestamp.fromDate(
        new Date(Date.now() - Math.random() * 14 * 86400000)
      )
    }));
  });
  return Promise.all(promises);
}

// ── Study sessions: browser mirror (same idea as planner/calendar) + merge with cloud ──
function cfSessionsMirrorKey(uid) {
  return 'cf_mirror_sessions_' + uid;
}
function cfSessionsMirrorRead(uid) {
  try {
    var s = localStorage.getItem(cfSessionsMirrorKey(uid));
    return s ? JSON.parse(s) : [];
  } catch (e) {
    return [];
  }
}
function cfSessionsMirrorWrite(uid, arr) {
  try {
    localStorage.setItem(cfSessionsMirrorKey(uid), JSON.stringify(arr || []));
  } catch (e) {
    console.warn('cfSessionsMirrorWrite', e);
  }
}

/** Milliseconds for a session timestamp (Firestore Timestamp, plain {seconds}, number, ISO string, or JSON mirror). */
function cfTimestampMillis(ts) {
  if (ts == null) return 0;
  if (typeof ts === 'number' && !isNaN(ts)) return ts;
  if (typeof ts === 'string') {
    var parsed = Date.parse(ts);
    return isNaN(parsed) ? 0 : parsed;
  }
  if (ts.toMillis && typeof ts.toMillis === 'function') return ts.toMillis();
  if (ts.toDate && typeof ts.toDate === 'function') return ts.toDate().getTime();
  var sec = typeof ts.seconds === 'number' ? ts.seconds : typeof ts._seconds === 'number' ? ts._seconds : null;
  if (sec != null) {
    var nano = typeof ts.nanoseconds === 'number' ? ts.nanoseconds : typeof ts._nanoseconds === 'number' ? ts._nanoseconds : 0;
    return sec * 1000 + Math.floor(nano / 1e6);
  }
  return 0;
}

/** Safe Date for charts / filters; returns null if timestamp is missing or unusable. */
function cfTimestampToDate(ts) {
  var ms = cfTimestampMillis(ts);
  if (!ms) return null;
  var d = new Date(ms);
  return isNaN(d.getTime()) ? null : d;
}
function cfSessionsMergeCloudLocal(cloud, local) {
  var byId = {};
  var out = [];
  (cloud || []).forEach(function (item) {
    if (!item || item.id == null) return;
    if (byId[item.id]) return;
    byId[item.id] = true;
    out.push(item);
  });
  (local || []).forEach(function (item) {
    if (!item || item.id == null) return;
    if (byId[item.id]) return;
    byId[item.id] = true;
    out.push(item);
  });
  return out;
}
function cfSeedLocalDemoSessionsIfEmpty(uid) {
  try {
    if (localStorage.getItem('cf_sess_demo_' + uid)) return null;
  } catch (e) {
    return null;
  }
  var samples = [
    { subject: 'Data Analytics', duration: 60, focusScore: 4, scrollAmount: 'low', distractionCount: 1, timeOfDay: 'morning', dayOfWeek: 'Monday' },
    { subject: 'Business Computing', duration: 45, focusScore: 2, scrollAmount: 'high', distractionCount: 7, timeOfDay: 'afternoon', dayOfWeek: 'Tuesday' },
    { subject: 'Project Work', duration: 90, focusScore: 5, scrollAmount: 'none', distractionCount: 0, timeOfDay: 'morning', dayOfWeek: 'Wednesday' },
    { subject: 'Statistics', duration: 30, focusScore: 2, scrollAmount: 'moderate', distractionCount: 5, timeOfDay: 'evening', dayOfWeek: 'Thursday' },
    { subject: 'Data Analytics', duration: 75, focusScore: 4, scrollAmount: 'low', distractionCount: 2, timeOfDay: 'morning', dayOfWeek: 'Friday' },
    { subject: 'Revision', duration: 50, focusScore: 3, scrollAmount: 'moderate', distractionCount: 3, timeOfDay: 'afternoon', dayOfWeek: 'Saturday' },
    { subject: 'Project Work', duration: 55, focusScore: 4, scrollAmount: 'low', distractionCount: 1, timeOfDay: 'morning', dayOfWeek: 'Sunday' },
    { subject: 'Statistics', duration: 45, focusScore: 5, scrollAmount: 'none', distractionCount: 0, timeOfDay: 'morning', dayOfWeek: 'Tuesday' },
    { subject: 'Data Analytics', duration: 90, focusScore: 4, scrollAmount: 'low', distractionCount: 1, timeOfDay: 'morning', dayOfWeek: 'Wednesday' },
    { subject: 'Business Computing', duration: 60, focusScore: 3, scrollAmount: 'low', distractionCount: 2, timeOfDay: 'afternoon', dayOfWeek: 'Monday' }
  ];
  var arr = samples.map(function (s, i) {
    return Object.assign({}, s, {
      id: 'lc_demo_' + i + '_' + Date.now(),
      notes: '',
      userId: uid,
      timestamp: Date.now() - Math.floor(Math.random() * 14 * 86400000)
    });
  });
  try {
    localStorage.setItem('cf_sess_demo_' + uid, '1');
  } catch (e) {}
  return arr;
}
function cfAppendSessionMirror(uid, row) {
  var arr = cfSessionsMirrorRead(uid);
  arr.unshift(row);
  cfSessionsMirrorWrite(uid, arr);
}
function cfPatchSessionMirrorId(uid, tempId, newId) {
  var arr = cfSessionsMirrorRead(uid);
  for (var i = 0; i < arr.length; i++) {
    if (arr[i].id === tempId) {
      arr[i].id = newId;
      cfSessionsMirrorWrite(uid, arr);
      return;
    }
  }
}

function ensureDemoSessions(uid) {
  return Promise.resolve();
}

function fetchSessionsNewestFirst(uid) {
  var col = db.collection('users').doc(uid).collection('sessions');

  function sortSessions(sessions) {
    sessions.sort(function (a, b) {
      return cfTimestampMillis(b.timestamp) - cfTimestampMillis(a.timestamp);
    });
    return sessions;
  }

  function finalize(cloudArr) {
    var sessions = cfSessionsMergeCloudLocal(cloudArr, cfSessionsMirrorRead(uid));
    sortSessions(sessions);
    cfSessionsMirrorWrite(uid, sessions);
    return sessions;
  }

  return col.orderBy('timestamp', 'desc').get().catch(function (err) {
    console.warn('sessions orderBy failed, fallback:', err);
    return col.get();
  }).then(function (sessSnap) {
    var cloud = sessSnap.docs.map(function (d) {
      return Object.assign({ id: d.id }, d.data());
    });
    return finalize(cloud);
  }).catch(function (err) {
    console.warn('fetchSessionsNewestFirst cloud failed', err);
    return finalize([]);
  });
}

// ── Rule-based analytics engine ───────────────────────────
function runAnalyticsEngine(sessions) {
  if (!sessions || sessions.length < 3) return [];
  var insights = [];
  var total   = sessions.length;
  var avgFocus = sessions.reduce(function(s,x){return s+x.focusScore;},0) / total;
  var totalD   = sessions.reduce(function(s,x){return s+(x.distractionCount||0);},0);

  var timeGroups = { morning:[], afternoon:[], evening:[], night:[] };
  sessions.forEach(function(s) { if (timeGroups[s.timeOfDay]) timeGroups[s.timeOfDay].push(s.focusScore); });
  var timeAvg = {};
  Object.keys(timeGroups).forEach(function(t) {
    if (timeGroups[t].length) timeAvg[t] = timeGroups[t].reduce(function(a,b){return a+b;},0)/timeGroups[t].length;
  });
  var bestTime = Object.keys(timeAvg).sort(function(a,b){return timeAvg[b]-timeAvg[a];})[0];

  var longSess  = sessions.filter(function(s){return s.duration>=45;});
  var shortSess = sessions.filter(function(s){return s.duration<45;});
  var longAvg   = longSess.length  ? longSess.reduce(function(s,x){return s+x.focusScore;},0)/longSess.length  : 0;
  var shortAvg  = shortSess.length ? shortSess.reduce(function(s,x){return s+x.focusScore;},0)/shortSess.length : 0;

  var highScroll = sessions.filter(function(s){return s.scrollAmount==='high'||s.scrollAmount==='moderate';});
  var scrollRate = highScroll.length / total;

  var subGroups = {};
  sessions.forEach(function(s){ if(!subGroups[s.subject]) subGroups[s.subject]=[]; subGroups[s.subject].push(s.focusScore); });
  var subAvg = {};
  Object.keys(subGroups).forEach(function(k){ subAvg[k]=subGroups[k].reduce(function(a,b){return a+b;},0)/subGroups[k].length; });
  var lowestSub = Object.keys(subAvg).sort(function(a,b){return subAvg[a]-subAvg[b];})[0];

  if (avgFocus < 3) {
    insights.push({ type:'warning', icon:'⚠️', title:'Focus Score Below Threshold',
      body:'Your average focus score is '+avgFocus.toFixed(1)+'/5. Research shows fragmented phone use before sessions significantly predicts attentional failure.',
      source:'Siebers et al. (2023); Ward et al. (2017)' });
  }
  if (bestTime && Object.keys(timeAvg).length >= 2) {
    insights.push({ type:'success', icon:'⏰', title:'Peak Focus: '+bestTime.charAt(0).toUpperCase()+bestTime.slice(1),
      body:'Your focus averages '+timeAvg[bestTime].toFixed(1)+'/5 in the '+bestTime+'. Schedule your most demanding tasks during this window.',
      source:'Murnane et al. (2016)' });
  }
  if (longSess.length >= 2 && longAvg > shortAvg + 0.4) {
    insights.push({ type:'info', icon:'📈', title:'Longer Sessions Improve Your Focus',
      body:'Sessions ≥45 min average '+longAvg.toFixed(1)+'/5 vs '+shortAvg.toFixed(1)+'/5 for shorter ones. Longer blocks reduce the cognitive cost of repeated task re-initiation.',
      source:'Sweller (2023); Skulmowski & Xu (2021)' });
  }
  if (scrollRate > 0.5) {
    insights.push({ type:'danger', icon:'📱', title:'High Doomscrolling Rate Detected',
      body:Math.round(scrollRate*100)+'% of your sessions involved moderate-to-high scrolling, linked to cognitive overload and difficulty returning to study tasks.',
      source:'Samuel & Selvam (2025); Yousef et al. (2025)' });
  }
  if (lowestSub && subAvg[lowestSub] < 3 && Object.keys(subAvg).length >= 2) {
    insights.push({ type:'gold', icon:'🎯', title:'Targeted Support: '+lowestSub,
      body:'Your focus for '+lowestSub+' averages '+subAvg[lowestSub].toFixed(1)+'/5 — your lowest subject. Schedule it during your peak '+(bestTime||'focus')+' window in 25-minute Pomodoro blocks.',
      source:'Sweller (2023) — intrinsic load by domain complexity' });
  }
  if (totalD/total > 3) {
    insights.push({ type:'warning', icon:'🌬️', title:'High Distraction Rate',
      body:'You average '+(totalD/total).toFixed(1)+' distractions per session. A 2-minute breathing exercise before each session can reduce subsequent distraction frequency.',
      source:'Throuvala et al. (2021)' });
  }
  return insights;
}

// ── Achievements ──────────────────────────────────────────
function calcAchievements(sessions, streakDays) {
  var total      = sessions.length;
  var totalHours = sessions.reduce(function(s,x){return s+x.duration/60;},0);
  var avgFocus   = total ? sessions.reduce(function(s,x){return s+x.focusScore;},0)/total : 0;
  var noScroll   = sessions.filter(function(s){return s.scrollAmount==='none';}).length;
  return [
    { icon:'📚', name:'First Session',  desc:'Logged your first study session',      unlocked: total>=1 },
    { icon:'🔥', name:'3-Day Streak',   desc:'Studied 3 days in a row',              unlocked: (streakDays||0)>=3 },
    { icon:'⚡', name:'7-Day Streak',   desc:'Studied 7 days in a row',              unlocked: (streakDays||0)>=7 },
    { icon:'🎯', name:'Goal Getter',    desc:'Accumulated 4+ hours of study',        unlocked: totalHours>=4 },
    { icon:'🧠', name:'Focus Master',   desc:'Averaged 4+ focus score',              unlocked: avgFocus>=4 },
    { icon:'📵', name:'Scroll-Free',    desc:'5 sessions with no scrolling',         unlocked: noScroll>=5 },
    { icon:'🏆', name:'Committed',      desc:'Logged 10 study sessions',             unlocked: total>=10 },
    { icon:'🌙', name:'Night Owl',      desc:'3 evening/night sessions',             unlocked: sessions.filter(function(s){return s.timeOfDay==='evening'||s.timeOfDay==='night';}).length>=3 },
    { icon:'⏱️', name:'Marathon',       desc:'Completed a 90-minute session',        unlocked: sessions.some(function(s){return s.duration>=90;}) },
  ];
}
