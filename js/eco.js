/* Economy: money and ammo live on the server. */
(function () {
  'use strict';
  var G = window.__mp; if (!G || !NET.me) return;
  var res = (NET.me.ammo || [0, 0]).slice(), busy = false;
  var ERR = { too_soon: 'خیلی زود! کمی صبر کن', income_cap: 'به سقف درآمد این ساعت رسیدی', shop_locked: 'این مغازه تازه زده شده (۳۰ دقیقه)', insufficient_funds: 'پول کافی نداری' };
  function fail(e) { G.toast(ERR[e.message] || 'ارتباط با سرور برقرار نشد', 3); }
  function rpc(f, a) { return NET.sb.rpc(f, a).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function money(v) { NET.me.money = Number(v); G.setMoney(0); }

  var pending = 0;
  window.__pay = function (x) {
    NET.me.money = Math.max(0, Number(NET.me.money) - x); pending++;
    rpc('spend_money', { p_amount: Math.min(5000, Math.round(x)) }).then(function (v) { if (--pending === 0) money(v); }).catch(function (e) { pending--; fail(e); });
  };
  window.__claim = function (kind) { rpc('claim_income', { p_kind: kind }).then(function (d) { money(d && d.money !== undefined ? d.money : d); G.sfxCash(); }).catch(fail); };
  window.__rob = function (s) {
    rpc('rob_shop', { p_idx: G.shops.indexOf(s) }).then(function (d) {
      money(d.money); G.sfxCash(); G.toast('دزدی موفق! +$' + d.amount, 4); s.cool = (d.until_ms - Date.now()) / 1000;
    }).catch(fail);
  };
  function locks() {
    rpc('get_shop_locks').then(function (l) { l.forEach(function (x) { var s = G.shops[x.idx]; if (s) s.cool = Math.max(0, (x.until_ms - Date.now()) / 1000); }); }).catch(function () {});
  }
  /* unlimited ammo: nothing to reload or buy */
  window.__reload = function (w, mag) { if (w >= 0) { G.player.ammo[w] = mag; G.syncWeapon(); } };
  setInterval(locks, 20000); locks();
})();
