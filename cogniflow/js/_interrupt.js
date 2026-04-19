// _interrupt.js
// Include via <script src="../js/_interrupt.js"></script> on every page.
// Requires the interrupt-overlay HTML block to already be in the page.
// Fires whenever the user returns to the tab after being away.

(function() {
  var QUOTES = [
    { q: '"Focus is not about saying yes — it\'s about saying no to everything else."', a: '— Steve Jobs' },
    { q: '"Every time you resist a distraction, you strengthen your focus muscle."',    a: '— CogniFlow' },
    { q: '"Put your phone down. Your future self will thank you."',                    a: '— CogniFlow' },
    { q: '"Concentrate all your thoughts upon the work at hand."',                     a: '— Alexander Graham Bell' },
    { q: '"Don\'t watch the clock; do what it does. Keep going."',                    a: '— Sam Levenson' },
    { q: '"Small steps every day lead to big results over time."',                     a: '— CogniFlow' },
    { q: '"Your goals are still here waiting for you."',                               a: '— CogniFlow' },
    { q: '"What you do in this moment shapes your future."',                           a: '— CogniFlow' },
  ];

  var hiddenAt = null;
  // Only trigger interrupt if the user was away for at least 3 seconds
  var MIN_AWAY_MS = 3000;

  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }

    if (hiddenAt === null) return;

    var awayMs = Date.now() - hiddenAt;
    hiddenAt   = null;

    // Don't interrupt if they only switched for less than 3 seconds
    if (awayMs < MIN_AWAY_MS) return;

    var overlay = document.getElementById('interrupt-overlay');
    if (!overlay) return;

    // Pick a random quote
    var q   = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    var qEl = document.getElementById('interrupt-quote');
    var aEl = document.getElementById('interrupt-author');
    if (qEl) qEl.textContent = q.q;
    if (aEl) aEl.textContent = q.a;

    overlay.classList.add('active');
  });

  // Dismiss function — also wired to the buttons via onclick="dismissInterrupt()"
  window.dismissInterrupt = function() {
    var overlay = document.getElementById('interrupt-overlay');
    if (overlay) overlay.classList.remove('active');
  };
})();
