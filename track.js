// Sammelseite: zeigt nur die heutige Lernzeit an (gemessen wird in den Tests selbst, lern.js)
(function(){
const today = () => new Date().toLocaleDateString("sv");
function showToday(){ let t = {}; try { t = JSON.parse(localStorage.getItem("nauka-today")||"{}"); } catch(e){}
  const el = document.getElementById("today"); if (el) el.textContent = "⏱ Heute: " + Math.floor((t.d === today() ? t.s : 0)/60) + " Min."; }
window.NAUKA_HOOK = function(){}; window.NAUKA_OPEN = function(){};
setInterval(showToday, 5000); addEventListener("storage", e => { if (e.key === "nauka-today") showToday(); }); showToday();
})();
