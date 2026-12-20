// Lernstatistik direkt im Test: aktive Zeit, Übungen, Testergebnisse
(function(){
if (window.__lernTrack) return; window.__lernTrack = 1;
const API = "https://boofbhgqyniljhzbyyce.supabase.co/rest/v1/rpc/log_event";
const KEY = "sb_publishable_EKyqMNUro5HbENRLqHb3uQ_Zkws9N3x";
const MAXP = {biologia:40,zdrowie:30,fizyka:36,geografia:34,matematyka:46,informatyka:40,polski:46,niemiecki:32,angielski:38,hiszpanski:36,rosyjski:39,grunwald:40,komunizm:40,bundeslaender:40};
const SUBJ = (location.pathname.match(/\/nauka\/([^\/]+)\//) || [])[1];
if (!SUBJ) return;
const IDLE = 180000, TICK = 5;
const rawGet = Storage.prototype.getItem, rawSet = Storage.prototype.setItem;
const get = k => { try { return rawGet.call(localStorage, k); } catch(e) { return null; } };
const set = (k,v) => { try { rawSet.call(localStorage, k, v); } catch(e) {} };
let dev = get("nauka-device"); if (!dev) { dev = Math.random().toString(36).slice(2,10); set("nauka-device", dev); }
function send(kind, data, keep){
  if (get("nauka-notrack") === "1") return;
  try { fetch(API, {method:"POST", keepalive:!!keep, headers:{"apikey":KEY,"Content-Type":"application/json"},
    body: JSON.stringify({p_device:dev, p_subject:SUBJ, p_kind:kind, p_data:data||{}})}).catch(()=>{}); } catch(e){}
}
let last = Date.now(); const poke = () => { last = Date.now(); };
["pointerdown","touchstart","touchmove","mousedown","keydown","wheel","input","scroll","click"].forEach(ev => {
  addEventListener(ev, poke, {passive:true, capture:true}); document.addEventListener(ev, poke, {passive:true, capture:true}); });
// Zeit
const today = () => new Date().toLocaleDateString("sv");
function addToday(s){ let t = {}; try { t = JSON.parse(get("nauka-today")||"{}"); } catch(e){} set("nauka-today", JSON.stringify({d:today(), s:(t.d===today() ? t.s : 0) + s})); }
let acc = 0;
function flush(keep){ if (acc >= 5) send("time", {sec: Math.min(acc,900)}, keep); acc = 0; }
setInterval(() => { if (!document.hidden && Date.now() - last < IDLE) { acc += TICK; addToday(TICK); } }, TICK*1000);
setInterval(() => flush(false), 30000);
addEventListener("visibilitychange", () => { if (document.hidden) flush(true); else poke(); });
addEventListener("pagehide", () => flush(true));
// Übungen und Tests: Speichern des Lernstands mitlesen
Storage.prototype.setItem = function(k, v){
  let o = null;
  if (this === localStorage && /-state-v\d$/.test(k)) { try { o = JSON.parse(rawGet.call(this, k) || "{}") || {}; } catch(e){ o = {}; } }
  const r = rawSet.call(this, k, v);
  if (o) { try {
    const n = JSON.parse(v) || {}, oq = o.qc||{}, nq = n.qc||{}, ns = n.solved||{};
    for (const q of Object.keys(nq)) if (!oq[q]) send("ex", {k:q, ok:!!ns[q]});
    if (n.submitted && !o.submitted) {
      const sc = Object.values(n.score||{}).reduce((a,b)=>a+(+b||0),0);
      send("test", {score: Math.round(sc*10)/10, max: MAXP[SUBJ]||null});
    }
    poke();
  } catch(e){} }
  return r;
};
send("open", {});
})();
