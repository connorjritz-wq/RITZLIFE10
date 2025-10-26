
const VERSION="Ultra 10 Deluxe";
const BASE_KEY='ritzlife_u10d';
let SLOT=1;
let SLOT_NAMES={1:'Slot 1',2:'Slot 2',3:'Slot 3',4:'Slot 4',5:'Slot 5'};
function key(){ return `${BASE_KEY}_slot_${SLOT}`; }
let state=null;
let feedFilter='all';

function rnd(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function clamp(v,lo,hi){return Math.min(hi,Math.max(lo,v))}
function save(){ localStorage.setItem(key(), JSON.stringify(state)); localStorage.setItem(BASE_KEY+'_slot_names', JSON.stringify(SLOT_NAMES)); }
function load(){ try{const r=localStorage.getItem(key()); return r?JSON.parse(r):null}catch(e){return null} }
function log(msg,tag='general'){ state.activity.unshift({t:Date.now(),msg,tag}); state.activity=state.activity.slice(0,300); save(); }
function moneyBadge(){ document.getElementById('money').textContent='$'+(state.money||0).toLocaleString(); }

function newGame(){
  const parents={mom:'Nova',dad:'Kai',story:'Your parents met online and you were born at dawn.'};
  return {version:VERSION,name:'Baby',age:0,money:0,debt:0,health:80,happiness:80,smarts:40,looks:50,physique:30,fame:0,gpa:0,sportSkill:0,childhood:true,parents,birthStory:parents.story,career:null,education:{level:'None',path:null,enrolled:false,yearsRemaining:0,scholarship:false,school:'None'},companies:[],activity:[],children:[],relationships:[],crimes:{inJail:false,yearsLeft:0,lawyer:false},dead:false,inventory:[],assets:{cars:[],homes:[]},achievements:[],theme:'light',lastSave:Date.now()};
}

async function init(){
  state=load()||newGame();
  applyTheme(state.theme||'light');
  spawnCashRain();
  const audio=document.getElementById('sfx'); audio.currentTime=0; audio.play().catch(()=>{});
  setTimeout(()=>{ document.getElementById('splash').classList.add('hidden'); const app=document.getElementById('app'); app.classList.remove('hidden'); app.classList.add('fade-in'); renderHome(); wireNav(); }, 2600);
  if('serviceWorker' in navigator){ try{ navigator.serviceWorker.register('./sw.js'); }catch(e){} }
}

function wireNav(){
  const nav=document.getElementById('bottomnav');
  nav.innerHTML = `<button class="tabBtn" onclick="renderHome()">Home</button>
  <button class="tabBtn" onclick="renderCareer()">Jobs</button>
  <button class="tabBtn" onclick="renderEducation()">School</button>
  <button class="tabBtn" onclick="renderBusiness()">Business</button>
  <button class="tabBtn" onclick="renderAssets()">Assets</button>
  <button class="tabBtn" onclick="renderRelationships()">Relationships</button>
  <button class="tabBtn" onclick="renderJustice()">Crimes & Court</button>
  <button class="tabBtn" onclick="renderAchievements()">Achievements</button>
  <button class="tabBtn" onclick="renderSettings()">Settings</button>`;
}

function statRow(n,v){ return `<div class="statRow"><div class="statName">${n}</div><div class="statBar"><div class="statFill" style="width:${clamp(v,0,100)}%"></div></div></div>`; }

function filterFeed(items){ if(feedFilter==='all') return items; return items.filter(a=>a.tag===feedFilter || (feedFilter==='general' && (!a.tag||a.tag==='general'))); }
function setFeed(f){ feedFilter=f; renderHome(); }

function renderHome(){
  moneyBadge();
  document.getElementById('topStrip').innerHTML = `<div style="display:flex;align-items:center;gap:12px"><div style="width:48px;height:48px;border-radius:50%;background:#e6f4ea"></div><div><div style="font-weight:900">${state.name}</div><div class="muted">${state.career?state.career.title:'Unemployed'}</div></div></div>`;
  const items = filterFeed((state.activity||[]).slice(0,14));
  const recent = items.map(a=>`<li><div>${new Date(a.t).toLocaleDateString()}</div><div>${a.msg}</div></li>`).join('')||'<p class="muted">No events yet</p>';
  document.getElementById('feedAndAge').innerHTML=`<div class="card"><h2>Year ${state.age}</h2>
    <div style="display:flex;gap:6px;margin-bottom:8px">
      <button class="tabBtn" onclick="setFeed('all')">All</button>
      <button class="tabBtn" onclick="setFeed('business')">Business</button>
      <button class="tabBtn" onclick="setFeed('family')">Family</button>
      <button class="tabBtn" onclick="setFeed('crime')">Crimes</button>
      <button class="tabBtn" onclick="setFeed('general')">General</button>
    </div>
    <ul class="list">${recent}</ul></div>
    <div style="display:flex;flex-direction:column;align-items:center;gap:8px"><div class="bigAge" id="ageBtn">+ Age</div></div>`;
  document.getElementById('ageBtn').onclick=()=>ageUp();
  const statsHtml = statRow('Happiness',state.happiness)+statRow('Health',state.health)+statRow('Smarts',state.smarts)+statRow('Looks',state.looks)+statRow('Fame',state.fame||0);
  document.getElementById('statsAndTabs').innerHTML=`<div class="stats">${statsHtml}</div><div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px">
  <button class="tabBtn" onclick="renderCareer()">Job</button>
  <button class="tabBtn" onclick="renderEducation()">School</button>
  <button class="tabBtn" onclick="renderBusiness()">Business</button>
  <button class="tabBtn" onclick="renderAssets()">Assets</button>
  <button class="tabBtn" onclick="renderRelationships()">Relationships</button>
  <button class="tabBtn" onclick="renderJustice()">Crimes & Court</button>
  <button class="tabBtn" onclick="renderAchievements()">Achievements</button>
  <button class="tabBtn" onclick="renderSettings()">Settings</button></div></div>`;
}

function applyTheme(t){ document.body.classList.remove('light','dark'); document.body.classList.add(t); }
function toggleTheme(){ state.theme = (state.theme==='light'?'dark':'light'); applyTheme(state.theme); save(); }

function companyTick(){ /* simplified in this build */ }
function assetsTick(){ /* simplified in this build */ }
function ageUp(){ state.age++; state.lastSave=Date.now(); save(); renderHome(); }

// Stubs for required tabs
function renderEducation(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>School</h2><p>Study and practice sports (simplified).</p></div>'; }
function renderCareer(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Jobs</h2><p>Apply and get promoted (simplified).</p></div>'; }
function renderBusiness(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Business</h2><p>Manage companies (simplified).</p></div>'; }
function renderAssets(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Assets</h2><p>Buy/sell assets (simplified).</p></div>'; }
function renderRelationships(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Relationships</h2><p>Meet, date, marry (simplified).</p></div>'; }
function renderJustice(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Crimes & Court</h2><p>Justice system (simplified).</p></div>'; }
function renderAchievements(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Achievements</h2><p>Track milestones.</p></div>'; }
function renderSettings(){ document.getElementById('feedAndAge').innerHTML='<div class="card"><h2>Settings</h2><p>Theme & slots.</p></div>'; }

function spawnCashRain(){ const sky=document.querySelector('.cash-sky'); if(!sky) return; for(let i=0;i<24;i++){ const s=document.createElement('div'); s.className='cash'; s.textContent='$'; s.style.left=(Math.random()*100)+'vw'; s.style.top=(-Math.random()*100)+'vh'; s.style.fontSize=(18+Math.random()*18)+'px'; s.style.animationDelay=(i*0.1)+'s'; sky.appendChild(s); } }

window.addEventListener('load', init);
