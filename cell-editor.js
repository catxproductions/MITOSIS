/* MITOSIS — cell construction editor */
(() => {
  const PARTS = [
    {id:'pseudopodia',name:'Pseudopodia',kind:'MOVEMENT',cost:1,desc:'Broad, temporary extensions for crawling and engulfing nutrients.'},
    {id:'filopodia',name:'Filopodia',kind:'SENSORY',cost:1,desc:'Thin projections that extend your reach and improve nutrient detection.'},
    {id:'invadopodia',name:'Invadopodia',kind:'INTERACTION',cost:2,desc:'Specialized extensions for interacting with surrounding cells.'},
    {id:'spikes',name:'Surface spikes',kind:'DEFENSE / OFFENSE',cost:2,desc:'Protective projections that make close contact more hazardous.'},
    {id:'flagellum',name:'Flagellum',kind:'PROPULSION',cost:3,desc:'A whip-like structure that provides stronger directional movement.'},
    {id:'cilia',name:'Cilia',kind:'PROPULSION',cost:2,desc:'Short coordinated hairs that assist movement through fluid.'},
    {id:'armor',name:'Reinforced membrane',kind:'DEFENSE',cost:3,desc:'A tougher outer membrane that improves protection.'}
  ];
  const $=id=>document.getElementById(id);
  let save;
  try { save=JSON.parse(sessionStorage.getItem('mitosis-save')||'null'); } catch { save=null; }
  if(!save || !save.species) { location.href='game-screen.html?species='+encodeURIComponent(save.species); return; }
  save.parts=save.parts||{};\n  const gameUrl='game-screen.html?species='+encodeURIComponent(save.species);\n  document.getElementById('returnGame').href=gameUrl;
  const params=new URLSearchParams(location.search), evolution=params.get('evolution');
  const evolutionCosts={mitochondria:4,multicellular:8};
  if(evolution==='multicellular' && save.species!=='cell') { location.href=gameUrl; return; }
  const evoCost=evolutionCosts[evolution]||0;
  const title=evolution==='mitochondria'?'Design your mitochondria-era cell':evolution==='multicellular'?'Prepare for multicellularity':'Redesign your organism';
  $('editorIntro').textContent=title+'. You can add structures before returning to the microscopic world.';
  let remaining=Number(save.dna||0), selected={...save.parts};
  const totalParts=()=>Object.values(selected).reduce((a,b)=>a+Number(b||0),0);
  function render(){
    $('dnaAvailable').textContent=remaining;
    $('partCount').textContent=totalParts()+' STRUCTURES';
    $('partsList').innerHTML=PARTS.map(p=>{
      const count=Number(selected[p.id]||0);
      return '<article class="part-card"><div class="part-info"><span class="part-kind">'+p.kind+'</span><strong>'+p.name+'</strong><p>'+p.desc+'</p><small>'+p.cost+' DNA EACH</small></div><div class="part-controls"><button data-remove="'+p.id+'" aria-label="Remove '+p.name+'" '+(!count?'disabled':'')+'>−</button><b>'+count+'</b><button data-add="'+p.id+'" '+(remaining<p.cost?'disabled':'')+'>+</button></div></article>';
    }).join('');
    $('cellBlueprint').querySelectorAll('.blueprint-part').forEach(n=>n.remove());
    let index=0;
    PARTS.forEach(p=>{for(let i=0;i<Number(selected[p.id]||0);i++){const part=document.createElement('i');part.className='blueprint-part part-'+p.id;part.style.setProperty('--angle',(index*360/Math.max(1,totalParts()))+'deg');$('cellBlueprint').appendChild(part);index++;}});
    $('evolutionChoice').innerHTML=evolution?'<strong>EVOLUTION: '+evolution.toUpperCase()+'</strong><span>Required DNA: '+evoCost+'</span>':'<strong>STRUCTURE RECONFIGURATION</strong><span>Build with your available DNA</span>';
  }
  $('partsList').addEventListener('click',e=>{
    const add=e.target.closest('[data-add]'), remove=e.target.closest('[data-remove]');
    if(add){const p=PARTS.find(x=>x.id===add.dataset.add);if(p&&remaining>=p.cost){remaining-=p.cost;selected[p.id]=(selected[p.id]||0)+1;render();}}
    if(remove){const p=PARTS.find(x=>x.id===remove.dataset.remove);if(p&&selected[p.id]>0){selected[p.id]--;remaining+=p.cost;if(!selected[p.id])delete selected[p.id];render();}}
  });
  $('cancelEditor').addEventListener('click',()=>location.href='game-screen.html');
  $('applyBuild').addEventListener('click',()=>{
    if(evoCost && remaining<evoCost){$('editorMessage').textContent='You need '+evoCost+' DNA reserved for this evolution. Remove some parts or cancel.';return;}
    if(evolution==='mitochondria'){save.mitochondria=true;remaining-=evoCost;}
    if(evolution==='multicellular'){save.multicellular=true;remaining-=evoCost;save.cells=[{x:0,y:0,angle:0},{x:0,y:0,angle:0},{x:0,y:0,angle:2.094},{x:0,y:0,angle:4.189}];}
    save.dna=remaining;save.parts=selected;sessionStorage.setItem('mitosis-save',JSON.stringify(save));location.href=gameUrl;
  });
  render();
})();