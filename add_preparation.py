from pathlib import Path
p=Path('/mnt/data/Sunnyvale_Volunteer_Game/index.html')
s=p.read_text(encoding='utf-8')
# Fix asset paths to use the packaged local asset folder.
s=s.replace("roomBg.src='./background.png';roomBg.onerror=()=>{roomBg.onerror=null;roomBg.src='./activity-room.webp'}", "roomBg.src='./assets/backgrounds/social-hub.png';roomBg.onerror=()=>{roomBg.onerror=null;roomBg.src='./assets/backgrounds/social-hub.png'}")
s=s.replace("aliceImage.src='./alice.png'", "aliceImage.src='./assets/characters/alice.png'")
s=s.replace("r.image.src=`./elder-${String(i+1).padStart(2,'0')}.png`", "r.image.src=`./assets/characters/elder-${String(i+1).padStart(2,'0')}.png`")
s=s.replace("organiser.image.src='./elder-06.png'", "organiser.image.src='./assets/characters/organiser.png'")
# Scene 2 completion now leads to the end-of-day sign-out register.
s=s.replace("document.querySelector('#continueAfterScene2').onclick=()=>{document.querySelector('#scene2Complete').classList.remove('show');phase='nextSceneReady';document.querySelector('#taskText').textContent='Scene 2 is complete. More activities can be added here.';showToast('You have completed this Word Search activity.')};", "document.querySelector('#continueAfterScene2').onclick=()=>{document.querySelector('#scene2Complete').classList.remove('show');if(window.showVolunteerSignOut)window.showVolunteerSignOut();};")
# Start the original social hub only after preparation sign-in. Replace initial auto-start.
s=s.replace("resize();draw();updateStatus();showIntro();", "resize();draw();updateStatus();")
# Insert preparation UI immediately after body tag.
prep_html = r'''
<body class="prep-open">
<div id="prepOverlay" class="prep-overlay" aria-label="Alice's first volunteering day preparation">
  <div class="prep-background" aria-hidden="true"></div>
  <div class="prep-frame">
    <header class="prep-topbar">
      <div class="prep-brand"><span class="prep-flower">✿</span><span>Sunnyvale Social Hub<small>Alice's First Volunteering Day</small></span></div>
      <div class="prep-score-pill">⭐ Preparation Score: <strong id="prepScore">0</strong></div>
    </header>
    <nav class="prep-progress" aria-label="Preparation progress">
      <span data-progress="1">1&nbsp; Outfit</span><i>›</i><span data-progress="2">2&nbsp; Accessories</span><i>›</i><span data-progress="3">3&nbsp; Backpack</span><i>›</i><span data-progress="4">4&nbsp; Register</span><i>›</i><span data-progress="5">5&nbsp; Ready</span>
    </nav>
    <main class="prep-main">
      <aside class="prep-alice-panel">
        <div class="prep-alice-label">Your volunteer</div>
        <img src="./assets/characters/alice.png" alt="Alice wearing her orange jumper and skirt" class="prep-alice-image">
        <div class="prep-alice-name">Alice</div>
        <div class="prep-selection-summary" id="prepSummary">Let's get ready for your first day!</div>
      </aside>
      <section class="prep-workspace">
        <div class="prep-step-heading"><div><div class="prep-eyebrow" id="prepEyebrow">WELCOME</div><h1 id="prepTitle">Alice's First Volunteering Day</h1><p id="prepDescription">Today is Alice's first day at Sunnyvale Social Hub. Let's get ready!</p></div></div>
        <div id="prepStepContent" class="prep-step-content"></div>
        <div class="prep-feedback" id="prepFeedback" aria-live="polite">Choose carefully. Each confirmed suitable choice earns 1 point; an unsuitable choice loses 1 point.</div>
        <div class="prep-nav"><button type="button" class="prep-btn prep-btn-light" id="prepBack" hidden>← Back</button><span class="prep-nav-spacer"></span><button type="button" class="prep-btn prep-btn-green" id="prepNext">Let's Get Ready! →</button></div>
      </section>
    </main>
    <footer class="prep-footnote">A learning simulation · Follow the actual social hub's instructions and dress code.</footer>
  </div>
</div>

<div id="signOutOverlay" class="prep-overlay signout-overlay" hidden>
  <div class="prep-background" aria-hidden="true"></div>
  <div class="signout-card-wrap">
    <section class="register-paper">
      <div class="register-clip"></div>
      <div class="register-kicker">SUNNYVALE SOCIAL HUB</div>
      <h2>Volunteer Attendance Register</h2>
      <p class="register-intro" id="signOutIntro">Your volunteering session has finished. Please complete your sign-out time.</p>
      <div class="register-table">
        <div class="register-head"><span>Name</span><span>Time In</span><span>Time Out</span></div>
        <div class="register-row"><strong id="signOutName">—</strong><strong id="signOutTimeIn">—</strong><span><input id="signOutTime" type="time" aria-label="Time out"></span></div>
      </div>
      <div class="register-error" id="signOutError" role="alert"></div>
      <button type="button" class="prep-btn prep-btn-green register-submit" id="signOutSubmit">Sign Out</button>
      <div class="signout-success" id="signOutSuccess" hidden>
        <div class="success-stamp">✓</div>
        <h3>Thank you, Alice!</h3>
        <p>Your attendance record is complete.</p>
        <div class="completed-register" id="completedRegister"></div>
        <button type="button" class="prep-btn prep-btn-green" id="finishVolunteerDay">Finish</button>
      </div>
    </section>
  </div>
</div>
'''
s=s.replace('<body>', prep_html, 1)
# Insert styles before closing style tag.
css = r'''
/* Scene 0: first-day preparation */
body.prep-open>header,body.prep-open>main,body.prep-open>footer{visibility:hidden;pointer-events:none}
.prep-overlay{position:fixed;inset:0;z-index:1000;overflow:auto;background:#e8d4b8;color:#4b4035;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
.prep-overlay[hidden]{display:none!important}
.prep-background{position:fixed;inset:0;background-image:linear-gradient(90deg,rgba(251,241,222,.26),rgba(251,241,222,.42)),url('./assets/backgrounds/dorm.png');background-size:cover;background-position:center;background-repeat:no-repeat;filter:saturate(.95)}
.prep-frame{position:relative;z-index:1;max-width:1380px;min-height:100vh;margin:0 auto;padding:18px 24px 12px;display:flex;flex-direction:column;gap:12px}
.prep-topbar{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 14px;background:#fff9ebed;border:2px solid #fffdf6;border-radius:17px;box-shadow:0 6px 18px #55402a20}
.prep-brand{display:flex;align-items:center;gap:10px;font-weight:850;font-size:16px;color:#425b45}.prep-brand small{display:block;color:#86735e;font-size:10px;letter-spacing:.08em;font-weight:700}.prep-flower{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;background:#608466;color:white;font-size:21px}
.prep-score-pill{border:2px solid #d5b875;background:#fff1c8;border-radius:99px;padding:8px 14px;font-weight:800;font-size:13px;white-space:nowrap;color:#654b2f}.prep-score-pill strong{font-size:18px}
.prep-progress{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:9px 12px;background:#fff9ece8;border:1px solid #fff;border-radius:14px;color:#887762;font-size:11px;font-weight:800}.prep-progress span{padding:7px 12px;border-radius:99px;background:#eee3d2}.prep-progress span.active{background:#668a68;color:white;box-shadow:0 2px 0 #49694b}.prep-progress span.done{background:#dce9d5;color:#4e704e}.prep-progress i{font-style:normal;color:#b29b7a;font-size:18px}
.prep-main{display:grid;grid-template-columns:205px minmax(0,1fr);gap:14px;flex:1;min-height:0}.prep-alice-panel{background:#fffaf0ed;border:2px solid #fff;border-radius:19px;padding:14px 12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;box-shadow:0 8px 22px #59432c20;min-height:360px}.prep-alice-label{font-size:10px;letter-spacing:.12em;color:#8b7962;font-weight:900;text-transform:uppercase}.prep-alice-image{width:min(100%,150px);height:260px;object-fit:contain;object-position:center bottom;image-rendering:pixelated;margin:5px 0}.prep-alice-name{font:700 19px Georgia,serif;color:#76543a}.prep-selection-summary{width:100%;margin-top:9px;padding:9px;background:#f4ead8;border-radius:11px;font-size:11px;line-height:1.55;color:#685742;min-height:62px}
.prep-workspace{background:#fffaf0f2;border:2px solid #fff;border-radius:20px;padding:16px 18px;box-shadow:0 8px 24px #59432c20;display:flex;flex-direction:column;min-width:0}.prep-step-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.prep-eyebrow{font-size:10px;letter-spacing:.16em;font-weight:900;color:#9b805b}.prep-step-heading h1{font:600 clamp(21px,2.4vw,30px)/1.1 Georgia,serif;color:#425b45;margin:4px 0 6px}.prep-step-heading p{margin:0 0 12px;color:#776b5a;font-size:12px;line-height:1.5}.prep-step-content{flex:1;min-height:0}.prep-feedback{margin-top:10px;border:1px solid #e3d6c1;background:#f6efdf;border-radius:12px;padding:9px 11px;color:#625640;font-size:11px;line-height:1.5;min-height:38px}.prep-feedback.good{background:#e8f1e4;border-color:#cbdcc5;color:#466647}.prep-feedback.bad{background:#faeae4;border-color:#e8c9bd;color:#885242}.prep-nav{display:flex;align-items:center;gap:10px;margin-top:12px}.prep-nav-spacer{flex:1}.prep-btn{border:0;border-radius:99px;padding:10px 17px;font-size:12px;font-weight:850;cursor:pointer;box-shadow:0 3px 0 #c6b59b;transition:transform .12s,filter .12s}.prep-btn:hover{filter:brightness(1.03);transform:translateY(-1px)}.prep-btn:disabled{opacity:.42;cursor:not-allowed;transform:none}.prep-btn-green{background:#5e8064;color:white;box-shadow:0 3px 0 #45624a}.prep-btn-light{background:#eee3d2;color:#665641}
.prep-welcome{display:grid;grid-template-columns:minmax(0,1fr) 230px;align-items:center;gap:15px;min-height:270px}.prep-welcome-card{background:#fff1d9;border:2px solid #e8d3ad;border-radius:17px;padding:18px}.prep-welcome-card h2{font:600 25px Georgia,serif;margin:0 0 10px;color:#715035}.prep-welcome-card p{font-size:13px;line-height:1.7;color:#665641}.prep-welcome-alice{width:100%;height:265px;object-fit:contain;image-rendering:pixelated}
.prep-groups{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.prep-group{background:#f8f0e2;border:1px solid #e8d9c2;border-radius:13px;padding:9px;min-width:0}.prep-group h3{margin:0 0 8px;color:#5a654c;font:700 14px Georgia,serif}.prep-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.prep-option{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-width:0;min-height:115px;padding:7px 5px 6px;border:2px solid #e0d1b8;border-radius:11px;background:#fffaf1;color:#554837;cursor:pointer;text-align:center}.prep-option img{width:100%;height:67px;object-fit:contain;image-rendering:pixelated}.prep-option strong{font-size:10px;line-height:1.25}.prep-option small{font-size:9px;color:#8b7b67}.prep-option.selected{border-color:#5e8660;background:#eaf2e4;box-shadow:0 0 0 2px #6b946033}.prep-option.selected:after{content:'✓';position:absolute;right:5px;top:3px;width:18px;height:18px;border-radius:50%;background:#5e8064;color:white;font-size:12px;display:grid;place-items:center;font-weight:900}.prep-option.multi-selected{border-color:#5e8660;background:#eaf2e4}.prep-option .item-tag{font-size:8px;border-radius:99px;padding:2px 5px;background:#f0e6d3;color:#7a684f}
.prep-accessory-layout,.prep-bag-layout{display:grid;grid-template-columns:minmax(0,1fr) 175px;gap:12px}.prep-item-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.prep-bag-preview{background:#f7ecdb;border:1px solid #e5d3b8;border-radius:13px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}.prep-bag-preview img{width:100px;height:105px;object-fit:contain}.prep-bag-preview strong{font:700 14px Georgia,serif;color:#5e634c}.prep-bag-preview ul{padding-left:17px;margin:6px 0 0;text-align:left;font-size:10px;line-height:1.5;color:#75634c;max-height:100px;overflow:auto;width:100%}.prep-note{font-size:10px;color:#80715b;line-height:1.45;margin:8px 0 0}
.prep-register-layout{display:grid;grid-template-columns:minmax(0,1fr) 180px;gap:14px;align-items:center}.prep-register-illustration{width:100%;max-width:185px;justify-self:center;filter:drop-shadow(0 5px 6px #61482b25)}.register-form{background:#f9f1e3;border:1px solid #e8d7bd;border-radius:13px;padding:13px;display:grid;gap:10px}.register-form label{display:grid;gap:4px;font-size:11px;font-weight:800;color:#695a45}.register-form input{width:100%;border:1px solid #cbb99d;border-radius:8px;background:#fffdf7;padding:9px 10px;color:#4d4337;font:14px system-ui}.register-hint{font-size:10px;color:#88775f;line-height:1.5}.prep-ready{display:grid;grid-template-columns:170px minmax(0,1fr);align-items:center;gap:18px;background:#edf3e6;border:1px solid #d4e1ca;border-radius:16px;padding:17px}.prep-ready img{width:100%;height:220px;object-fit:contain}.prep-ready h2{font:600 27px Georgia,serif;color:#466848;margin:0 0 9px}.prep-ready p{font-size:13px;line-height:1.6;color:#5c6e56}.prep-ready .ready-score{font-weight:900;font-size:18px;color:#4f764e}
.prep-footnote{text-align:center;color:#fff9e9;text-shadow:0 1px 3px #4e3c2c;font-size:10px;padding:3px}
.signout-overlay{z-index:1200;display:grid;place-items:center;padding:18px;background:#2c332bdc;backdrop-filter:blur(4px)}.signout-card-wrap{position:relative;width:min(620px,100%);max-height:96vh;overflow:auto}.register-paper{position:relative;background:#fff9eb;border:4px solid #856344;border-radius:14px;padding:28px 25px 22px;box-shadow:0 9px 0 #583e2c,0 20px 50px #161b1688;text-align:center;color:#4d4034}.register-clip{position:absolute;left:calc(50% - 35px);top:-4px;width:70px;height:22px;border-radius:0 0 9px 9px;background:#b9b9ae;border:3px solid #74695c;border-top:0}.register-kicker{font-size:10px;letter-spacing:.18em;color:#9a7d57;font-weight:900;margin-top:7px}.register-paper h2{font:600 25px Georgia,serif;margin:7px 0;color:#4f6049}.register-intro{font-size:12px;line-height:1.5;color:#76664f}.register-table{border:1px solid #c8b69b;margin:18px 0 10px;background:#fffdf7}.register-head,.register-row{display:grid;grid-template-columns:1.2fr 1fr 1fr}.register-head span{padding:10px 4px;background:#eee1cc;border-right:1px solid #c8b69b;font-size:11px;font-weight:900}.register-row>*{min-width:0;padding:14px 4px;border-top:1px solid #c8b69b;border-right:1px solid #c8b69b;display:flex;align-items:center;justify-content:center;font-size:13px}.register-row>*:last-child,.register-head span:last-child{border-right:0}.register-row input{width:100%;min-width:0;border:1px solid #c5b18f;border-radius:6px;padding:7px 3px;background:#fffaf0;color:#4b4035;font-size:13px}.register-error{min-height:18px;color:#a34e43;font-size:11px}.register-submit{min-width:155px}.signout-success{margin-top:16px;padding-top:10px;border-top:1px dashed #c9b797}.signout-success[hidden]{display:none!important}.success-stamp{margin:0 auto 8px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#e2efd9;color:#4e7a4d;font-size:25px;font-weight:900}.signout-success h3{margin:5px;color:#4b704e;font:600 22px Georgia,serif}.signout-success p{font-size:12px;color:#78684f}.completed-register{font-size:12px;line-height:1.9;background:#f7efdF;border-radius:9px;padding:8px;margin:10px 0;text-align:left}
@media(max-width:850px){.prep-frame{padding:10px;gap:8px}.prep-main{grid-template-columns:135px minmax(0,1fr)}.prep-alice-panel{min-height:300px;padding:9px}.prep-alice-image{height:205px}.prep-groups{grid-template-columns:1fr}.prep-group{padding:7px}.prep-options{grid-template-columns:repeat(4,minmax(0,1fr))}.prep-option{min-height:100px}.prep-option img{height:55px}.prep-accessory-layout,.prep-bag-layout{grid-template-columns:minmax(0,1fr) 135px}.prep-item-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.prep-progress{gap:5px}.prep-progress span{padding:6px 8px;font-size:9px}}
@media(max-width:620px){.prep-frame{padding:7px;min-height:100vh}.prep-topbar{padding:7px 9px}.prep-brand{font-size:13px}.prep-brand small{font-size:8px}.prep-score-pill{font-size:10px;padding:6px 9px}.prep-score-pill strong{font-size:14px}.prep-progress{gap:3px;padding:6px 4px}.prep-progress span{padding:5px 6px;font-size:8px}.prep-progress i{font-size:12px}.prep-main{grid-template-columns:1fr;gap:7px}.prep-alice-panel{display:none}.prep-workspace{padding:11px;border-radius:15px;min-height:calc(100vh - 150px)}.prep-step-heading h1{font-size:22px}.prep-step-heading p{font-size:11px}.prep-groups{gap:7px}.prep-group h3{font-size:12px}.prep-options{grid-template-columns:repeat(2,minmax(0,1fr))}.prep-option{min-height:104px}.prep-option img{height:58px}.prep-option strong{font-size:10px}.prep-accessory-layout,.prep-bag-layout{grid-template-columns:1fr}.prep-item-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.prep-bag-preview{flex-direction:row;gap:10px}.prep-bag-preview img{width:70px;height:72px}.prep-bag-preview ul{max-height:72px}.prep-welcome{grid-template-columns:1fr;min-height:0}.prep-welcome-alice{display:none}.prep-welcome-card{padding:14px}.prep-welcome-card h2{font-size:22px}.prep-register-layout{grid-template-columns:1fr}.prep-register-illustration{display:none}.prep-ready{grid-template-columns:95px minmax(0,1fr);padding:10px;gap:8px}.prep-ready img{height:150px}.prep-ready h2{font-size:21px}.prep-ready p{font-size:11px}.prep-nav{margin-top:auto}.prep-footnote{font-size:9px}.register-paper{padding:24px 10px 15px}.register-paper h2{font-size:21px}.register-row>*{font-size:11px;padding:10px 2px}.register-head span{font-size:9px}.register-row input{font-size:11px}.signout-card-wrap{max-height:98vh}}
'''
s=s.replace('</style>', css+'\n</style>', 1)
# Append preparation controller script after original script.
prep_js = r'''
<script src="./assets/js/preparation.js"></script>
'''
s=s.replace('</body>', prep_js+'</body>', 1)
p.write_text(s,encoding='utf-8')
print('patched index',len(s))
