# الصحة المهنية - PWA + sync (separate from the clinic app)
Files: index.html (the form file, with PWA + sync hooks added, license lock untouched), manifest.json, sw.js, icons, sync.js, firebase-config.js (empty), firestore.rules.
Needs (NOT the clinic project clinic-b1149):
1. New GitHub repo (e.g. ohs-app) with Pages on. Upload this folder.
2. New Firebase project (Spark). Enable Auth > Email/Password, create ONE user (the owner), keep sign-ups off. Create Firestore, paste firestore.rules. Add the Pages domain to Auth > authorized domains.
3. Paste the web app config into firebase-config.js (apiKey, authDomain, projectId, appId).
Sync: whole-state last-write-wins every ~8s when online, pull on open/online. Photos and the license keys stay on each device. Per-device activation code still needed on each phone.
Test locally: python3 -m http.server in this folder.
