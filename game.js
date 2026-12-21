/* Shared game layer: HUD, quest labels, real token HP/MP bars. No invented balances. */
(function(){
"use strict";
var path=location.pathname.replace(/\/+$/,"")||"/";
if(path==="/contract")return; /* trust surface: no game HUD over the contract or footer */
var quests={"/":"Main quest · Enter the port","/models":"Quest · Choose your model","/contract":"Quest · Sign the contract","/account":"Base · Token vault","/console":"Base · Token vault","/statement":"Base · Ledger","/usage":"Base · Battle log","/pricing":"Quest · Enterprise terms","/qualify":"Quest · Qualification","/developers":"Quest · Connect the key","/status":"Quest · Port status"};
var progress={"/":18,"/models":36,"/qualify":52,"/contract":68,"/account":86,"/console":86,"/statement":94,"/usage":94};
var hud=document.createElement("a");hud.id="game-hud";hud.href="/";hud.setAttribute("aria-label","Aaron game HUD — return to the port");
hud.innerHTML='<span class="face">A</span><span>Aaron<small>'+(quests[path]||"Side quest · Explore")+'</small><span class="track"><span class="fill" style="width:'+(progress[path]||44)+'%"></span></span></span>';
if(path!=="/")document.body.appendChild(hud);
var main=document.querySelector("main")||document.querySelector("section");
if(main&&path!=="/"){var chip=document.createElement("div");chip.className="quest-chip";chip.textContent="◆ "+(quests[path]||"Side quest");main.insertBefore(chip,main.firstChild)}
function num(id){var e=document.getElementById(id);if(!e)return NaN;return parseFloat(String(e.textContent).replace(/[^0-9.-]/g,""))}
function bars(){
 if(document.querySelector(".game-bars"))return;
 var anchor=document.getElementById("bal");if(!anchor)return;
 var host=anchor.closest("section")||anchor.parentElement.parentElement;if(!host)return;
 var box=document.createElement("div");box.className="game-bars";box.innerHTML='<h3>Token status</h3><p>Live from your account. HP is remaining calls. MP is prepaid balance on a visual scale. Recharge preview never credits the account.</p>'+
 '<div class="bar-row"><span>HP · Calls</span><div class="bar hp"><i id="game-hp"></i></div><span id="game-hp-t">—</span></div>'+
 '<div class="bar-row"><span>MP · Balance</span><div class="bar mp"><i id="game-mp"></i></div><span id="game-mp-t">—</span></div>'+
 '<div class="bar-row"><span>XP · Used</span><div class="bar xp"><i id="game-xp"></i></div><span id="game-xp-t">—</span></div>'+
 '<div class="recharge-sim"><label for="game-recharge">Recharge preview (USD)</label><input id="game-recharge" type="number" min="0" step="1" placeholder="Amount"><button class="btn sm" type="button" id="game-preview">Preview charge</button><output id="game-out">Contract first. Prepayment second. Key third.</output></div>';
 host.appendChild(box);
 function render(extra){
  var rem=num("bal"),used=num("used"),usd=num("usd");if(isNaN(rem))rem=0;if(isNaN(used))used=0;if(isNaN(usd))usd=0;
  var total=rem+used,hp=total>0?rem/total*100:(rem>0?100:0),xp=total>0?used/total*100:0;
  var shownUsd=usd+(extra||0),mp=shownUsd>0?Math.min(100,18+Math.log10(shownUsd+1)*34):0;
  document.getElementById("game-hp").style.width=hp+"%";document.getElementById("game-xp").style.width=xp+"%";document.getElementById("game-mp").style.width=mp+"%";
  document.getElementById("game-hp-t").textContent=rem+" left";document.getElementById("game-xp-t").textContent=used+" used";document.getElementById("game-mp-t").textContent="$"+shownUsd.toFixed(2);
 }
 render(0);
 ["bal","used","usd"].forEach(function(id){var e=document.getElementById(id);if(e)new MutationObserver(function(){render(0)}).observe(e,{childList:true,characterData:true,subtree:true})});
 document.getElementById("game-preview").addEventListener("click",function(){var v=parseFloat(document.getElementById("game-recharge").value)||0;render(v);document.getElementById("game-out").textContent=v>0?"Preview only: MP would rise after signed contract and received prepayment.":"Enter an amount to preview the MP bar."});
}
bars();
})();
