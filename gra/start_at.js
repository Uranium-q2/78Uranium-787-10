/* Autoprzepustnica na starcie (zyczenie uzytkownika, 2026-12-30). W kodzie gry przycisk A/T na MCP ponizej 400 stop nic nie robi, a TO/GA na dzwigniach dziala tylko przy wlaczonym A/T ARM.
   Tutaj na ziemi, do 50 wezlow i z pracujacymi silnikami oba wlaczaja A/T ARM i tryb startowy gry (THR REF). Powyzej 50 wezlow i w powietrzu zostaje zachowanie gry. */
(function (g) {
  var bus = null, at = null, czeka = null;
  function v(n) { try { return g.SimVar.GetSimVarValue(n, 'bool') > 0; } catch (e) { return false; } }
  function wolno() { return at.isOnGround.get() && at.ias.get() <= 50 && v('GENERAL ENG COMBUSTION:1') && v('GENERAL ENG COMBUSTION:2'); }
  function toga() { bus.pub('key_intercept', { key: 'AUTO_THROTTLE_TO_GA', value0: 0 }, false, false); } /* tak samo przychodzi nacisniecie TO/GA */
  function start() {
    if (czeka || !wolno()) return;
    if (at.fcuArmSwitchState.get()) return toga();
    try { g.SimVar.SetSimVarValue('L:AS01B_AUTO_THROTTLE_ARM_STATE', 'bool', 1); } catch (e) { return; }
    var ile = 0; czeka = g.setInterval(function () {            /* kod gry widzi przelacznik dopiero po chwili */
      var jest = at.fcuArmSwitchState.get(); if (!jest && ++ile < 30) return;
      g.clearInterval(czeka); czeka = null; if (jest && wolno()) toga(); }, 100);
  }
  function podepnij() {
    var e = g.document.querySelector('wtb78x-mfd'), f = e && e.fsInstrument, a = f && f.autothrottle;
    if (!a || a === at || !f.bus || !a.isInit || !a.fcuArmSwitchState || !a.isOnGround || !a.ias) return;
    at = a; bus = f.bus; var s = bus.getSubscriber();
    s.on('boeing_at_control_engage_button_pressed').handle(function () { if (at === a) start(); });
    s.on('key_intercept').handle(function (d) { if (at === a && d && d.key === 'AUTO_THROTTLE_TO_GA' && !at.fcuArmSwitchState.get()) start(); });
  }
  g.setInterval(podepnij, 1000);
})(window);
