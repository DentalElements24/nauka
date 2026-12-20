// Sammelseite: zeigt nur die heutige Lernzeit an (gemessen wird in den Tests selbst, lern.js)
(function(){
const today = () => new Date().toLocaleDateString("sv");
function showToday(){ let t = {}; try { t = JSON.parse(localStorage.getItem("nauka-today")||"{}"); } catch(e){}
  const el = document.getElementById("today"); if (el) el.textContent = "⏱ Heute: " + Math.floor((t.d === today() ? t.s : 0)/60) + " Min."; }
window.NAUKA_HOOK = function(){}; window.NAUKA_OPEN = function(){};
setInterval(showToday, 5000); addEventListener("storage", e => { if (e.key === "nauka-today") showToday(); }); showToday();
})();
// Tagesübersicht für Titus auf der Startseite
(function(){
const API = "https://boofbhgqyniljhzbyyce.supabase.co/rest/v1/rpc/kid_days";
const KEY = "sb_publishable_EKyqMNUro5HbENRLqHb3uQ_Zkws9N3x";
const NAMES = {biologia:"Biologia",zdrowie:"Edukacja zdrowotna",fizyka:"Fizyka",geografia:"Geografia",matematyka:"Matematyka",informatyka:"Informatyka",polski:"Polski",niemiecki:"Niemiecki",angielski:"Angielski",hiszpanski:"Hiszpański",rosyjski:"Rosyjski",grunwald:"Grunwald",komunizm:"Komunizm",bundeslaender:"Bundesländer"};
const css = document.createElement("style");
css.textContent = `.week{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;margin:4px 0 8px}
.week h3{margin:0 0 4px;font-size:18px}.week .sum{color:var(--muted);font-size:15px;margin-bottom:12px}
.bars{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:150px}
.bars div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;font-size:13px;color:var(--muted)}
.bars i{display:block;width:100%;max-width:46px;border-radius:8px 8px 3px 3px;background:#c9d6fb;min-height:4px}
.bars .on i{background:var(--acc)}.bars .td{font-weight:700;color:var(--ink)}
.bars b{color:var(--ink);font-size:14px}`;
document.head.appendChild(css);
const pad = n => String(n).padStart(2,"0");
const dk = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
async function render(){
  const grid = document.getElementById("grid"); if (!grid) return;
  let box = document.getElementById("week");
  if (!box) { box = document.createElement("div"); box.id = "week"; box.className = "week"; grid.prepend(box); }
  let rows = [];
  const dev = localStorage.getItem("nauka-device");
  if (dev) { try { const r = await fetch(API, {method:"POST", headers:{"apikey":KEY,"Content-Type":"application/json"}, body: JSON.stringify({p_device:dev, p_days:7})}); if (r.ok) rows = await r.json(); } catch(e){} }
  const by = {}; rows.forEach(r => by[r.d] = r);
  let lt = {}; try { lt = JSON.parse(localStorage.getItem("nauka-today")||"{}"); } catch(e){}
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate()-i); const k = dk(d);
    let sec = by[k] ? by[k].sec : 0; if (i === 0 && lt.d === k) sec = Math.max(sec, lt.s||0);
    days.push({k, d, sec, ex: by[k] ? by[k].ex : 0, ok: by[k] ? by[k].ok : 0, subj: by[k] && by[k].subj ? Object.keys(by[k].subj) : []}); }
  const max = Math.max(600, ...days.map(x => x.sec)), tot = days.reduce((a,x)=>a+x.sec,0), act = days.filter(x => x.sec >= 300).length;
  const m = s => Math.round(s/60);
  box.innerHTML = `<h3>📅 Moja nauka · Meine Lernzeit</h3><div class="sum">Ostatnie 7 dni · Letzte 7 Tage: <b>${m(tot)} min</b> · Dni nauki · Lerntage: <b>${act} / 7</b></div>
  <div class="bars">${days.map((x,i) => `<div class="${x.sec>=300?"on":""} ${i===6?"td":""}" title="${x.subj.map(s=>NAMES[s]||s).join(", ")}"><b>${m(x.sec)}</b><i style="height:${Math.max(3, 100*x.sec/max)}%"></i><span>${i===6 ? "Dziś" : x.d.toLocaleDateString("pl-PL",{weekday:"short"})}</span></div>`).join("")}</div>
  <div class="sum" style="margin:10px 0 0">Kolorowy słupek = co najmniej 5 minut nauki · Farbiger Balken = mindestens 5 Minuten gelernt</div>`;
}
window.NAUKA_WEEK = render;
render(); addEventListener("hashchange", () => { if (!location.hash.slice(1)) render(); });
})();
(function(){ const el = document.getElementById("today"); if (el) { el.style.cursor = "pointer"; el.title = "Meine Lernzeit"; el.onclick = () => { location.hash = ""; }; } })();
