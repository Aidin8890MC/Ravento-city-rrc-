/* offline profile: same calls the economy script made to the server, answered locally */
(function(){'use strict';
var K='rrc_profile',P={money:0,ammo:[0,0]};try{Object.assign(P,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}}
var PAY={evade:150,jack:50,mission_race:500,mission_chase:700},PACK=[[15,350],[35,800]],locks={};
var F={spend_money:function(a){P.money=Math.max(0,P.money-a.p_amount);return P.money},
claim_income:function(a){P.money+=PAY[a.p_kind]||300;return{money:P.money}},
rob_shop:function(a){var n=200+Math.floor(Math.random()*400);P.money+=n;locks[a.p_idx]=Date.now()+120000;return{money:P.money,amount:n,until_ms:locks[a.p_idx]}},
get_shop_locks:function(){return[]},
take_ammo:function(a){var g=Math.min(a.p_n,P.ammo[a.p_weapon]);P.ammo[a.p_weapon]-=g;return{granted:g,ammo:P.ammo}},
buy_ammo:function(a){var k=PACK[a.p_weapon];if(P.money<k[1])throw new Error('insufficient_funds');P.money-=k[1];P.ammo[a.p_weapon]+=k[0];return{ammo:P.ammo,money:P.money}},
get_player_pol:function(){return'medium'},
set_debug:function(){return true},cheat_set_money:function(a){P.money=a.p_amount;return P.money}};
function rpc(n,a){return new Promise(function(res){var v=F[n]?F[n](a||{}):null;save();res(v)})}
var sb={rpc:function(n,a){return rpc(n,a).then(function(d){return{data:d}},function(e){return{error:e}})}};
window.NET={me:{id:'local',money:P.money,ammo:P.ammo,settings:{},is_admin:true},rpc:rpc,sb:sb,saveSettings:function(){}};
var pre=document.getElementById('pre');if(pre)pre.remove();
})();
