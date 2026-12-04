/* OHS sync: one Firestore doc per user, last-write-wins on the whole state. Photos (ohsph) and license keys are NOT synced. ohsdb = saved facilities. */
(function(){
 var cfg=window.OHS_FIREBASE; if(!cfg||!cfg.apiKey||!window.firebase)return;
 var KEYS=['ohs','ohsF','ohssc','ohsdb'], TS='ohs-sync-ts', LAST='ohs-sync-last';
 firebase.initializeApp(cfg); var auth=firebase.auth(), db=firebase.firestore();
 var ui=document.createElement('button'); ui.style.cssText='position:fixed;bottom:8px;right:8px;z-index:999;font:12px sans-serif;padding:6px 10px;border-radius:14px;border:1px solid #0f766e;background:#fff;color:#0f766e';
 document.body.appendChild(ui); function st(t){ui.textContent=t}
 var ref=null, timer=null;
 function snap(){var o={};KEYS.forEach(function(k){o[k]=localStorage.getItem(k)});return o}
 function sig(o){return JSON.stringify(o)}
 function push(){ if(!ref)return; var o=snap(), ts=Date.now(); if(sig(o).length>900000){st('البيانات كبيرة على المزامنة');return}
  ref.set({data:o,ts:ts,device:navigator.userAgent.slice(0,60)}).then(function(){localStorage.setItem(TS,String(ts));localStorage.setItem(LAST,sig(o));st('تمت المزامنة ✔')}).catch(function(){st('فشل المزامنة')}) }
 function pull(){ return ref.get().then(function(d){
  var lts=+localStorage.getItem(TS)||0;
  if(d.exists&&d.data().ts>lts&&sig(snap())===(localStorage.getItem(LAST)||sig(snap()))){ // remote newer and no unsynced local edits
    var r=d.data().data||{}; KEYS.forEach(function(k){if(r[k]!=null)localStorage.setItem(k,r[k])});
    localStorage.setItem(TS,String(d.data().ts));localStorage.setItem(LAST,sig(snap())); location.reload(); return }
  if(sig(snap())!==(localStorage.getItem(LAST)||'')) push(); else st('تمت المزامنة ✔') }) }
 function loop(){ clearInterval(timer); timer=setInterval(function(){ if(navigator.onLine&&sig(snap())!==localStorage.getItem(LAST))push() },8000); window.addEventListener('online',function(){pull()}) }
 function login(){ var e=prompt('إيميل المزامنة'),p=e&&prompt('كلمة المرور'); if(!e||!p)return;
  auth.signInWithEmailAndPassword(e,p).catch(function(){alert('بيانات الدخول غير صحيحة')}) }
 ui.onclick=function(){ if(!auth.currentUser)login(); else pull().then(push) };
 auth.onAuthStateChanged(function(u){ if(!u){st('تسجيل دخول المزامنة');ref=null;return} ref=db.collection('ohs').doc(u.uid); st('جارٍ المزامنة…'); pull(); loop() });
})();
