/* Scene 3 – Safe volunteering in the garden. Uses the original game canvas,
   Alice and resident sprites, movement keys, decision score and register. */
const gardenBg = new Image();
gardenBg.src = './assets/backgrounds/garden.jpg';
const gardenEl = id => document.getElementById(id);
const gardenCases = [
  {
    title:'A resident has fallen', review:'Responding to a fall', resident:0, x:318, y:374, fallen:true,
    task:'A resident has fallen on the garden path. Go over and see what happened.',
    quote:'Oh dear! I’ve fallen over and my hip hurts. Could you lift me up, please?',
    choices:['Lift the resident up by yourself.','Do not lift him. Stay with him and call the organiser immediately.'],
    incorrect:'Lifting someone after a fall can make an injury worse and put both of you at risk. Alice is not trained to lift or assess the resident. Stay with him, keep him comfortable and call staff immediately. If serious injury is suspected, follow emergency procedures.',
    correct:'You helped without moving the resident. Stay nearby, reassure him and alert staff immediately. A person who may have a hip, head, neck or back injury, or who cannot get up, needs emergency help.',
    response:'“Please stay still. I’m here with you. I’ll call the organiser right away.”',
    portrait:'elder-01.png'
  },
  {
    title:'A request for medicine', review:'Handling medication', resident:1, x:515, y:264,
    task:'Another resident is calling for Alice. Go and find out what he needs.',
    quote:'I have a headache. Could you give me one of my painkillers from my bag, please?',
    choices:['Give him the medicine he asks for.','Do not give him medicine. Ask an authorised member of staff to help.'],
    incorrect:'Volunteers should not hand out medication unless their role specifically authorises it and they are trained. The wrong medicine or dose, allergies and interactions can cause harm. Ask authorised staff to check and assist.',
    correct:'You stayed within your volunteer role. Authorised staff can check the medicine, dose and the resident’s needs before helping him.',
    response:'“I’m sorry, I’m not allowed to give out medicine, but I can ask a member of staff to help you.”',
    portrait:'elder-02.png'
  },
  {
    title:'A request for private information', review:'Protecting personal information', resident:4, x:720, y:146,
    task:'A third resident would like to speak to Alice. Walk over to her.',
    quote:'You’re so lovely, Alice! Could I have your personal phone number and home address so we can keep in touch?',
    choices:['Share your private phone number and home address.','Politely decline and suggest contacting the social hub instead.'],
    incorrect:'Sharing private contact details can compromise your privacy and blur professional boundaries. You can be warm and friendly without sharing personal information. Use the social hub’s approved contact channels instead.',
    correct:'You respected your privacy while treating the resident kindly. Keeping contact through the social hub protects both the resident and the volunteer.',
    response:'“That’s very kind of you! I keep my personal details private, but you can contact me through the social hub.”',
    portrait:'elder-05.png'
  }
];
let gardenIndex=0, gardenScore=0, gardenResults=[], gardenAutoTarget=null, gardenStaffCalled=false;
const gardenSigned = n => n>0?'+'+n:String(n);
const gardenActive = () => gardenCases[gardenIndex];
function gardenHeight(y){return Math.max(93,Math.min(123,91+y*.07))}
function gardenPath(x,y){return x>=68&&x<=793&&y>=55&&y<=514&&Math.abs(y-(535-.57*x))<=36}
function resetGardenUI(){
  document.body.classList.remove('garden-active');
  gardenEl('gardenModal').hidden=true;gardenEl('gardenComplete').hidden=true;gardenEl('gardenGuide').hidden=true;gardenEl('gardenScoreWrap').hidden=true;
  gardenEl('helpedLabel').textContent='Residents helped:';
  document.querySelector('.intro h1').textContent='Word Search Activity Preparation';
  document.querySelector('.intro p').textContent="Help residents get ready, and respect each person's choice.";
  document.querySelector('.intro .badge').textContent='Sunnyvale Social Hub · Activity time';
  c.setAttribute('aria-label','Sunnyvale Social Hub activity room. Control Alice and help residents prepare for Word Search.');
  gardenAutoTarget=null;
}
function beginScene3(){
  if(phase!=='scene2Complete')return;
  scene=3;phase='gardenPlay';camera={scale:1,x:0,y:0};cameraTransition=null;
  keysClear();hideBubble();clearTimeout(toastTimer);gardenEl('toast').classList.remove('show');gardenEl('toast').textContent='';materialsOnAlice=false;gardenIndex=0;gardenScore=0;gardenResults=[];gardenStaffCalled=false;gardenAutoTarget=null;
  player.x=130;player.y=461;player.facing='left';
  document.body.classList.add('garden-active');
  document.querySelector('.intro h1').textContent='Scene 3 · A Walk in the Garden';
  document.querySelector('.intro p').textContent='Make safe, thoughtful choices as Alice helps three residents.';
  document.querySelector('.intro .badge').textContent='Sunnyvale Social Hub · Garden';
  c.setAttribute('aria-label','Garden. Three residents need help. Select the highlighted resident or move Alice with the arrow keys.');
  gardenEl('gardenGuide').hidden=false;gardenEl('gardenScoreWrap').hidden=false;
  gardenEl('helpedLabel').textContent='Situations completed:';
  gardenEl('mobileGive').textContent='Approach resident';
  gardenEl('tip').innerHTML='Click the highlighted resident · <b>W A S D</b> / <b>arrow keys</b>';
  gardenEl('tip').hidden=false;
  const wrap=document.querySelector('.stage-wrap');wrap.classList.add('scene-changing');setTimeout(()=>wrap.classList.remove('scene-changing'),950);
  updateGardenTask();updateStatus();
}
function updateGardenStatus(){
  gardenEl('helpedCount').textContent=`${gardenResults.length}/3`;
  gardenEl('decisionScore').textContent=gardenSigned(score);
  gardenEl('gardenScore').textContent=gardenSigned(gardenScore);
  gardenEl('gardenDialogScore').textContent=gardenSigned(gardenScore);
}
function updateGardenTask(){
  const r=gardenActive();if(!r)return;
  gardenEl('taskText').textContent=r.task;
  gardenEl('gardenGuideTitle').textContent=`Situation ${gardenIndex+1} of 3`;
  gardenEl('gardenInteract').disabled=false;
}
function drawGardenPerson(img,x,y,h){
  ellipse(x,y-3,Math.max(13,h*.16),5,'#34433055');drawSprite(img,x,y,h);
}
function drawGardenFallen(r){
  const img=residents[r.resident].image,h=118;
  ellipse(r.x,r.y+8,65,13,'#3c472849');
  if(!img.complete||!img.naturalWidth)return;
  const w=h*img.naturalWidth/img.naturalHeight;
  ctx.save();ctx.translate(r.x,r.y);ctx.rotate(-Math.PI/2+.10);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();
}
function drawGardenAlice(){
  const h=gardenHeight(player.y)+5, sprite=aliceSprites[player.facing==='left'?'left':'right'];
  ellipse(player.x,player.y-3,19,5,'#26392366');
  if(!sprite||!sprite.width)return;
  const w=h*sprite.width/sprite.height,bob=player.walking?Math.abs(Math.sin(player.walkPhase))*2:0;
  ctx.save();ctx.translate(player.x,player.y-bob);ctx.rotate(player.walking?Math.sin(player.walkPhase)*.04:0);ctx.imageSmoothingEnabled=false;ctx.drawImage(sprite,-w/2,-h,w,h);ctx.restore();
}
function drawGardenMarker(r,now){
  const y=r.fallen?r.y-44:r.y-gardenHeight(r.y)-21;
  const dy=Math.sin(now/220)*3;
  ctx.save();ctx.translate(r.x,y+dy);
  ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle='#fff5c9';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#80623c';ctx.stroke();
  ctx.beginPath();ctx.moveTo(-5,11);ctx.lineTo(0,17);ctx.lineTo(5,11);ctx.fillStyle='#80623c';ctx.fill();
  ctx.fillStyle='#71522c';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,0);ctx.restore();
}
function drawGarden(now){
  if(gardenBg.complete&&gardenBg.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.drawImage(gardenBg,0,0,W,H)}else{ctx.fillStyle='#a8be78';ctx.fillRect(0,0,W,H)}
  const things=gardenCases.map(r=>({y:r.fallen?r.y+12:r.y,draw:()=>r.fallen?drawGardenFallen(r):drawGardenPerson(residents[r.resident].image,r.x,r.y,gardenHeight(r.y))}));
  if(gardenStaffCalled)things.push({y:399,draw:()=>drawGardenPerson(organiser.image,396,399,112)});
  things.push({y:player.y,draw:drawGardenAlice});things.sort((a,b)=>a.y-b.y).forEach(t=>t.draw());
  if(phase==='gardenPlay'&&gardenActive())drawGardenMarker(gardenActive(),now);
  if(gardenStaffCalled){ctx.save();rr(358,276,78,19,8,'#fffaf0e8','#9b8e72');ctx.font='bold 10px system-ui';ctx.fillStyle='#466349';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Organiser',397,286);ctx.restore()}
}
function gardenHit(p,r){
  if(r.fallen)return Math.abs(p.x-r.x)<=68&&p.y>=r.y-66&&p.y<=r.y+26;
  const h=gardenHeight(r.y);return Math.abs(p.x-r.x)<=33&&p.y>=r.y-h-38&&p.y<=r.y+9;
}
function gardenCanvasClick(p){
  if(phase!=='gardenPlay')return;
  const r=gardenActive();if(!r)return;
  if(gardenHit(p,r)){approachGardenResident();return}
  if(gardenCases.some(q=>gardenHit(p,q)))showToast('Follow the highlighted resident to finish this situation first.');
}
function approachGardenResident(){
  if(phase!=='gardenPlay')return;
  const r=gardenActive();if(!r)return;
  if(Math.hypot(player.x-r.x,player.y-r.y)<96){openGardenDecision();return}
  // Walk along the path towards a point beside, rather than on top of, the resident.
  const x=r.x-(r.fallen?90:76);
  gardenAutoTarget={x,y:535-.57*x};
  gardenEl('gardenInteract').textContent='Walking to resident…';
}
function moveInGarden(dt){
  let dx=0,dy=0;
  if(keys.arrowleft||keys.a)dx--;if(keys.arrowright||keys.d)dx++;if(keys.arrowup||keys.w)dy--;if(keys.arrowdown||keys.s)dy++;
  if(dx||dy){gardenAutoTarget=null;gardenEl('gardenInteract').textContent='Approach resident →'}
  else if(gardenAutoTarget){
    dx=gardenAutoTarget.x-player.x;dy=gardenAutoTarget.y-player.y;
    if(Math.hypot(dx,dy)<=Math.max(5,4*dt)){player.x=gardenAutoTarget.x;player.y=gardenAutoTarget.y;gardenAutoTarget=null;openGardenDecision();return}
    player.facing=dx<0?'right':'left';
  }
  const l=Math.hypot(dx,dy)||1,step=(gardenAutoTarget?4.5:3.2)*dt;
  const nx=player.x+dx/l*step,ny=player.y+dy/l*step;
  if(gardenPath(nx,ny)){player.x=nx;player.y=ny}else{if(gardenPath(nx,player.y))player.x=nx;if(gardenPath(player.x,ny))player.y=ny}
  player.walking=!!(dx||dy);if(player.walking)player.walkPhase=(player.walkPhase+dt*.24)%(Math.PI*2);
}
function openGardenDecision(){
  if(phase!=='gardenPlay')return;
  const r=gardenActive();if(!r)return;
  phase='gardenDecision';keysClear();gardenAutoTarget=null;gardenEl('gardenInteract').textContent='Approach resident →';gardenEl('gardenInteract').disabled=true;
  gardenEl('gardenDialogStep').textContent=`GARDEN · SITUATION ${gardenIndex+1} OF 3`;
  gardenEl('gardenDialogTitle').textContent=r.title;gardenEl('gardenQuote').textContent='“'+r.quote+'”';gardenEl('gardenPortrait').src='./assets/characters/'+r.portrait;
  gardenEl('gardenQuestion').hidden=false;gardenEl('gardenFeedback').hidden=true;
  const list=gardenEl('gardenChoices');list.replaceChildren();
  r.choices.forEach((label,i)=>{const b=document.createElement('button');b.type='button';const letter=document.createElement('span');letter.textContent=i===0?'A':'B';b.append(letter,document.createTextNode(label));b.onclick=()=>resolveGardenChoice(i);list.append(b)});
  gardenEl('gardenModal').hidden=false;const title=gardenEl('gardenDialogTitle');title.tabIndex=-1;title.focus({preventScroll:true});
}
function resolveGardenChoice(choice){
  if(phase!=='gardenDecision'||![0,1].includes(choice))return;
  const r=gardenActive();if(!r||gardenResults.length!==gardenIndex)return;
  phase='gardenFeedback';const correct=choice===1,delta=correct?1:-1;
  gardenResults.push({title:r.review,correct,delta});gardenScore+=delta;score+=delta;updateStatus();
  // Even after an incorrect decision, model the safe recovery: the organiser takes over.
  if(gardenIndex===0)gardenStaffCalled=true;
  gardenEl('gardenQuestion').hidden=true;const feedback=gardenEl('gardenFeedback');feedback.hidden=false;feedback.dataset.correct=String(correct);
  gardenEl('gardenResultTitle').textContent=correct?'Safe choice!':'Not the safest choice';gardenEl('gardenDelta').textContent=gardenSigned(delta)+' point';
  gardenEl('gardenExplanation').textContent=correct?r.correct:r.incorrect;gardenEl('gardenResponse').textContent=r.response;
  gardenEl('gardenNext').textContent=gardenIndex===2?'See results →':'Next situation →';gardenEl('gardenNext').focus({preventScroll:true});
}
function nextGardenSituation(){
  if(phase!=='gardenFeedback')return;
  gardenEl('gardenModal').hidden=true;gardenIndex++;
  if(gardenIndex>=gardenCases.length){completeGarden();return}
  phase='gardenPlay';updateGardenTask();gardenEl('gardenInteract').focus({preventScroll:true});
}
function completeGarden(){
  phase='gardenComplete';keysClear();gardenAutoTarget=null;gardenEl('tip').hidden=true;gardenEl('gardenInteract').disabled=true;gardenEl('gardenGuide').hidden=true;
  gardenEl('taskText').textContent='All three garden situations are complete. Time to sign out.';
  gardenEl('gardenFinalScore').textContent=gardenSigned(gardenScore);gardenEl('gardenSafeCount').textContent=gardenResults.filter(r=>r.correct).length+'/3';gardenEl('gardenTotalScore').textContent=gardenSigned(score);
  const list=gardenEl('gardenReview');list.replaceChildren();
  gardenResults.forEach(r=>{const row=document.createElement('div');row.className='garden-review-row';row.dataset.correct=String(r.correct);const label=document.createElement('strong');label.textContent=r.title;const result=document.createElement('b');result.textContent=(r.correct?'✓ ':'✗ ')+gardenSigned(r.delta);row.append(label,result);list.append(row)});
  gardenEl('gardenComplete').hidden=false;gardenEl('gardenSignOut').focus({preventScroll:true});
}
gardenEl('gardenInteract').onclick=approachGardenResident;
gardenEl('gardenNext').onclick=nextGardenSituation;
gardenEl('gardenSignOut').onclick=()=>{if(phase!=='gardenComplete')return;phase='gardenFinished';gardenEl('gardenComplete').hidden=true;if(window.showVolunteerSignOut)window.showVolunteerSignOut()};
window.addEventListener('blur',()=>{if(scene===3){keysClear();gardenAutoTarget=null;gardenEl('gardenInteract').textContent='Approach resident →'}});
