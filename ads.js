// CrazyGames reklamları: yalnız yarış bittikten sonra, çevrim dışıyken
let sdk=null,due=false;
(async()=>{try{await window.CrazyGames.SDK.init();sdk=window.CrazyGames.SDK}catch(e){}})();
const game=f=>{try{sdk&&sdk.game[f]()}catch(e){}};
function adThen(next){if(!due||!sdk||online){due=false;return next()}due=false;
 let done=false;const end=()=>{if(done)return;done=true;AC&&AC.resume();$("menu").style.pointerEvents="";next()};
 $("menu").style.pointerEvents="none";
 try{sdk.ad.requestAd("midgame",{adStarted:()=>AC&&AC.suspend(),adFinished:end,adError:end})}catch(e){end()}}
const start1=start;start=()=>adThen(()=>{start1();game("gameplayStart")});
const finish1=finish;finish=()=>{game("gameplayStop");due=true;finish1()};
const main1=main;main=()=>{game("gameplayStop");adThen(main1)};
const pause1=pauseMenu;pauseMenu=()=>{game("gameplayStop");pause1()};
