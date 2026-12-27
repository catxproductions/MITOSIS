/* MITOSIS — game orchestration, input, progression and UI */
(() => {
  const params=new URLSearchParams(location.search),organism=new MITOSIS.Organism(params.get('species'));
  let restoredDaughters=[];let showDaughterReturnNotice=false;
  try{
    const saved=window.MITOSIS_SAVES.getActive()||JSON.parse(localStorage.getItem('mitosis-save')||sessionStorage.getItem('mitosis-save')||'null');
    if(saved&&!localStorage.getItem('mitosis-save'))localStorage.setItem('mitosis-save',JSON.stringify(saved));
    if(saved&&saved.daughterEditParent){
      const parent=saved.daughterEditParent;
      restoredDaughters=Array.isArray(parent.daughters)?parent.daughters:[];
      const child=restoredDaughters.find(d=>d.id===saved.daughterEditId);
      if(child){
        child.parts={...(saved.parts||{})};child.placements=Array.isArray(saved.placements)?saved.placements:[];
        child.dna=Number(saved.dna)||0;child.mitochondria=!!saved.mitochondria;
        child.sizeScale=Number(saved.sizeScale)||1;child.clusterStage=!!saved.clusterStage;
        child.microDNA=Number.isFinite(Number(saved.microDNA))?Number(saved.microDNA):150;
        child.microOrgans={...(saved.microOrgans||{})};child.microTissues=Array.isArray(saved.microTissues)?saved.microTissues:[];child.microTissueCounts=saved.microTissueCounts||{};child.microOrganBuilds=saved.microOrganBuilds||{};
        const childBio=new MITOSIS.Organism(child.species);childBio.sizeScale=child.sizeScale;childBio.mitochondria=child.mitochondria;childBio.microOrgans=child.microOrgans;childBio.applyParts(child.parts);
        child.radius=childBio.radius;child.speed=childBio.speed;child.contactResistance=childBio.contactResistance;child.senseRange=childBio.senseRange;child.storageBonus=childBio.storageBonus;
        child.multicellular=!!saved.multicellular;child.cells=saved.cells||[{x:0,y:0,angle:0}];
        if(child.multicellular&&child.cells.length>=8&&!child.clusterStage){child.clusterStage=true;child.microDNA=150;child.microOrgans={};}
        showDaughterReturnNotice=true;
      }
      ['x','y','energy','growth','dna','mitochondria','multicellular','alive','sizeScale','clusterStage','microDNA'].forEach(k=>{if(parent[k]!==undefined)organism[k]=parent[k];});
      organism.microOrgans=parent.microOrgans||{};organism.microTissues=parent.microTissues||[];organism.microTissueCounts=parent.microTissueCounts||{};organism.microOrganBuilds=parent.microOrganBuilds||{};organism.parts=parent.parts||{};organism.placements=parent.placements||[];
      organism.applyParts(organism.parts);organism.placements=Array.isArray(parent.placements)?parent.placements:[];
      if(parent.multicellular){organism.multicellular=true;organism.cells=parent.cells||[{x:0,y:0,angle:0}];}
      
    }else if(saved&&saved.species===organism.species){
      ['x','y','energy','growth','dna','mitochondria','multicellular','alive','sizeScale','clusterStage','microDNA'].forEach(k=>{if(saved[k]!==undefined)organism[k]=saved[k];});
      organism.microOrgans=saved.microOrgans||{};organism.microTissues=saved.microTissues||[];organism.microTissueCounts=saved.microTissueCounts||{};organism.microOrganBuilds=saved.microOrganBuilds||{};organism.parts=saved.parts||{};organism.placements=saved.placements||[];
      organism.applyParts(organism.parts);organism.placements=Array.isArray(saved.placements)?saved.placements:[];
      if(saved.multicellular){organism.multicellular=true;organism.cells=saved.cells||[{x:0,y:0,angle:0}];}
      restoredDaughters=Array.isArray(saved.daughters)?saved.daughters:[];
      
    }
  }catch(e){console.warn('Could not restore cell design',e);}
  const canvas=document.getElementById('world'),ctx=canvas.getContext('2d'),world={boundary:1050,nutrients:[],npcs:[],daughters:restoredDaughters,time:0,clusterView:!!organism.clusterStage,biome:'reef'};
  world.daughters.forEach((d,i)=>{if(!d.id)d.id='daughter-restored-'+i;});
  const input={x:0,y:0,engulf:false};let paused=false,lastTime=0,toastTimer=0;let infectionCooldown=0,devMode=false,invincible=false,npcSizeScale=1;
  const $=id=>document.getElementById(id),keys=new Set();
  const showToast=message=>{$('toast').textContent=message;$('toast').classList.add('visible');toastTimer=2.5;};
  const snapshotState=()=>({species:organism.species,x:organism.x,y:organism.y,energy:organism.energy,growth:organism.growth,dna:organism.dna,sizeScale:organism.sizeScale,mitochondria:organism.mitochondria,multicellular:organism.multicellular,cells:organism.cells,parts:organism.parts,placements:organism.placements||[],alive:organism.alive,clusterStage:!!organism.clusterStage,microDNA:Number.isFinite(organism.microDNA)?organism.microDNA:150,microOrgans:organism.microOrgans||{},microTissues:organism.microTissues||[],microTissueCounts:organism.microTissueCounts||{},microOrganBuilds:organism.microOrganBuilds||{},daughters:world.daughters||[],savedAt:Date.now()});
  const saveState=()=>{const data=snapshotState();try{localStorage.setItem('mitosis-save',JSON.stringify(data));window.MITOSIS_SAVES.save(data);}catch(error){console.warn('Mitosis autosave failed',error);}};
  window.addEventListener('pagehide',saveState);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState();});setInterval(saveState,5000);
  const openEditor=evolution=>{saveState();location.href=(organism.clusterStage?'micro-organism-editor.html':'cell-editor.html')+(evolution?'?evolution='+encodeURIComponent(evolution):'');};
  const resize=()=>{const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  window.addEventListener('resize',resize);resize();
  const randomPoint=()=>({x:(Math.random()-.5)*world.boundary*1.8,y:(Math.random()-.5)*world.boundary*1.8});
  const createNutrient=()=>{const p=randomPoint(),biome=window.MITOSIS_NPCS.biomeAt(p.x,p.y);return {...p,r:2.5+Math.random()*2.5,energy:(4+Math.random()*3)*biome.nutrient,phase:Math.random()*6.28,biome:biome.id};};
  for(let i=0;i<95;i++)world.nutrients.push(createNutrient());
  world.npcs=window.MITOSIS_NPCS.createPopulation(organism.clusterStage?28:18,randomPoint,{clusterStage:!!organism.clusterStage});
  $('organismName').textContent=organism.name;$('organismDescription').textContent=organism.description;
  $('cellEditorButton').textContent=organism.clusterStage?'Micro Organism Editor':'Cell editor';
  if(showDaughterReturnNotice)showToast('Daughter cell evolution saved.');
  $('daughterList').addEventListener('click',event=>{
    const button=event.target.closest('[data-evolve-daughter],[data-organs-daughter]');if(!button)return;
    const daughterId=button.dataset.evolveDaughter||button.dataset.organsDaughter;
    const daughter=world.daughters.find(d=>d.id===daughterId);if(!daughter)return;
    saveState();
    const parent=JSON.parse(localStorage.getItem('mitosis-save')||'{}');
    const childSave={
      species:daughter.species,x:daughter.x,y:daughter.y,energy:daughter.energy,growth:daughter.growth||0,
      dna:Number(daughter.dna)||0,sizeScale:Number(daughter.sizeScale)||1,mitochondria:!!daughter.mitochondria,
      multicellular:!!daughter.multicellular,cells:daughter.cells||[{x:0,y:0,angle:0}],
      parts:daughter.parts||{},placements:daughter.placements||[],alive:true,
      clusterStage:!!daughter.clusterStage,microDNA:Number.isFinite(Number(daughter.microDNA))?Number(daughter.microDNA):150,
      microOrgans:{...(daughter.microOrgans||{})},microTissues:daughter.microTissues||[],microTissueCounts:daughter.microTissueCounts||{},microOrganBuilds:daughter.microOrganBuilds||{},daughterEditId:daughter.id,daughterEditParent:parent
    };
    localStorage.setItem('mitosis-save',JSON.stringify(childSave));window.MITOSIS_SAVES.save(childSave);
    location.href=button.hasAttribute('data-organs-daughter')?'micro-organism-editor.html':'cell-editor.html?evolution=daughter';
  });
  $('cellEditorButton').addEventListener('click',()=>openEditor(''));
  $('injectButton').addEventListener('click',injectHost);
  $('mitosisButton').addEventListener('click',()=>{const before={energy:organism.energy,growth:organism.growth,dna:organism.dna};const result=organism.divide();if(!result){showToast(organism.growth<100?'Reach 100% growth before mitosis.':'You need at least 45 energy to divide.');return;}if(result.type==='daughter'){world.daughters.push(result);saveState();showToast('Mitosis complete: a daughter cell has separated.');updateUI();}else{saveState();const saved=JSON.parse(localStorage.getItem('mitosis-save')||'{}');saved.pendingCell=true;saved.pendingCellRollback=before;localStorage.setItem('mitosis-save',JSON.stringify(saved));window.MITOSIS_SAVES.save(saved);location.href='cell-editor.html?evolution=place-cell';}});
  $('mitochondriaButton').addEventListener('click',()=>{if(!organism.mitochondria&&organism.dna>=4)openEditor('mitochondria');else showToast('Collect 4 DNA points before evolving.');});
  $('multicellularButton').addEventListener('click',()=>{if(organism.species!=='cell'){showToast('Only regular cells can evolve multicellularity.');return;}if(!organism.multicellular&&organism.dna>=8)openEditor('multicellular');else showToast('Collect 8 DNA points before evolving.');});
  const pauseOverlay=$('pauseOverlay'),tutorialOverlay=$('tutorialOverlay'),gameOverOverlay=$('gameOverOverlay'),saveOverlay=$('saveOverlay');
  const showOverlay=el=>{if(el)el.hidden=false;},hideOverlay=el=>{if(el)el.hidden=true;};
  const openPause=()=>{if(!organism.alive)return;paused=true;showOverlay(pauseOverlay);$('pauseButton').textContent='Resume';};
  const closePause=()=>{hideOverlay(pauseOverlay);if(organism.alive){paused=false;$('pauseButton').textContent='Pause';}};
  $('pauseButton').addEventListener('click',()=>paused?closePause():openPause());
  $('resumeGame').addEventListener('click',closePause);
  $('pauseSaveNow').addEventListener('click',()=>{saveState();showToast('Progress saved.');});
  $('pauseSaveSlots').addEventListener('click',()=>{renderSaveSlots();showOverlay(saveOverlay);});
  $('closeSaveSlots').addEventListener('click',()=>hideOverlay(saveOverlay));
  $('newSaveSlot').addEventListener('click',()=>{const name=window.prompt('Name this save slot:','New organism');if(name===null)return;const base=new MITOSIS.Organism('cell');const data={species:'cell',x:0,y:0,energy:base.energy,growth:0,dna:0,sizeScale:1,mitochondria:false,multicellular:false,cells:[{x:0,y:0,angle:0}],parts:{},placements:[],alive:true,clusterStage:false,microDNA:150,microOrgans:{},microTissues:[],microTissueCounts:{},microOrganBuilds:{},daughters:[]};const id=window.MITOSIS_SAVES.create(name,data);if(id){location.href='game-screen.html';}});
  function renderSaveSlots(){const list=$('saveSlotList'),active=window.MITOSIS_SAVES.activeId();list.innerHTML=window.MITOSIS_SAVES.list().map(slot=>'<article class="save-slot '+(slot.id===active?'active':'')+'"><div><strong>'+escapeHTML(slot.name)+'</strong><small>'+ (slot.data?.species?MITOSIS.SPECIES[slot.data.species]?.name||slot.data.species:'Empty save') +' · '+new Date(slot.updatedAt).toLocaleString()+'</small></div><div><button type="button" data-load-save="'+slot.id+'">'+(slot.id===active?'ACTIVE':'LOAD')+'</button><button type="button" data-delete-save="'+slot.id+'" '+(window.MITOSIS_SAVES.list().length<=1?'disabled':'')+'>DELETE</button></div></article>').join('');}
  const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  $('saveSlotList').addEventListener('click',event=>{const load=event.target.closest('[data-load-save]'),del=event.target.closest('[data-delete-save]');if(load){saveState();window.MITOSIS_SAVES.activate(load.dataset.loadSave);location.href='game-screen.html';}else if(del){if(window.confirm('Delete this save slot permanently?')){const deletingActive=del.dataset.deleteSave===window.MITOSIS_SAVES.activeId(),removed=window.MITOSIS_SAVES.remove(del.dataset.deleteSave);if(removed&&deletingActive){location.href='game-screen.html';return;}renderSaveSlots();}}});
  $('openSaveSlots').addEventListener('click',()=>{saveState();renderSaveSlots();showOverlay(saveOverlay);});
  const finishTutorial=()=>{hideOverlay(tutorialOverlay);localStorage.setItem('mitosis-tutorial-seen','1');if(organism.alive){paused=false;$('pauseButton').textContent='Pause';}};
  $('tutorialNext').addEventListener('click',()=>{const steps=[...document.querySelectorAll('[data-tutorial-step]')],index=steps.findIndex(s=>!s.hidden);if(index<steps.length-1){steps[index].hidden=true;steps[index+1].hidden=false;}else finishTutorial();});
  $('tutorialSkip').addEventListener('click',finishTutorial);
  $('restartGame').addEventListener('click',()=>{const fresh=new MITOSIS.Organism(organism.species);window.MITOSIS_SAVES.create('Restarted '+organism.name,{species:organism.species,x:0,y:0,energy:fresh.energy,growth:0,dna:0,sizeScale:1,mitochondria:false,multicellular:false,cells:[{x:0,y:0,angle:0}],parts:{},placements:[],alive:true,clusterStage:false,microDNA:150,microOrgans:{},microTissues:[],microTissueCounts:{},microOrganBuilds:{},daughters:[]});location.href='game-screen.html';});
  const returnToMenu=()=>{saveState();location.href='game-menu.html';};$('returnToMenu').addEventListener('click',returnToMenu);$('gameOverMenu').addEventListener('click',returnToMenu);
  $('pauseTutorial').addEventListener('click',()=>{closePause();document.querySelectorAll('[data-tutorial-step]').forEach((s,i)=>s.hidden=i!==0);showOverlay(tutorialOverlay);});
  if(!localStorage.getItem('mitosis-tutorial-seen')){paused=true;showOverlay(tutorialOverlay);}
  $('devToggle').addEventListener('click',()=>{devMode=!devMode;$('devPanel').hidden=!devMode;$('devToggle').textContent=devMode?'CLOSE DEV MODE':'DEV MODE';});
  $('devSpawn').addEventListener('click',devSpawnOrganism);
  $('devSwitch').addEventListener('click',devSwitchSpecies);
  $('devApplyPart').addEventListener('click',devApplyPart);
  $('devSetStats').addEventListener('click',devSetStats);
  $('devSetSize').addEventListener('click',devSetSize);
  $('devSize').addEventListener('input',()=>{$('devSizeValue').textContent=Number($('devSize').value).toFixed(1)+'×';});
  $('devTeleport').addEventListener('click',()=>{organism.x=Number($('devX').value)||0;organism.y=Number($('devY').value)||0;showToast('Teleported.');});
  $('devInvincible').addEventListener('change',e=>{invincible=e.target.checked;showToast(invincible?'Invincibility enabled.':'Invincibility disabled.');});
  $('devNutrients').addEventListener('click',()=>{for(let i=0;i<30;i++){const p=randomPoint();world.nutrients.push({...p,r:3+Math.random()*3,energy:6,phase:Math.random()*6.28});}showToast('30 nutrients spawned.');});
  $('devMitosis').addEventListener('click',()=>{const before={energy:organism.energy,growth:organism.growth,dna:organism.dna};organism.growth=100;organism.energy=150;const result=organism.divide();if(result?.type==='daughter'){world.daughters.push(result);saveState();showToast('Developer mitosis complete.');}else if(result?.type==='expansion'){saveState();const saved=JSON.parse(localStorage.getItem('mitosis-save')||'{}');saved.pendingCell=true;saved.pendingCellRollback=before;localStorage.setItem('mitosis-save',JSON.stringify(saved));location.href='cell-editor.html?evolution=place-cell';}updateUI();});
  $('devReplicate').addEventListener('click',()=>{const host=world.npcs.find(n=>n.species!=='virus');if(!host){showToast('Spawn a host organism first.');return;}if(organism.species!=='virus')devSwitchTo('virus');organism.parts={...organism.parts,tailTube:1,baseplate:1,tailFibers:1};organism.applyParts(organism.parts);world.npcs.splice(world.npcs.indexOf(host),1);const hostX=host.x,hostY=host.y,innerRadius=Math.max(12,host.radius*.68),nutrients=[];for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,d=Math.sqrt(Math.random())*innerRadius*.82;nutrients.push({x:Math.cos(a)*d,y:Math.sin(a)*d,r:2+Math.random()*1.8,energy:5+Math.random()*3,phase:Math.random()*6.28});}world.infection={host,hostX,hostY,innerRadius,nutrients,replicationProgress:0,elapsed:0,duration:2,copies:1};showToast('Developer viral replication started.');updateUI();});
  $('devPause').addEventListener('click',()=>{paused=!paused;$('pauseButton').textContent=paused?'Resume':'Pause';$('devPause').textContent=paused?'Resume simulation':'Pause simulation';});
  $('devStep').addEventListener('click',()=>{if(paused){update(1/30);window.MITOSIS_RENDER.draw(ctx,canvas,world,organism);}});
  window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat){e.preventDefault();injectHost();}});
  window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  const joystick=$('touchJoystick'),joystickKnob=$('touchJoystickKnob');let joystickPointer=null,joystickVector={x:0,y:0};
  const setJoystick=(event)=>{const rect=joystick.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,dx=event.clientX-cx,dy=event.clientY-cy,max=Math.max(1,rect.width*.34),length=Math.hypot(dx,dy),scale=length>max?max/length:1;joystickVector={x:dx*scale/max,y:dy*scale/max};joystickKnob.style.transform='translate('+joystickVector.x*34+'px,'+joystickVector.y*34+'px)';};
  if(joystick&&joystickKnob&&navigator.maxTouchPoints>0){joystick.hidden=false;joystick.addEventListener('pointerdown',event=>{if(joystickPointer!==null)return;joystickPointer=event.pointerId;joystick.setPointerCapture(event.pointerId);setJoystick(event);});joystick.addEventListener('pointermove',event=>{if(event.pointerId===joystickPointer)setJoystick(event);});const releaseJoystick=event=>{if(event.pointerId!==joystickPointer)return;joystickPointer=null;joystickVector={x:0,y:0};joystickKnob.style.transform='translate(0,0)';};joystick.addEventListener('pointerup',releaseJoystick);joystick.addEventListener('pointercancel',releaseJoystick);joystick.addEventListener('lostpointercapture',()=>{joystickPointer=null;joystickVector={x:0,y:0};joystickKnob.style.transform='translate(0,0)';});}
  const updateInput=()=>{const keyX=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),keyY=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0);input.x=keyX||joystickVector.x;input.y=keyY||joystickVector.y;const magnitude=Math.hypot(input.x,input.y);if(magnitude>1){input.x/=magnitude;input.y/=magnitude;}input.engulf=keys.has(' ');};
  function updateUI(){
    if(organism.multicellular&&!organism.clusterStage&&organism.cellCount>=8){
      organism.clusterStage=true;organism.microDNA=150;organism.microOrgans={};saveState();
      showToast('CLUSTER STAGE UNLOCKED · Tissue Foundry ready');
      location.href='micro-organism-editor.html';return;
    }
    $('stageName').textContent=organism.clusterStage?'CLUSTER ECOSYSTEM':'CELLULAR STAGE';world.clusterView=!!organism.clusterStage;document.body.classList.toggle('cluster-stage-view',!!organism.clusterStage);const biome=window.MITOSIS_NPCS.biomeAt(organism.x,organism.y);world.biome=biome.id;const biomeLabel=$('biomeName');if(biomeLabel)biomeLabel.textContent=biome.name;const hint=$('worldHint');if(hint)hint.textContent=(organism.clusterStage?'FLUID HABITAT':'CELLULAR HABITAT')+' · '+biome.name.toUpperCase();
    $('daughterSection').hidden=world.daughters.length===0;
    $('daughterList').innerHTML=world.daughters.map((d,index)=>'<div class="daughter-row"><span>DAUGHTER '+(index+1)+' · '+(MITOSIS.SPECIES[d.species]?.name||d.species)+' · '+Math.round(d.radius)+' SIZE</span><div class="daughter-actions"><button type="button" data-evolve-daughter="'+d.id+'">CELL</button>'+(d.clusterStage?'<button type="button" data-organs-daughter="'+d.id+'">BODY</button>':'')+'</div></div>').join('');
    $('clusterStatus').hidden=!organism.clusterStage;
    if(organism.clusterStage){const labels={mouth:'Digestive cluster',stomach:'Digestive cluster',intestine:'Digestive cluster',muscles:'Contractile sheet',nerves:'Signal relay',senses:'Signal relay',skin:'Protective barrier',channels:'Nutrient channels',matrix:'Adhesion matrix'};const active=Object.entries(organism.microOrgans||{}).filter(([,count])=>count>0).map(([id,count])=>(labels[id]||id)+(count>1?' ×'+count:''));$('organStatus').textContent=active.length?active.join(' · '):'No organs assembled yet. Build tissues in the Tissue Foundry.';}
    $('energyValue').textContent=Math.round(organism.energy);$('energyBar').style.width=organism.energy/150*100+'%';
    $('growthValue').textContent=Math.round(organism.growth)+'%';$('growthBar').style.width=organism.growth+'%';
    $('mitosisButton').disabled=organism.growth<100||organism.energy<45||!organism.alive;
    $('mitosisButton').textContent=organism.multicellular?'ADD CELL':'MITOSIS';
    $('dnaValue').textContent=organism.dna;$('cellCount').textContent=organism.cellCount+' CELL'+(organism.cellCount===1?'':'S');
    $('mitochondriaButton').textContent=organism.mitochondria?'DESIGNED':'4 DNA';$('mitochondriaButton').disabled=organism.mitochondria||organism.dna<4;
    $('multicellularButton').textContent=organism.multicellular?'DESIGNED':organism.species!=='cell'?'CELL ONLY':'8 DNA';
    $('multicellularButton').disabled=organism.species!=='cell'||organism.multicellular||organism.dna<8;
    $('multicellularCard').classList.toggle('locked',organism.species!=='cell');
    $('evolutionNote').textContent=organism.clusterStage?'Cluster Ecosystem: build specialized tissues and assemble organs in the Tissue Foundry.':'Evolution opens the Cell Editor. Reach 8 attached cells to unlock Cluster Stage.';
    const injectionReady=organism.species==='virus'&&(organism.parts.tailTube||0)>0&&(organism.parts.baseplate||0)>0&&(organism.parts.tailFibers||0)>0;
    $('injectButton').hidden=organism.species!=='virus';$('injectButton').disabled=!injectionReady||!!world.infection;
    $('injectButton').textContent=world.infection?'REPLICATING…':'INJECT HOST';
    $('infectionHint').textContent=world.infection?'Inside host: collect glowing nutrients. Viral copies: '+world.infection.copies+' · '+Math.round(world.infection.elapsed/world.infection.duration*100)+'% elapsed':injectionReady?'Move close to a cell and press E or Inject Host. Inside, use WASD/arrows to collect nutrients.':'Requires Tail Tube, Baseplate and Tail Fibers in your cell design.';
    if(organism.mitochondria)$('mitochondriaCard').classList.add('unlocked');if(organism.multicellular)$('multicellularCard').classList.add('unlocked');
    const debug=$('devDebug');if(debug)debug.textContent='SPECIES: '+organism.species+'\nPOSITION: '+Math.round(organism.x)+', '+Math.round(organism.y)+'\nPARTS: '+Object.keys(organism.parts||{}).length+' types\nPOPULATION: '+world.npcs.length+' organisms\nNUTRIENTS: '+world.nutrients.length+'\nTIME: '+world.time.toFixed(1)+'s\nINVINCIBLE: '+(invincible?'YES':'NO')+'\nINFECTION: '+(world.infection?Math.round(world.infection.elapsed/world.infection.duration*100)+'%':'NONE');
  }
  function devSwitchTo(species){
    const base=MITOSIS.SPECIES[species];if(!base)return false;
    organism.species=species;organism.sizeScale=1;organism.name=base.name;organism.description=base.description;organism.color=base.color;organism.radius=base.size;organism.speed=base.speed;organism.energy=Math.max(organism.energy,base.energy);organism.alive=true;organism.parts={};organism.placements=[];organism.applyParts({});organism.placements=[];
    $('organismName').textContent=organism.name;$('organismDescription').textContent=organism.description;updateUI();return true;
  }
  function devSwitchSpecies(){const species=$('devSpecies').value;devSwitchTo(species);showToast('Switched to '+MITOSIS.SPECIES[species].name+'.');}
  function devSpawnOrganism(){
    const species=$('devSpawnSpecies').value,base=MITOSIS.SPECIES[species],p={x:organism.x+(Math.random()-.5)*180,y:organism.y+(Math.random()-.5)*180};
    const spawned=new MITOSIS.Organism(species);
    world.npcs.push({x:p.x,y:p.y,radius:spawned.radius*npcSizeScale,baseRadius:spawned.radius,sizeScale:npcSizeScale,speed:spawned.speed,angle:Math.random()*Math.PI*2,turnTimer:1,color:spawned.color,species,energy:base.energy,growth:0,dna:0,cells:[{x:0,y:0}],parts:{},placements:[],multicellular:false,age:0,health:3,hosted:false,forageTimer:0,evolutionTier:0});
    showToast(base.name+' spawned.');
  }
  function devApplyPart(){
    const id=$('devPart').value.trim(),amount=Math.max(0,Math.min(20,Number($('devPartCount').value)||0));if(!id){showToast('Enter a part ID.');return;}
    organism.placements=Array.isArray(organism.placements)?organism.placements:[];
    const old=organism.placements.filter(p=>p.id===id);organism.placements=organism.placements.filter(p=>p.id!==id);
    const internal=new Set(['ribosomes','nucleus','chloroplast','endospore','plasmid','nucleoid','mitochondrion','roughER','smoothER','golgi','lysosome','vacuole','peroxisome','cytoskeleton','microtubules','centrioles','vesicles','contractileVacuole','chromatophore','magnetosome','toxinGland','contractileFiber','genome','genomeSpool','matrix','photosystem','thylakoids','viroplasm','genomePackager','viralPolymerase','integrase','reverseTranscriptase','pyrenoid']);
    for(let i=0;i<amount;i++)organism.placements.push({uid:'dev-'+id+'-'+i+'-'+Date.now(),id,x:0,y:0,rotation:0,compartment:internal.has(id)?'cell':'external'});
    organism.parts[id]=amount;if(!amount)delete organism.parts[id];organism.applyParts(organism.parts);organism.placements=organism.placements;showToast('Updated '+id+' count to '+amount+'.');
  }
  function devSetSize(){
    organism.sizeScale=Math.max(.5,Math.min(4,Number($('devSize').value)||1));
    organism.applyParts(organism.parts);
    npcSizeScale=organism.sizeScale;
    for(const npc of world.npcs){
      if(!Number.isFinite(npc.baseRadius))npc.baseRadius=npc.radius;
      npc.sizeScale=npcSizeScale;
      npc.radius=npc.baseRadius*npcSizeScale;
    }
    updateUI();showToast('Player and world organism size set to '+npcSizeScale.toFixed(1)+'×.');
  }
  function devSetStats(){
    organism.energy=Math.max(0,Math.min(999,Number($('devEnergy').value)||0));organism.growth=Math.max(0,Math.min(100,Number($('devGrowth').value)||0));organism.dna=Math.max(0,Math.min(999,Number($('devDNA').value)||0));organism.alive=true;updateUI();showToast('Organism stats updated.');
  }
  function injectionReady(){return organism.species==='virus'&&(organism.parts.tailTube||0)>0&&(organism.parts.baseplate||0)>0&&(organism.parts.tailFibers||0)>0;}
  function injectHost(){
    if(world.infection){showToast('Your viral copies are already replicating inside a host.');return;}
    if(!injectionReady()){showToast('Build a Tail Tube, Baseplate and Tail Fibers in the Cell Editor first.');return;}
    if(infectionCooldown>0){showToast('Injection ability is recharging.');return;}
    let target=null,best=Infinity;
    for(const npc of world.npcs){if(npc.species==='virus')continue;const d=Math.hypot(npc.x-organism.x,npc.y-organism.y);if(d<best){best=d;target=npc;}}
    if(!target||best>target.radius+organism.radius+38){showToast('Move close to a host organism before injecting.');return;}
    const index=world.npcs.indexOf(target);if(index>=0)world.npcs.splice(index,1);
    const hostX=target.x,hostY=target.y;
    const innerRadius=Math.max(12,target.radius*.68);
    const nutrients=[];
    for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,d=Math.sqrt(Math.random())*innerRadius*.82;nutrients.push({x:Math.cos(a)*d,y:Math.sin(a)*d,r:2+Math.random()*1.8,energy:5+Math.random()*3,phase:Math.random()*6.28});}
    world.infection={host:target,hostX,hostY,elapsed:0,duration:45,copies:1,nutrients,innerRadius,replicationProgress:0};
    organism.x=0;organism.y=0;infectionCooldown=3;
    showToast('Inside the host! Move around and collect the glowing nutrients to replicate.');updateUI();
  }
  function burstHost(){
    const infection=world.infection;if(!infection)return;
    const host=infection.host,available=Math.max(0,180-world.npcs.length),count=Math.min(infection.copies,available);
    for(let i=0;i<count;i++){
      const angle=Math.random()*Math.PI*2,spread=host.radius+18+Math.random()*48;
      world.npcs.push({x:infection.hostX+Math.cos(angle)*spread,y:infection.hostY+Math.sin(angle)*spread,radius:(organism.radius/(organism.sizeScale||1))*npcSizeScale,baseRadius:organism.radius/(organism.sizeScale||1),sizeScale:npcSizeScale,speed:organism.speed*.72,angle,turnTimer:Math.random()*2,color:organism.color,species:'virus',energy:70,growth:0,dna:0,cells:[{x:0,y:0}],parts:{...organism.parts},placements:(organism.placements||[]).map(p=>({...p})),multicellular:false,age:0,health:1,hosted:false,forageTimer:0,evolutionTier:0});
    }
    organism.x=infection.hostX+host.radius+organism.radius+8;organism.y=infection.hostY;world.infection=null;
    showToast('Host burst! '+count+' viral organisms released.');updateUI();
  }
  function resolveCollision(a,b,minimum,shareA=.5){
    let dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy);
    if(dist===0){dx=.001;dy=0;dist=.001;}
    if(dist>=minimum)return;
    const overlap=minimum-dist,nx=dx/dist,ny=dy/dist;
    a.x-=nx*overlap*shareA;a.y-=ny*overlap*shareA;
    b.x+=nx*overlap*(1-shareA);b.y+=ny*overlap*(1-shareA);
  }
  function resolveAttachedCellCollisions(){
    // Attached cells keep a minimum physical separation from their parent and siblings.
    const cells=organism.cells||[],rootMin=.69,siblingMin=.58;
    for(let pass=0;pass<6;pass++){
      for(let i=1;i<cells.length;i++){
        const c=cells[i];let rootDistance=Math.hypot(c.x,c.y);
        if(rootDistance<rootMin){if(rootDistance<.001){const angle=i*2.3999632297;c.x=Math.cos(angle)*rootMin;c.y=Math.sin(angle)*rootMin;}else{c.x=c.x/rootDistance*rootMin;c.y=c.y/rootDistance*rootMin;}}
        for(let j=1;j<i;j++){
          const other=cells[j];let dx=c.x-other.x,dy=c.y-other.y,dist=Math.hypot(dx,dy);
          if(dist<siblingMin){if(dist<.001){const angle=(i+j)*2.3999632297;dx=Math.cos(angle);dy=Math.sin(angle);dist=1;}const push=(siblingMin-dist)/2,nx=dx/dist,ny=dy/dist;c.x+=nx*push;c.y+=ny*push;other.x-=nx*push;other.y-=ny*push;}
        }
      }
    }
  }
  function resolveCellCollisions(){
    // Spatial hashing limits NPC collision checks to nearby grid cells.
    for(let pass=0;pass<3;pass++){
      if(organism.multicellular)resolveAttachedCellCollisions();
      const maxNpcRadius=world.npcs.reduce((max,npc)=>Math.max(max,npc.radius||0),0);
      const cellSize=Math.max(96,(maxNpcRadius+organism.radius)*2),grid=new Map();
      const cellKey=(x,y)=>Math.floor(x/cellSize)+','+Math.floor(y/cellSize);
      world.npcs.forEach((npc,index)=>{const key=cellKey(npc.x,npc.y);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(index);});
      const nearbyNPCs=(x,y)=>{const gx=Math.floor(x/cellSize),gy=Math.floor(y/cellSize),found=[];for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const bucket=grid.get((gx+ox)+','+(gy+oy));if(bucket)for(const index of bucket)found.push(index);}return found;};
      for(let i=0;i<world.npcs.length;i++){
        const npc=world.npcs[i];
        resolveCollision(organism,npc,organism.radius+npc.radius,0.28);
        for(const j of nearbyNPCs(npc.x,npc.y)){if(j<=i)continue;const other=world.npcs[j];resolveCollision(npc,other,npc.radius+other.radius,0.5);}
      }
      if(organism.multicellular){
        for(let i=1;i<organism.cells.length;i++){
          const c=organism.cells[i],body={x:organism.x+c.x*organism.radius*2.5,y:organism.y+c.y*organism.radius*2.5};
          for(const index of nearbyNPCs(body.x,body.y)){
            const npc=world.npcs[index],attached={x:body.x,y:body.y},other={x:npc.x,y:npc.y};
            resolveCollision(other,attached,organism.radius*.72+npc.radius,1);npc.x=other.x;npc.y=other.y;
          }
        }
      }
      for(const daughter of world.daughters){
        const body={x:daughter.x,y:daughter.y},parent={x:organism.x,y:organism.y};
        resolveCollision(parent,body,organism.radius+daughter.radius,.5);
        daughter.x=body.x;daughter.y=body.y;organism.x=parent.x;organism.y=parent.y;
      }
    }
    if(organism.multicellular)resolveAttachedCellCollisions();
    const limit=world.boundary;
    organism.x=Math.max(-limit,Math.min(limit,organism.x));organism.y=Math.max(-limit,Math.min(limit,organism.y));
    for(const npc of world.npcs){npc.x=Math.max(-limit,Math.min(limit,npc.x));npc.y=Math.max(-limit,Math.min(limit,npc.y));}
  }
  function update(dt){
    updateInput();infectionCooldown=Math.max(0,infectionCooldown-dt);
    if(world.infection){
      const infection=world.infection;
      infection.elapsed+=dt;
      organism.update(dt,input,{boundary:infection.innerRadius});
      const distance=Math.hypot(organism.x,organism.y);
      if(distance>infection.innerRadius-organism.radius){const limit=Math.max(2,infection.innerRadius-organism.radius);organism.x=organism.x/distance*limit;organism.y=organism.y/distance*limit;}
      for(let i=infection.nutrients.length-1;i>=0;i--){
        const n=infection.nutrients[i];
        if(Math.hypot(n.x-organism.x,n.y-organism.y)<organism.radius+n.r+3){
          organism.collect(n.energy);
          organism.growth=Math.min(100,organism.growth+9);
          infection.replicationProgress+=1;
          infection.nutrients.splice(i,1);
          if(organism.growth>=100&&organism.energy>=45){
            organism.growth=0;organism.energy-=35;organism.dna+=2;
            infection.copies=Math.min(36,infection.copies+1);
            showToast('Internal mitosis! Viral population: '+infection.copies);
          }
        }
      }
      while(infection.nutrients.length<18){
        const a=Math.random()*Math.PI*2,d=Math.sqrt(Math.random())*infection.innerRadius*.82;
        infection.nutrients.push({x:Math.cos(a)*d,y:Math.sin(a)*d,r:2+Math.random()*1.8,energy:5+Math.random()*3,phase:Math.random()*6.28});
      }
      if(infection.elapsed>=infection.duration||infection.copies>=24)burstHost();
    }else{organism.update(dt,input,world);}
    if(!world.infection){const biome=window.MITOSIS_NPCS.biomeAt(organism.x,organism.y);if(biome.id==='acid')organism.energy=Math.max(0,organism.energy-dt*.055);else if(biome.id==='reef')organism.energy=Math.min(150,organism.energy+dt*.018);else if(biome.id==='thermal')organism.energy=Math.max(0,organism.energy-dt*.025);}
    if(invincible){organism.energy=Math.max(organism.energy,100);organism.alive=true;}
    if(!world.infection){window.MITOSIS_NPCS.update(world.npcs,dt,organism,world.nutrients);resolveCellCollisions();}
    world.daughters.forEach(d=>{d.age+=dt;d.x+=Math.sin(d.age*1.7)*dt*5;d.y+=Math.cos(d.age*1.3)*dt*4;});world.time+=dt;
    if(!world.infection)for(let i=world.nutrients.length-1;i>=0;i--){const n=world.nutrients[i];if(Math.hypot(n.x-organism.x,n.y-organism.y)<organism.radius+n.r+5+(organism.parts.pseudopodia||0)*4*(organism.senseRange||1)+Math.max(0,(organism.senseRange||1)-1)*20){
      if(organism.species==='virus'){showToast('Viruses need a host to replicate. Find a host cell.');organism.energy=Math.min(150,organism.energy+1);}
      else{organism.collect(n.energy);if((organism.parts.filopodia||0)>0&&Math.random()<.12)organism.collect(1);}
      world.nutrients.splice(i,1);
    }}
    if(!world.infection)for(let i=world.npcs.length-1;i>=0;i--){
      const npc=world.npcs[i],distance=Math.hypot(npc.x-organism.x,npc.y-organism.y);
      if(distance<npc.radius+organism.radius+(organism.parts.invadopodia||0)*5+(organism.parts.tailFibers||0)*8+(organism.parts.viralSpikes||0)*3){
        if(organism.species==='virus'&&!npc.hosted){npc.hosted=true;organism.collect(8);showToast('Host reached. Viral replication resources acquired.');}
        else if((organism.parts.spikes||0)>0){
          npc.health=npc.health===undefined?3:npc.health;
          npc.contactCooldown=(npc.contactCooldown||0)-dt;
          if(npc.contactCooldown<=0){npc.health-=organism.parts.spikes;npc.contactCooldown=.9;if(npc.health<=0){world.npcs.splice(i,1);organism.dna+=1;showToast('A cell structure interaction earned 1 DNA.');}}
        }else if((organism.parts.invadopodia||0)>0){
          npc.contactCooldown=(npc.contactCooldown||0)-dt;
          if(npc.contactCooldown<=0){npc.contactCooldown=1.2;organism.energy=Math.min(150+(organism.storageBonus||0),organism.energy+2*organism.parts.invadopodia+(organism.parts.lysosome||0)*.5);}
        }
      }
    }
    while(world.nutrients.length<95)world.nutrients.push(createNutrient());
    if(toastTimer>0&&(toastTimer-=dt)<=0)$('toast').classList.remove('visible');updateUI();
    if(!organism.alive&&!gameOverOverlay.dataset.shown){paused=true;saveState();gameOverOverlay.dataset.shown='1';$('gameOverMessage').textContent='Your '+organism.name.toLowerCase()+' ran out of energy. Your last saved progress is preserved.';showOverlay(gameOverOverlay);}
  }
  function frame(time){const dt=Math.min((time-lastTime)/1000||0,.04);lastTime=time;if(!paused)update(dt);window.MITOSIS_RENDER.draw(ctx,canvas,world,organism);requestAnimationFrame(frame);}
  updateUI();requestAnimationFrame(frame);
})();