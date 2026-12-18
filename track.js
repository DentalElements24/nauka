// Lernstatistik: misst aktive Lernzeit, gelöste Übungen und Testergebnisse
(function(){
const API = "https://boofbhgqyniljhzbyyce.supabase.co/rest/v1/rpc/log_event";
const KEY = "sb_publishable_EKyqMNUro5HbENRLqHb3uQ_Zkws9N3x";
const MAXP = {biologia:40,zdrowie:30,fizyka:36,geografia:34,matematyka:46,informatyka:40,polski:46,niemiecki:32,angielski:38,hiszpanski:36,rosyjski:39,grunwald:40,komunizm:40,bundeslaender:40};
const IDLE = 120000, TICK = 5;
const ls = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let dev = ls.get("nauka-device"); if (!dev) { dev = Math.random().toString(36).slice(2,10); ls.set("nauka-device", dev); }
const off = () => ls.get("nauka-notrack") === "1";
function send(subject, kind, data, keep){
  if (off()) return;
  try { fetch(API, {method:"POST", keepalive:!!keep, headers:{"apikey":KEY,"Content-Type":"application/json"},
    body: JSON.stringify({p_device:dev, p_subject:subject, p_kind:kind, p_data:data||{}})}).catch(()=>{}); } catch(e){}
}
const cur = () => (window.NAUKA_CURRENT && window.NAUKA_CURRENT()) || "";
let last = Date.now(); const poke = () => { last = Date.now(); };
["pointerdown","keydown","wheel","touchstart","input"].forEach(ev => addEventListener(ev, poke, {passive:true, capture:true}));
window.NAUKA_HOOK = function(frame){
  try { const d = frame.contentWindow;
    ["pointerdown","keydown","wheel","touchstart","input","scroll"].forEach(ev => d.addEventListener(ev, poke, {passive:true, capture:true}));
  } catch(e){}
  poke();
};
// Zeit
const today = () => new Date().toLocaleDateString("sv");
let acc = {};
function todaySec(){ try { const t = JSON.parse(ls.get("nauka-today")||"{}"); return t.d === today() ? t.s : 0; } catch(e){ return 0; } }
function addToday(s){ ls.set("nauka-today", JSON.stringify({d:today(), s:todaySec()+s})); }
function showToday(){ const el = document.getElementById("today"); if (el) el.textContent = "⏱ Heute: " + Math.floor(todaySec()/60) + " Min."; }
function flush(keep){ for (const [s,sec] of Object.entries(acc)) if (sec >= 5) send(s, "time", {sec: Math.min(sec,900)}, keep); acc = {}; }
setInterval(() => {
  const s = cur();
  if (s && !document.hidden && Date.now() - last < IDLE) { acc[s] = (acc[s]||0) + TICK; addToday(TICK); showToday(); }
}, TICK*1000);
setInterval(() => flush(false), 60000);
addEventListener("visibilitychange", () => { if (document.hidden) flush(true); });
addEventListener("pagehide", () => flush(true));
showToday();
// Übungen und Tests: die Testseiten speichern ihren Stand im gleichen Speicher
addEventListener("storage", e => {
  if (!e.key || !/-state-v\d$/.test(e.key)) return;
  const s = cur(); if (!s) return;
  let o = {}, n = {};
  try { o = JSON.parse(e.oldValue||"{}")||{}; n = JSON.parse(e.newValue||"{}")||{}; } catch(x){ return; }
  const oq = o.qc||{}, nq = n.qc||{}, ns = n.solved||{};
  for (const k of Object.keys(nq)) if (!oq[k]) send(s, "ex", {k, ok: !!ns[k]});
  if (n.submitted && !o.submitted) {
    const sc = Object.values(n.score||{}).reduce((a,b)=>a+(+b||0),0);
    send(s, "test", {score: Math.round(sc*10)/10, max: MAXP[s]||null});
  }
  poke();
});
window.NAUKA_OPEN = s => send(s, "open", {});
if (cur()) { send(cur(), "open", {}); const fr = document.querySelector("iframe"); if (fr) window.NAUKA_HOOK(fr); }
})();
