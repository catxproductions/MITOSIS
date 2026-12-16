/* MITOSIS — drag-and-drop cell construction editor */
(() => {
  const PARTS=[
    {id:'pseudopodia',name:'Pseudopodia',kind:'MOVEMENT',cost:1,desc:'Broad extensions for crawling and engulfing nutrients.'},
    {id:'filopodia',name:'Filopodia',kind:'SENSORY',cost:1,desc:'Thin projections that extend your reach and improve nutrient detection.'},
    {id:'invadopodia',name:'Invadopodia',kind:'INTERACTION',cost:2,desc:'Specialized extensions for interacting with surrounding cells.'},
    {id:'spikes',name:'Surface spikes',kind:'DEFENSE / OFFENSE',cost:2,desc:'Protective projections that make close contact hazardous.'},
    {id:'flagellum',name:'Flagellum',kind:'PROPULSION',cost:3,desc:'A whip-like structure that provides stronger directional movement.'},
    {id:'cilia',name:'Cilia',kind:'PROPULSION',cost:2,desc:'Short coordinated hairs that assist movement through fluid.'},
    {id:'armor',name:'Reinforced membrane',kind:'DEFENSE',cost:3,desc:'A tougher outer membrane that improves protection.'},
    {id:'pili',name:'Pili',kind:'ATTACHMENT',cost:2,desc:'Short attachment structures for gripping nearby surfaces and cells.'},
    {id:'capsid',name:'Capsid head',kind:'VIRAL ASSEMBLY',cost:3,desc:'A protective protein shell; a key component of bacteriophage-like builds.'},
    {id:'tailTube',name:'Tail tube',kind:'VIRAL ASSEMBLY',cost:2,desc:'A central tail structure that connects the head to the baseplate.'},
    {id:'contractileSheath',name:'Contractile sheath',kind:'VIRAL ASSEMBLY',cost:3,desc:'A segmented outer tail sleeve for a bacteriophage-style silhouette.'},
    {id:'baseplate',name:'Baseplate',kind:'VIRAL ASSEMBLY',cost:2,desc:'A hub at the end of the tail that anchors the tail fibers.'},
    {id:'tailFibers',name:'Tail fibers',kind:'RECOGNITION',cost:2,desc:'Long fibers that help a phage-like particle recognize and contact host cells.'},
    {id:'genome',name:'Genome core',kind:'GENETIC MATERIAL',cost:2,desc:'A visible genetic payload housed inside a capsid.'},
    {id:'receptorProteins',name:'Receptor proteins',kind:'RECOGNITION',cost:2,desc:'Surface proteins for recognizing compatible cells.'},
    {id:'membranePores',name:'Membrane pores',kind:'TRANSPORT',cost:2,desc:'Channels that allow materials to pass through the membrane.'},
    {id:'ribosomes',name:'Ribosomes',kind:'CELLULAR',cost:2,desc:'Protein-building structures for cellular organisms.'},
    {id:'nucleus',name:'Nucleus',kind:'CELLULAR',cost:4,desc:'A central compartment for genetic material in eukaryotic-style cells.'},
    {id:'chloroplast',name:'Chloroplast',kind:'CELLULAR',cost:3,desc:'A photosynthetic organelle for plant-like cell designs.'}
  ];
  const $=id=>document.getElementById(id);
  let save;
  try{save=JSON.parse(sessionStorage.getItem('mitosis-save')||'null');}catch{save=null;}
  if(!save||!save.species){location.href='game-screen.html';return;}
  const gameUrl='game-screen.html?species='+encodeURIComponent(save.species);
  $('returnGame').href=gameUrl;
  const params=new URLSearchParams(location.search),evolution=params.get('evolution');
  const costs={mitochondria:4,multicellular:8},evoCost=costs[evolution]||0;
  if(evolution==='multicellular'&&save.species!=='cell'){location.href=gameUrl;return;}
  $('editorIntro').textContent=(evolution==='mitochondria'?'Design your mitochondria-era cell':evolution==='multicellular'?'Prepare your organism for multicellularity':'Shape your organism')+'. Drag parts onto the cell blueprint to decide exactly where they attach.';
  let remaining=Number(save.dna||0);
  let placements=Array.isArray(save.placements)?save.placements:[];
  if(!placements.length){
    let index=0;
    for(const p of PARTS)for(let i=0;i<Number((save.parts||{})[p.id]||0);i++){
      const angle=index++*Math.PI*2/Math.max(1,Object.values(save.parts||{}).reduce((a,b)=>a+Number(b||0),0));
      placements.push({id:p.id,x:Math.cos(angle)*.58,y:Math.sin(angle)*.58});
    }
  }
  const counts=()=>placements.reduce((o,p)=>(o[p.id]=(o[p.id]||0)+1,o),{});
  const blueprint=$('cellBlueprint'),list=$('partsList');
  let dragPart=null,ghost=null,suppressCardClick=false;
  function addPart(id,x=0,y=0){
    const p=PARTS.find(item=>item.id===id);if(!p||remaining<p.cost)return false;
    remaining-=p.cost;placements.push({id,x,y});render();return true;
  }
  function removePart(index){
    const placed=placements[index],part=PARTS.find(p=>p.id===placed.id);if(!part)return;
    remaining+=part.cost;placements.splice(index,1);render();
  }
  function render(){
    const byId=counts(),total=placements.length;
    $('dnaAvailable').textContent=remaining;$('partCount').textContent=total+' STRUCTURES';
    list.innerHTML=PARTS.map(p=>'<article class="part-card" data-part="'+p.id+'" tabindex="0" role="button" aria-label="Drag or tap to place '+p.name+'"><div class="part-info"><span class="part-kind">'+p.kind+'</span><strong>'+p.name+'</strong><p>'+p.desc+'</p><small>'+p.cost+' DNA EACH · DRAG TO PLACE</small></div><div class="part-controls"><b>'+Number(byId[p.id]||0)+'</b><span class="drag-grip" aria-hidden="true">⠿</span></div></article>').join('');
    blueprint.querySelectorAll('.blueprint-part').forEach(node=>node.remove());
    placements.forEach((p,index)=>{
      const node=document.createElement('button');node.type='button';node.className='blueprint-part part-'+p.id;node.style.left=(50+p.x*38)+'%';node.style.top=(50+p.y*38)+'%';node.title='Remove '+p.id+' (tap/click)';node.setAttribute('aria-label','Remove '+p.id);node.addEventListener('click',()=>removePart(index));blueprint.appendChild(node);
    });
    $('evolutionChoice').innerHTML=evolution?'<strong>EVOLUTION: '+evolution.toUpperCase()+'</strong><span>Required DNA: '+evoCost+' · Available: '+remaining+'</span>':'<strong>STRUCTURE RECONFIGURATION</strong><span>Build with your available DNA</span>';
  }
  function startDrag(id,event){
    const p=PARTS.find(item=>item.id===id);if(!p||remaining<p.cost){$('editorMessage').textContent='Not enough DNA for '+(p?p.name:'that structure')+'.';return;}
    event.preventDefault();dragPart=id;
    ghost=document.createElement('div');ghost.className='drag-ghost';ghost.textContent=p.name;document.body.appendChild(ghost);moveGhost(event);
  }
  function moveGhost(event){if(ghost){ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';}}
  function endDrag(event){
    if(!dragPart)return;
    const rect=blueprint.getBoundingClientRect();
    const droppedOnBlueprint=event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;\n    if(droppedOnBlueprint){
      const x=Math.max(-.95,Math.min(.95,(event.clientX-(rect.left+rect.width/2))/(rect.width*.38)));
      const y=Math.max(-.95,Math.min(.95,(event.clientY-(rect.top+rect.height/2))/(rect.height*.38)));
      addPart(dragPart,x,y);$('editorMessage').textContent='Structure attached to your cell.';
    }
    suppressCardClick=droppedOnBlueprint;\n    if(ghost)ghost.remove();ghost=null;dragPart=null;
  }
  list.addEventListener('pointerdown',event=>{const card=event.target.closest('[data-part]');if(card)startDrag(card.dataset.part,event);});
  list.addEventListener('click',event=>{if(event.detail===0)return;if(suppressCardClick){suppressCardClick=false;return;}const card=event.target.closest('[data-part]');if(card&&!dragPart)addPart(card.dataset.part);});
  window.addEventListener('pointermove',moveGhost);window.addEventListener('pointerup',endDrag);
  $('cancelEditor').addEventListener('click',()=>location.href=gameUrl);
  $('applyBuild').addEventListener('click',()=>{
    if(evoCost&&remaining<evoCost){$('editorMessage').textContent='You need '+evoCost+' DNA reserved for this evolution. Remove some structures or cancel.';return;}
    if(evolution==='mitochondria')save.mitochondria=true;
    if(evolution==='multicellular'){save.multicellular=true;save.cells=[{x:0,y:0,angle:0},{x:0,y:0,angle:0},{x:0,y:0,angle:2.094},{x:0,y:0,angle:4.189}];}
    remaining-=evoCost;
    save.dna=remaining;save.parts=counts();save.placements=placements;
    sessionStorage.setItem('mitosis-save',JSON.stringify(save));location.href=gameUrl;
  });
  render();
})();