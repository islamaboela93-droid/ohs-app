/* OHS sync: one Firestore doc per user, last-write-wins on the whole state. Photos (ohsph) and license keys are NOT synced. ohsdb = saved facilities. */
(function(){
 var cfg=window.OHS_FIREBASE; if(!cfg||!cfg.apiKey||!window.firebase)return;
 var KEYS=['ohs','ohsF','ohssc','ohsdb'], TS='ohs-sync-ts', LAST='ohs-sync-last';
 firebase.initializeApp(cfg); var auth=firebase.auth(), db=firebase.firestore();
 var ui=document.createElement('button'); ui.style.cssText='position:fixed;bottom:8px;right:8px;z-index:999;font:12px sans-serif;padding:6px 10px;border-radius:14px;border:1px solid #0b5fa5;background:#fff;color:#0b5fa5';
 document.body.appendChild(ui); function st(t){ui.textContent=t}
 var ref=null, timer=null;
 function snap(){var o={};KEYS.forEach(function(k){o[k]=localStorage.getItem(k)});return o}
 function sig(o){return JSON.stringify(o)}
 function push(){ if(!ref)return; var o=snap(), ts=Date.now(); if(sig(o).length>900000){st('البيانات كبيرة على المزامنة');return}
  ref.set({data:o,ts:ts,device:navigator.userAgent.slice(0,60)}).then(function(){localStorage.setItem(TS,String(ts));localStorage.setItem(LAST,sig(o));localStorage.setItem('ohs-sync-at',String(Date.now()));st(okTxt())}).catch(function(){st(devOn()&&!auth.currentUser?'المزامنة متوقفة (الجهاز غير مفعّل؟)':'فشل المزامنة')}) }
 function okTxt(){var d=new Date();return 'تمت المزامنة ✔ '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
 function arr(v){try{var a=JSON.parse(v||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
 function hasData(o){return arr(o.ohsdb).length>0||!!o.ohsF||!!o.ohs}
 function mergeDb(a,b){var m={};a.concat(b).forEach(function(r){if(r&&r.id&&(!m[r.id]||(r.ts||0)>=(m[r.id].ts||0)))m[r.id]=r});return Object.keys(m).map(function(k){return m[k]})}
 function pull(){ return ref.get().then(function(d){
  var lts=+localStorage.getItem(TS)||0, loc=snap(), last=localStorage.getItem(LAST);
  var dirty=last===null?hasData(loc):sig(loc)!==last;
  if(d.exists&&d.data().ts>lts){
    var r=d.data().data||{};
    if(hasData(loc)){try{localStorage.setItem('ohs-snap-pre',JSON.stringify({ts:Date.now(),why:'sync',db:localStorage.getItem('ohsdb')}))}catch(e){}}
    if(!dirty){ KEYS.forEach(function(k){if(r[k]!=null)localStorage.setItem(k,r[k]);else localStorage.removeItem(k)});
      localStorage.setItem(TS,String(d.data().ts));localStorage.setItem(LAST,sig(snap())); location.reload(); return }
    /* local edits not yet synced: merge facilities by id (newer wins), keep local for the rest */
    localStorage.setItem('ohsdb',JSON.stringify(mergeDb(arr(r.ohsdb),arr(loc.ohsdb))));
    ['ohs','ohsF','ohssc'].forEach(function(k){if(loc[k]==null&&r[k]!=null)localStorage.setItem(k,r[k])});
    localStorage.setItem(TS,String(d.data().ts)); push(); setTimeout(function(){location.reload()},1500); return }
  if(dirty||!d.exists) push(); else {localStorage.setItem('ohs-sync-at',String(Date.now()));st(okTxt())} }).catch(function(){st(devOn()&&!auth.currentUser?'المزامنة متوقفة (الجهاز غير مفعّل؟)':'فشل المزامنة')}) }
 function loop(){ clearInterval(timer); timer=setInterval(function(){ if(navigator.onLine&&sig(snap())!==localStorage.getItem(LAST))push() },8000); if(!window.__ohsL){window.__ohsL=1;window.addEventListener('online',function(){ref&&pull()});document.addEventListener('visibilitychange',function(){if(!document.hidden&&ref&&navigator.onLine)pull()})} }
 function login(){ var e=prompt('إيميل المزامنة'),p=e&&prompt('كلمة المرور'); if(!e||!p)return;
  auth.signInWithEmailAndPassword(e,p).catch(function(e){alert(e&&(e.code=='auth/network-request-failed')?'مفيش إنترنت':'بيانات الدخول غير صحيحة')}) }
 function did(){try{return localStorage.getItem('ohs-did')||''}catch(e){return''}}
 function devOn(){try{return localStorage.getItem('ohs-dsync')==='1'&&!!did()}catch(e){return false}}
 function startDev(){ref=db.collection('dsync').doc(did());st('جارٍ المزامنة…');pull();loop()}
 ui.onclick=function(){ if(auth.currentUser){pull().then(push);return}
  if(devOn()){pull().then(push);return}
  if(did()&&confirm('تشغيل المزامنة على هذا الجهاز بزر واحد؟\nموافق = تشغيل (بدون إيميل)\nإلغاء = دخول بإيميل المزامنة')){
   try{localStorage.setItem('ohs-dsync','1')}catch(e){} startDev(); return}
  login() };
 auth.onAuthStateChanged(function(u){ if(!u){ if(devOn()){startDev();return} st('تشغيل المزامنة');ref=null;return} ref=db.collection('ohs').doc(u.uid); st('جارٍ المزامنة…'); pull(); loop() });
})();
