/* Papier drukarki: drugi ekran naszego tabletu, widac go na wysuwajacej sie kartce. */
(function () {
  class Papier787 extends BaseInstrument {
    get templateID() { return 'MOD787_PAPER'; }
    connectedCallback() {
      super.connectedCallback(); if (this.p787) return; this.p787 = true;
      var m = this.querySelector('#p787') || this, nr = -1, pap = -1;
      m.innerHTML = '<div style="position:absolute;left:0;top:0;width:864px;height:960px;background:#f4f2ec;overflow:hidden"><pre style="position:absolute;left:20px;top:0;width:830px;margin:0;padding-top:16px;color:#26262b;font-family:T787Mono,RobotoMono,monospace;font-size:19.5px;line-height:20px;white-space:pre"></pre></div>';
      var st = document.createElement('style'); st.appendChild(document.createTextNode('@font-face{font-family:T787Mono;src:url("/Fonts/RobotoMono-Regular.ttf")}')); document.head.appendChild(st);
      var k = m.querySelector('pre');
      setInterval(function () {
        try {
          var n = SimVar.GetSimVarValue('L:MOD787_KARTKA', 'number') || 0, p = SimVar.GetSimVarValue('L:MOD787_PAPIER', 'number') || 0;
          if (n !== nr) { nr = n; var w = []; try { w = JSON.parse(GetStoredData('mod787_kartka')) || []; } catch (e) {} k.textContent = w.join('\n'); }
          if (p !== pap) { pap = p; k.style.top = Math.round((1 - p / 40) * 960) + 'px'; }
        } catch (e) {}
      }, 50);
    }
  }
  registerInstrument('mod787-paper', Papier787);
})();
