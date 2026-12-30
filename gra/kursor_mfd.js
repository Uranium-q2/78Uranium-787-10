/* Kursor na ekranach MFD: Index 1 = L, 2 = R, 3 = LWR. PFD kapitana = 5, pierwszego oficera (Index=2, gra/pfd2.js) = 6. */
(function () {
  var pr = 0; (function start() {
    var el = document.querySelector('wtb78x-mfd,wtb78x-pfd'); if (!el) { if (pr++ < 400) setTimeout(start, 250); return; }
    var m = /Index=(\d)/i.exec(el.getAttribute('Url') || el.getAttribute('url') || ''), nr = /pfd/i.test(el.tagName) ? (m && m[1] === '2' ? 5 : 4) : m ? +m[1] : 0; if (nr < 1 || nr > 5) return;
    KURSOR787.start({ nr: nr + 1, korzen: el, skala: 2, pola: '.boeing-mfd-button,.wt787-cdu-lsk', martwe: /inactive|inop|disabled/,
      zasilanie: function () { if (window.ZGASL787) return false; var e = document.querySelector('#Electricity'); return !e || e.getAttribute('state') !== 'off'; },
      obszar: function () { return [0, 0, innerWidth, innerHeight]; } });
  })();
})();
