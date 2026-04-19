// Per-user local backup for planner + calendar (same browser).
// Firestore remains source of truth when it works; this survives log-out / failed rules.
(function (g) {
  g.cfMirror = {
    key: function (uid, col) {
      return 'cf_mirror_' + col + '_' + uid;
    },
    read: function (uid, col) {
      try {
        var s = localStorage.getItem(this.key(uid, col));
        return s ? JSON.parse(s) : [];
      } catch (e) {
        return [];
      }
    },
    write: function (uid, col, arr) {
      try {
        localStorage.setItem(this.key(uid, col), JSON.stringify(arr || []));
      } catch (e) {
        console.warn('cfMirror.write', e);
      }
    },
    id: function () {
      return 'lc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    },
    // Keep rows that exist only in the browser (e.g. cloud empty or never synced) after reload.
    mergeById: function (cloudArr, localArr) {
      var byId = {};
      var out = [];
      (cloudArr || []).forEach(function (item) {
        if (!item || item.id == null) return;
        if (byId[item.id]) return;
        byId[item.id] = true;
        out.push(item);
      });
      (localArr || []).forEach(function (item) {
        if (!item || item.id == null) return;
        if (byId[item.id]) return;
        byId[item.id] = true;
        out.push(item);
      });
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : this);
