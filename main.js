/* MITOSIS — game orchestration, input, progression and UI */
(() => {
  const params = new URLSearchParams(location.search);
  const organism = new MITOSIS.Organism(params.get('species'));
  const canvas = document.getElementById('world');
  const ctx = canvas.getContext('2d');
  const world = { boundary: 1050, nutrients: [], npcs: [], time: 0 };
  const input = {x:0,y:0,engulf:false};
  let paused = false, lastTime = 0, toastTimer = 0;
  const $ = id => document.getElementById(id);
  const keys = new Set();
  const showToast = message => { $('toast').textContent = message; $('toast').classList.add('visible'); toastTimer = 2.5; };
  const resize = () => {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  window.addEventListener('resize', resize); resize();
  const randomPoint = () => ({x:(Math.random()-.5)*world.boundary*1.8,y:(Math.random()-.5)*world.boundary*1.8});
  for(let i=0;i<95;i++) world.nutrients.push({...randomPoint(),r:2.5+Math.random()*2.5,energy:4+Math.random()*3,phase:Math.random()*6.28});
  world.npcs = window.MITOSIS_NPCS.createPopulation(18, randomPoint);
  $('organismName').textContent = organism.name;
  $('organismDescription').textContent = organism.description;
  $('mitochondriaButton').addEventListener('click', () => {
    if (organism.unlockMitochondria()) { showToast('Mitochondria evolved. Energy use is now more efficient.'); updateUI(); }
    else showToast('You need 4 DNA points for mitochondria.');
  });
  $('multicellularButton').addEventListener('click', () => {
    if (organism.unlockMulticellular()) { showToast('Multicellularity unlocked. Your organism has grown new cells!'); updateUI(); }
    else showToast(organism.species !== 'cell' ? 'Only regular cells can evolve multicellularity.' : 'You need 8 DNA points for multicellularity.');
  });
  $('pauseButton').addEventListener('click', () => { paused = !paused; $('pauseButton').textContent = paused ? 'Resume' : 'Pause'; });
  window.addEventListener('keydown', e => {
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    keys.add(e.key.toLowerCase());
  });
  window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  const updateInput = () => {
    input.x = (keys.has('d')||keys.has('arrowright')?1:0) - (keys.has('a')||keys.has('arrowleft')?1:0);
    input.y = (keys.has('s')||keys.has('arrowdown')?1:0) - (keys.has('w')||keys.has('arrowup')?1:0);
    input.engulf = keys.has(' ');
  };
  function updateUI() {
    $('energyValue').textContent = Math.round(organism.energy);
    $('energyBar').style.width = (organism.energy/150*100)+'%';
    $('growthValue').textContent = Math.round(organism.growth)+'%';
    $('growthBar').style.width = organism.growth+'%';
    $('dnaValue').textContent = organism.dna;
    $('cellCount').textContent = organism.cellCount+' CELL'+(organism.cellCount===1?'':'S');
    $('mitochondriaButton').textContent = organism.mitochondria ? 'UNLOCKED' : '4 DNA';
    $('mitochondriaButton').disabled = organism.mitochondria || organism.dna < 4;
    $('multicellularButton').textContent = organism.multicellular ? 'UNLOCKED' : organism.species !== 'cell' ? 'CELL ONLY' : '8 DNA';
    $('multicellularButton').disabled = organism.species !== 'cell' || organism.multicellular || organism.dna < 8;
    $('multicellularCard').classList.toggle('locked', organism.species !== 'cell');
    if (organism.mitochondria) $('mitochondriaCard').classList.add('unlocked');
    if (organism.multicellular) $('multicellularCard').classList.add('unlocked');
  }
  function update(dt) {
    updateInput(); organism.update(dt,input,world); window.MITOSIS_NPCS.update(world.npcs,dt,organism);
    world.time += dt;
    for(let i=world.nutrients.length-1;i>=0;i--) {
      const n=world.nutrients[i];
      if(Math.hypot(n.x-organism.x,n.y-organism.y)<organism.radius+n.r+5) {
        if(organism.species==='virus') { showToast('Viruses need a host to replicate. Find a host cell.'); organism.energy=Math.min(150,organism.energy+1); }
        else organism.collect(n.energy);
        world.nutrients.splice(i,1);
      }
    }
    for(const npc of world.npcs) {
      if(Math.hypot(npc.x-organism.x,npc.y-organism.y)<npc.radius+organism.radius && organism.species==='virus' && !npc.hosted) {
        npc.hosted=true; organism.collect(8); showToast('Host reached. Viral replication resources acquired.');
      }
    }
    while(world.nutrients.length<95) world.nutrients.push({...randomPoint(),r:2.5+Math.random()*2.5,energy:4+Math.random()*3,phase:Math.random()*6.28});
    if(toastTimer>0 && (toastTimer-=dt)<=0) $('toast').classList.remove('visible');
    updateUI();
    if(!organism.alive) { paused=true; $('pauseButton').textContent='Restart'; $('pauseButton').onclick=()=>location.reload(); showToast('Your organism ran out of energy. Restart to try again.'); }
  }
  function frame(time) {
    const dt=Math.min((time-lastTime)/1000||0,0.04); lastTime=time;
    if(!paused) update(dt);
    window.MITOSIS_RENDER.draw(ctx,canvas,world,organism);
    requestAnimationFrame(frame);
  }
  updateUI(); requestAnimationFrame(frame);
})();
