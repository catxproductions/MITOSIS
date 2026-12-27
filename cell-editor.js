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
    {id:'chloroplast',name:'Chloroplast',kind:'CELLULAR',cost:3,desc:'A photosynthetic organelle for plant-like cell designs.'},
    {id:'cellWall',name:'Cell wall',kind:'SUPPORT',cost:2,desc:'A rigid outer layer that improves structural protection.'},
    {id:'capsule',name:'Protective capsule',kind:'DEFENSE',cost:2,desc:'A slippery outer coating that reduces harmful contact.'},
    {id:'fimbriae',name:'Fimbriae',kind:'ATTACHMENT',cost:1,desc:'Short bristles that help bacteria adhere to surfaces.'},
    {id:'endospore',name:'Endospore',kind:'SURVIVAL',cost:4,desc:'A dormant survival structure that slows energy loss.'},
    {id:'plasmid',name:'Plasmid',kind:'GENETIC',cost:2,desc:'A small independent DNA loop carried inside the cell.'},
    {id:'nucleoid',name:'Nucleoid',kind:'GENETIC',cost:2,desc:'A concentrated region containing bacterial DNA.'},
    {id:'mitochondrion',name:'Mitochondrion',kind:'ENERGY',cost:4,desc:'An energy-producing organelle that improves energy efficiency.'},
    {id:'roughER',name:'Rough endoplasmic reticulum',kind:'PROTEIN PROCESSING',cost:3,desc:'Membrane network studded with ribosomes.'},
    {id:'smoothER',name:'Smooth endoplasmic reticulum',kind:'TRANSPORT',cost:3,desc:'A membrane network for lipid processing and internal transport.'},
    {id:'golgi',name:'Golgi apparatus',kind:'TRANSPORT',cost:3,desc:'Packages and sorts materials into vesicles.'},
    {id:'lysosome',name:'Lysosome',kind:'DIGESTION',cost:2,desc:'A digestive compartment for breaking down materials.'},
    {id:'vacuole',name:'Vacuole',kind:'STORAGE',cost:2,desc:'A storage compartment for water and nutrients.'},
    {id:'peroxisome',name:'Peroxisome',kind:'METABOLISM',cost:2,desc:'A compartment for processing metabolic byproducts.'},
    {id:'cytoskeleton',name:'Cytoskeleton',kind:'SUPPORT',cost:3,desc:'Internal fibers that support shape and movement.'},
    {id:'microtubules',name:'Microtubules',kind:'SUPPORT',cost:2,desc:'Structural tracks that help organize the cell interior.'},
    {id:'centrioles',name:'Centrioles',kind:'DIVISION',cost:3,desc:'Organizing structures associated with cell division.'},
    {id:'vesicles',name:'Transport vesicles',kind:'TRANSPORT',cost:1,desc:'Small packages that move materials around the cell.'},
    {id:'contractileVacuole',name:'Contractile vacuole',kind:'OSMOREGULATION',cost:2,desc:'Helps regulate internal water balance.'},
    {id:'eyespot',name:'Eyespot',kind:'SENSORY',cost:2,desc:'A light-sensitive patch for directional environmental response.'},
    {id:'chromatophore',name:'Chromatophore',kind:'PIGMENT',cost:2,desc:"Pigment structures that alter the cell's visible coloration."},
    {id:'magnetosome',name:'Magnetosome',kind:'SENSORY',cost:3,desc:'Magnetic inclusions that help orient the organism.'},
    {id:'toxinGland',name:'Toxin gland',kind:'INTERACTION',cost:3,desc:'A specialized defensive secretion organelle (game effect only).'},
    {id:'adhesivePad',name:'Adhesive pad',kind:'ATTACHMENT',cost:2,desc:'A broad sticky pad for holding position near surfaces.'},
    {id:'contractileFiber',name:'Contractile fibers',kind:'MOVEMENT',cost:3,desc:'Internal fibers that help the cell change shape.'},
    {id:'sporeCoat',name:'Spore coat',kind:'DEFENSE',cost:3,desc:'A dense outer layer that improves survival.'},
    {id:'viralEnvelope',name:'Viral envelope',kind:'VIRAL ASSEMBLY',cost:3,desc:'A membrane-like outer layer around a virus particle.'},
    {id:'viralSpikes',name:'Viral surface spikes',kind:'VIRAL ASSEMBLY',cost:2,desc:'Surface projections used for host recognition.'},
    {id:'portalProtein',name:'Portal protein',kind:'VIRAL ASSEMBLY',cost:2,desc:'A specialized opening in a phage-like capsid.'},
    {id:'tailPins',name:'Tail pins',kind:'VIRAL ASSEMBLY',cost:2,desc:'Short anchoring structures near the phage baseplate.'},
    {id:'neckCollar',name:'Neck collar',kind:'VIRAL ASSEMBLY',cost:1,desc:'A connector between a capsid and tail assembly.'},
    {id:'tailWhiskers',name:'Tail whiskers',kind:'VIRAL ASSEMBLY',cost:1,desc:'Fine recognition fibers around the tail assembly.'},
    {id:'genomeSpool',name:'Genome spool',kind:'VIRAL ASSEMBLY',cost:2,desc:'A compact internal genome-storage core.'},
    {id:'matrix',name:'Viral matrix',kind:'VIRAL ASSEMBLY',cost:2,desc:'A supporting layer between viral envelope and core.'},
    {id:'membraneReceptor',name:'Membrane receptors',kind:'RECOGNITION',cost:2,desc:'Specialized binding sites for compatible environmental signals.'},
    {id:'ionChannels',name:'Ion channels',kind:'TRANSPORT',cost:2,desc:'Selective channels for charged particles.'},
    {id:'aquaporins',name:'Aquaporins',kind:'TRANSPORT',cost:2,desc:'Water-channel proteins for fluid exchange.'},
    {id:'photosystem',name:'Photosystems',kind:'ENERGY',cost:3,desc:'Light-harvesting complexes that support photosynthesis.'},
    {id:'thylakoids',name:'Thylakoid stacks',kind:'ENERGY',cost:2,desc:'Internal membrane stacks in photosynthetic organelles.'},
    {id:'basalBody',name:'Flagellar basal body',kind:'PROPULSION',cost:2,desc:'Anchors a flagellum to the cell envelope.'},
    {id:'flagellarHook',name:'Flagellar hook',kind:'PROPULSION',cost:1,desc:'Flexible connector between the motor and filament.'},
    {id:'flagellarMotor',name:'Flagellar motor',kind:'PROPULSION',cost:3,desc:'Rotary motor that drives flagellar movement.'},
    {id:'flagellarRotor',name:'Flagellar rotor',kind:'PROPULSION',cost:2,desc:'Rotating motor component for a flagellar assembly.'},
    {id:'flagellarStator',name:'Flagellar stator',kind:'PROPULSION',cost:2,desc:'Stationary motor component that generates torque.'},
    {id:'capsomere',name:'Capsomeres',kind:'VIRAL ASSEMBLY',cost:2,desc:'Repeating protein subunits that form a viral capsid.'},
    {id:'tailSpike',name:'Tail spike',kind:'VIRAL ASSEMBLY',cost:2,desc:'A pointed tail-end structure for stable host contact.'},
    {id:'fiberHub',name:'Tail-fiber hub',kind:'VIRAL ASSEMBLY',cost:2,desc:'Central connector that organizes multiple tail fibers.'},
    {id:'tailBase',name:'Tail base',kind:'VIRAL ASSEMBLY',cost:2,desc:'Reinforces the base of a bacteriophage tail.'},
    {id:'genomePackager',name:'Genome packaging core',kind:'VIRAL ASSEMBLY',cost:3,desc:'A molecular assembly that packages genetic material into the capsid.'},
    {id:'viralPolymerase',name:'Viral polymerase',kind:'VIRAL GENETICS',cost:3,desc:'An enzyme component for copying a viral genome.'},
    {id:'integrase',name:'Integrase',kind:'VIRAL GENETICS',cost:3,desc:'A viral enzyme component represented as a selectable structure.'},
    {id:'reverseTranscriptase',name:'Reverse transcriptase',kind:'VIRAL GENETICS',cost:3,desc:'An enzyme component used by some viruses to copy genetic information.'},
    {id:'viroplasm',name:'Viroplasm',kind:'VIRAL GENETICS',cost:3,desc:'A specialized region where viral components are assembled.'},
    {id:'porin',name:'Porin',kind:'TRANSPORT',cost:2,desc:'A channel protein that allows selected molecules through an outer membrane.'},
    {id:'effluxPump',name:'Efflux pump',kind:'TRANSPORT',cost:3,desc:'A membrane complex that moves selected materials out of the cell.'},
    {id:'sLayer',name:'S-layer',kind:'SUPPORT',cost:2,desc:'A regular protein layer that supports and protects the cell surface.'},
    {id:'membraneAnchor',name:'Membrane anchors',kind:'ATTACHMENT',cost:1,desc:'Small proteins that secure structures to the membrane.'},
    {id:'extracellularMatrix',name:'Extracellular matrix',kind:'MULTICELLULAR',cost:3,desc:'A supportive material that helps neighboring cells form tissue.'},
    {id:'collagen',name:'Collagen fibers',kind:'MULTICELLULAR',cost:2,desc:'Flexible support fibers between cells.'},
    {id:'gapJunction',name:'Gap junction',kind:'MULTICELLULAR',cost:3,desc:'A connection that allows neighboring cells to exchange signals.'},
    {id:'desmosome',name:'Desmosome',kind:'MULTICELLULAR',cost:2,desc:'A strong anchoring junction between neighboring cells.'},
    {id:'cellPlate',name:'Cell plate',kind:'DIVISION',cost:3,desc:'A structure associated with plant-cell division.'},
    {id:'contractileRing',name:'Contractile ring',kind:'DIVISION',cost:3,desc:'A ring of fibers involved in cell separation during division.'},
    {id:'pyrenoid',name:'Pyrenoid',kind:'PHOTOSYNTHESIS',cost:2,desc:'A carbon-fixation compartment in some photosynthetic cells.'}
  ];
  const $=id=>document.getElementById(id);
  let save;
  try{save=JSON.parse(localStorage.getItem('mitosis-save')||sessionStorage.getItem('mitosis-save')||'null');if(save&&!localStorage.getItem('mitosis-save'))localStorage.setItem('mitosis-save',JSON.stringify(save));window.MITOSIS_SAVES?.save(save);}catch{save=null;}
  if(!save||!save.species){location.href='game-screen.html';return;}
  const gameUrl='game-screen.html?species='+encodeURIComponent(save.species);
  $('returnGame').href=gameUrl;
  const params=new URLSearchParams(location.search),evolution=params.get('evolution');
  const costs={mitochondria:4,multicellular:8},evoCost=costs[evolution]||0;
  if(evolution==='multicellular'&&save.species!=='cell'){location.href=gameUrl;return;}
  if(evolution==='place-cell'&&!save.multicellular){location.href=gameUrl;return;}
  $('editorIntro').textContent=(evolution==='mitochondria'?'Design your mitochondria-era cell':evolution==='multicellular'?'Prepare your organism for multicellularity':'Shape your organism')+'. Drag parts onto the cell blueprint to decide exactly where they attach.';
  let remaining=Number(save.dna||0);
  let placements=Array.isArray(save.placements)?save.placements:[];
  placements=placements.map((p,i)=>({...p,uid:p.uid||('part-'+i),cellIndex:Math.max(0,Number(p.cellIndex)||0),compartment:p.compartment==='internal'?'cell':(p.compartment||'external')}));
  let bodyCells=Array.isArray(save.cells)&&save.cells.length?save.cells.map(c=>({x:Number(c.x)||0,y:Number(c.y)||0})): [{x:0,y:0}];
  let placingCell=false,activeBodyCell=0;
  function validCellPosition(x,y){for(let i=0;i<bodyCells.length;i++){const c=bodyCells[i],minimum=i===0?.69:.58;if(Math.hypot(x-c.x,y-c.y)<minimum)return false;}return true;}
  function separateSavedCells(){for(let pass=0;pass<8;pass++)for(let i=1;i<bodyCells.length;i++){const c=bodyCells[i];let d=Math.hypot(c.x,c.y);if(d<.69){if(d<.001){const angle=i*2.3999632297;c.x=Math.cos(angle)*.69;c.y=Math.sin(angle)*.69;}else{c.x=c.x/d*.69;c.y=c.y/d*.69;}}for(let j=1;j<i;j++){const other=bodyCells[j];let dx=c.x-other.x,dy=c.y-other.y,dist=Math.hypot(dx,dy);if(dist<.58){if(dist<.001){const angle=(i+j)*2.3999632297;dx=Math.cos(angle);dy=Math.sin(angle);dist=1;}const push=(.58-dist)/2,nx=dx/dist,ny=dy/dist;c.x+=nx*push;c.y+=ny*push;other.x-=nx*push;other.y-=ny*push;}}}}
  separateSavedCells();
  if(!placements.length){
    let index=0;
    for(const p of PARTS)for(let i=0;i<Number((save.parts||{})[p.id]||0);i++){
      const angle=index++*Math.PI*2/Math.max(1,Object.values(save.parts||{}).reduce((a,b)=>a+Number(b||0),0));
      placements.push({uid:'part-'+index,id:p.id,x:Math.cos(angle)*.58,y:Math.sin(angle)*.58,compartment:'external'});
    }
  }
  const counts=()=>placements.reduce((o,p)=>(o[p.id]=(o[p.id]||0)+1,o),{});
  const blueprint=$('cellBlueprint'),list=$('partsList');
  let dragPart=null,ghost=null,suppressCardClick=false,selectedPlacement=-1,movingPlacement=-1;
  let placementView='external',activeContainer='cell';
  const INTERNAL_CONTAINERS=new Set(['nucleus','mitochondrion','chloroplast','vacuole','lysosome','peroxisome','capsid','endospore','contractileVacuole','viroplasm']);
  function internalTargets(){return [{value:'cell',label:'Cell interior'},...placements.filter(p=>Number(p.cellIndex||0)===activeBodyCell&&INTERNAL_CONTAINERS.has(p.id)).map(p=>({value:'inside:'+p.uid,label:'Inside '+p.id+' · '+p.uid}))];}
  function refreshInternalTargets(){const select=$('internalContainerSelect');if(!select)return;const targets=internalTargets();if(!targets.some(t=>t.value===activeContainer))activeContainer='cell';select.innerHTML=targets.map(t=>'<option value="'+t.value+'">'+t.label+'</option>').join('');select.value=activeContainer;select.hidden=placementView!=='internal';}
  const preview=$('gamePreview'),previewCtx=preview.getContext('2d');
  function drawPreview(){
    const rect=blueprint.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    if(!rect.width||!rect.height)return;
    preview.width=Math.round(rect.width*dpr);preview.height=Math.round(rect.height*dpr);preview.style.width=rect.width+'px';preview.style.height=rect.height+'px';
    previewCtx.setTransform(dpr,0,0,dpr,0,0);
    if(placementView==='external'){
      const player={x:0,y:0,radius:save.radius||15,color:save.color||({cell:'#66d9bd',bacteria:'#e6c56e',virus:'#d79aff',amoeba:'#ff9e83'}[save.species]||'#66d9bd'),parts:save.parts||{},placements:placements,multicellular:false,cells:[],cellIndex:activeBodyCell};
      window.MITOSIS_RENDER.draw(previewCtx,preview,{nutrients:[],npcs:[],daughters:[],time:0},player);
      return;
    }
    previewCtx.clearRect(0,0,rect.width,rect.height);previewCtx.fillStyle='#071a20';previewCtx.fillRect(0,0,rect.width,rect.height);
    const parentUid=activeContainer.startsWith('inside:')?activeContainer.slice(7):null;
    const parent=parentUid?placements.find(p=>p.uid===parentUid):null;
    const cx=rect.width/2,cy=rect.height/2,r=Math.min(rect.width,rect.height)*.31;
    previewCtx.save();previewCtx.translate(cx,cy);
    if(parent){
      previewCtx.rotate((Number(parent.rotation)||0)*Math.PI/180);
      previewCtx.fillStyle=({nucleus:'#76539a',mitochondrion:'#985b49',chloroplast:'#4f8c5d',vacuole:'#477f98',lysosome:'#a1843e',peroxisome:'#84934a',capsid:'#79549a',endospore:'#a18b4d',contractileVacuole:'#477f98',viroplasm:'#76539a'}[parent.id]||'#4eaa9c');
      previewCtx.strokeStyle='#d8fff2';previewCtx.lineWidth=3;previewCtx.beginPath();previewCtx.ellipse(0,0,r*.78,r*.55,0,0,Math.PI*2);previewCtx.fill();previewCtx.stroke();
    }else{
      const g=previewCtx.createRadialGradient(-r*.3,-r*.35,2,0,0,r);g.addColorStop(0,'#d4fff4');g.addColorStop(.18,'#4eaa9c');g.addColorStop(1,'rgba(28,89,91,.38)');previewCtx.fillStyle=g;previewCtx.strokeStyle='#9de8db';previewCtx.lineWidth=3;previewCtx.beginPath();previewCtx.arc(0,0,r,0,Math.PI*2);previewCtx.fill();previewCtx.stroke();
    }
    previewCtx.restore();
    const shown=placements.filter(p=>Number(p.cellIndex||0)===activeBodyCell&&p.compartment===(parent?'inside:'+parent.uid:'cell'));
    for(const p of shown){
      const x=cx+p.x*r*1.45,y=cy+p.y*r*1.45;
      previewCtx.save();previewCtx.translate(x,y);previewCtx.rotate((Number(p.rotation)||0)*Math.PI/180);
      previewCtx.fillStyle=({nucleus:'#d79aff',mitochondrion:'#d78b70',chloroplast:'#85c98a',ribosomes:'#e6c56e',golgi:'#d5a7db',lysosome:'#e6c56e',vacuole:'#7bbbd1',peroxisome:'#c4d47c'}[p.id]||'#9de8db');
      previewCtx.strokeStyle='#eafff8';previewCtx.lineWidth=1.5;previewCtx.beginPath();previewCtx.ellipse(0,0,p.id==='mitochondrion'?16:10,p.id==='mitochondrion'?8:7,0,0,Math.PI*2);previewCtx.fill();previewCtx.stroke();previewCtx.restore();
    }
  }
  function setPlacementView(view){placementView=view;blueprint.classList.toggle('internal-mode',view==='internal');$('externalView').classList.toggle('active',view==='external');$('internalView').classList.toggle('active',view==='internal');$('viewHelp').textContent=view==='internal'?'Internal view: choose a compartment, then place structures inside it. Select an organelle with internal space from the compartment menu.':'In-game view: only surface structures are shown; internal structures remain contained inside their cell or organelle.';refreshInternalTargets();render();}
  function addPart(id,x=0,y=0){
    const p=PARTS.find(item=>item.id===id);if(!p||remaining<p.cost)return false;
    remaining-=p.cost;placements.push({uid:'part-'+Date.now()+'-'+placements.length,id,x,y,rotation:0,cellIndex:activeBodyCell,compartment:placementView==='external'?'external':(activeContainer==='cell'?'cell':activeContainer)});selectedPlacement=placements.length-1;refreshInternalTargets();render();return true;
  }
  function removePart(index){
    const placed=placements[index],part=PARTS.find(p=>p.id===placed.id);if(!part)return;
    const removed=placements[index];remaining+=part.cost;placements.splice(index,1);placements=placements.map(p=>p.compartment==='inside:'+removed.uid?{...p,compartment:'cell'}:p);if(selectedPlacement>=placements.length)selectedPlacement=placements.length-1;refreshInternalTargets();render();
  }
  function removeBodyCell(index){if(index<=0||index>=bodyCells.length)return false;if(save.pendingCell&&bodyCells.length<=Number(save.cells?.length||1)+1){$('editorMessage').textContent='Apply or cancel the pending mitosis cell first.';return false;}const removedPlacements=placements.filter(p=>Number(p.cellIndex||0)===index);remaining+=removedPlacements.reduce((sum,p)=>sum+(PARTS.find(part=>part.id===p.id)?.cost||0),0);bodyCells.splice(index,1);placements=placements.filter(p=>Number(p.cellIndex||0)!==index).map(p=>({...p,cellIndex:Number(p.cellIndex||0)>index?Number(p.cellIndex||0)-1:Number(p.cellIndex||0)}));activeBodyCell=0;selectedPlacement=-1;render();$('editorMessage').textContent='Attached cell and its structures removed. DNA refunded.';return true;}
  function rotateSelected(degrees){if(selectedPlacement<0||!placements[selectedPlacement]){$('editorMessage').textContent='Select a placed structure first.';return;}const item=placements[selectedPlacement];item.rotation=((Number(item.rotation)||0)+degrees+360)%360;render();$('editorMessage').textContent='Structure rotated to '+item.rotation+'°.';}
  function render(){
    const byId=counts(),total=placements.length;
    refreshInternalTargets();
    $('dnaAvailable').textContent=remaining;$('partCount').textContent=total+' STRUCTURES';
    const query=($('partSearch')?.value||'').toLowerCase();
    const visibleParts=PARTS.filter(p=>(p.name+' '+p.kind+' '+p.desc).toLowerCase().includes(query));
    list.innerHTML=visibleParts.map(p=>'<article class="part-card" data-part="'+p.id+'" tabindex="0" role="button" aria-label="Drag or tap to place '+p.name+'"><div class="part-info"><span class="part-kind">'+p.kind+'</span><strong>'+p.name+'</strong><p>'+p.desc+'</p><small>'+p.cost+' DNA EACH · DRAG TO PLACE</small></div><div class="part-controls"><b>'+Number(byId[p.id]||0)+'</b><span class="drag-grip" aria-hidden="true">⠿</span></div></article>').join('');
    blueprint.querySelectorAll('.blueprint-part,.blueprint-body-cell').forEach(node=>node.remove());
    bodyCells.forEach((c,index)=>{if(index===0)return;const node=document.createElement('button');node.type='button';node.className='blueprint-body-cell';node.style.left=(50+c.x*38)+'%';node.style.top=(50+c.y*38)+'%';node.title='Remove expansion cell';node.setAttribute('aria-label','Remove expansion cell');node.textContent='+';node.addEventListener('click',()=>removeBodyCell(index));blueprint.appendChild(node);});
    placements.forEach((p,index)=>{
      const node=document.createElement('button');node.type='button';node.className='blueprint-part part-'+p.id;const owner=bodyCells[Number(p.cellIndex)||0]||bodyCells[0];node.style.left=(50+(owner.x+p.x)*38)+'%';node.style.top=(50+(owner.y+p.y)*38)+'%';node.style.transform='translate(-50%,-50%) rotate('+(Number(p.rotation)||0)+'deg)';node.title='Select '+p.id+' · '+Math.round(Number(p.rotation)||0)+'°';node.dataset.compartment=p.compartment||'external';node.setAttribute('aria-label','Select '+p.id);if(index===selectedPlacement)node.classList.add('selected');node.addEventListener('click',event=>{event.stopPropagation();selectedPlacement=index;render();$('editorMessage').textContent='Selected '+p.id+'. Rotate it with the controls below the blueprint.';});blueprint.appendChild(node);
    });
    const cellSelect=$('bodyCellSelect');if(cellSelect){cellSelect.innerHTML=bodyCells.map((c,i)=>'<option value="'+i+'">'+(i===0?'Main cell':'Attached cell '+i)+'</option>').join('');activeBodyCell=Math.min(activeBodyCell,bodyCells.length-1);cellSelect.value=String(activeBodyCell);}
    $('evolutionChoice').innerHTML=evolution?'<strong>EVOLUTION: '+evolution.toUpperCase()+'</strong><span>Required DNA: '+evoCost+' · Available: '+remaining+'</span>':'<strong>STRUCTURE RECONFIGURATION</strong><span>Build with your available DNA</span>';
    drawPreview();
  }
  function startDrag(id,event){
    const p=PARTS.find(item=>item.id===id);if(!p||remaining<p.cost){$('editorMessage').textContent='Not enough DNA for '+(p?p.name:'that structure')+'.';return;}
    event.preventDefault();dragPart=id;
    ghost=document.createElement('div');ghost.className='drag-ghost';ghost.textContent=p.name;document.body.appendChild(ghost);moveGhost(event);
  }
  function blueprintPosition(event){const rect=blueprint.getBoundingClientRect();return {x:Math.max(-.95,Math.min(.95,(event.clientX-(rect.left+rect.width/2))/(rect.width*.38))),y:Math.max(-.95,Math.min(.95,(event.clientY-(rect.top+rect.height/2))/(rect.height*.38))),inside:event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom};}
  function moveGhost(event){
    if(ghost){ghost.style.left=event.clientX+'px';ghost.style.top=event.clientY+'px';}
    if(movingPlacement>=0&&placements[movingPlacement]){
      const pos=blueprintPosition(event),owner=bodyCells[Number(placements[movingPlacement].cellIndex)||0]||bodyCells[0];if(pos.inside){placements[movingPlacement].x=pos.x-owner.x;placements[movingPlacement].y=pos.y-owner.y;render();}
    }
  }
  blueprint.addEventListener('pointerdown',event=>{
    const node=event.target.closest('.blueprint-part');if(!node)return;
    const index=Array.from(blueprint.querySelectorAll('.blueprint-part')).indexOf(node);if(index<0)return;
    event.preventDefault();event.stopPropagation();movingPlacement=index;selectedPlacement=index;
    node.setPointerCapture?.(event.pointerId);
    $('editorMessage').textContent='Moving '+placements[index].id+'. Drag it to its new position.';
  });
  function endDrag(event){
    if(movingPlacement>=0){const pos=blueprintPosition(event);if(pos.inside&&placements[movingPlacement]){const owner=bodyCells[Number(placements[movingPlacement].cellIndex)||0]||bodyCells[0];placements[movingPlacement].x=pos.x-owner.x;placements[movingPlacement].y=pos.y-owner.y;selectedPlacement=movingPlacement;$('editorMessage').textContent='Structure repositioned.';}movingPlacement=-1;render();return;}
    if(placingCell)return;
    if(!dragPart)return;
    const rect=blueprint.getBoundingClientRect();
    const droppedOnBlueprint=event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
    if(droppedOnBlueprint){
      const x=Math.max(-.95,Math.min(.95,(event.clientX-(rect.left+rect.width/2))/(rect.width*.38)));
      const y=Math.max(-.95,Math.min(.95,(event.clientY-(rect.top+rect.height/2))/(rect.height*.38)));
      const owner=bodyCells[activeBodyCell]||bodyCells[0];addPart(dragPart,x-owner.x,y-owner.y);$('editorMessage').textContent='Structure attached to '+(activeBodyCell===0?'the main cell':'attached cell '+activeBodyCell)+'.';
    }
    suppressCardClick=droppedOnBlueprint;
    if(ghost)ghost.remove();ghost=null;dragPart=null;
  }
  list.addEventListener('pointerdown',event=>{const card=event.target.closest('[data-part]');if(card)startDrag(card.dataset.part,event);});
  list.addEventListener('click',event=>{if(event.detail===0)return;if(suppressCardClick){suppressCardClick=false;return;}const card=event.target.closest('[data-part]');if(card&&!dragPart)addPart(card.dataset.part);});
  window.addEventListener('pointermove',moveGhost);window.addEventListener('pointerup',endDrag);
  list.addEventListener('keydown',event=>{const card=event.target.closest('[data-part]');if(!card||!['Enter',' '].includes(event.key))return;event.preventDefault();addPart(card.dataset.part);});
  window.addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey)return;const tag=event.target?.tagName?.toLowerCase();if(['input','textarea','select'].includes(tag)||event.target?.isContentEditable)return;if(event.key.toLowerCase()==='r'){event.preventDefault();rotateSelected(event.shiftKey?-15:15);}else if(event.key==='Delete'||event.key==='Backspace'){if(selectedPlacement>=0){event.preventDefault();removePart(selectedPlacement);}}else if(event.key==='Escape'&&placingCell){placingCell=false;$('placeCellButton').textContent='Place expansion cell';$('editorMessage').textContent='Cell placement cancelled.';}});
    $('bodyCellSelect')?.addEventListener('change',event=>{activeBodyCell=Math.max(0,Math.min(bodyCells.length-1,Number(event.target.value)||0));activeContainer='cell';refreshInternalTargets();render();$('editorMessage').textContent='Editing '+(activeBodyCell===0?'the main cell':'attached cell '+activeBodyCell)+'.';});
  $('removeBodyCell')?.addEventListener('click',()=>{if(activeBodyCell===0){$('editorMessage').textContent='The main cell cannot be removed.';return;}removeBodyCell(activeBodyCell);});
  $('placeCellButton').hidden=!(save.multicellular||evolution==='multicellular'||save.pendingCell);
  $('placeCellButton').addEventListener('click',()=>{placingCell=!placingCell;$('placeCellButton').textContent=placingCell?'Tap blueprint to place cell…':'Place expansion cell';$('editorMessage').textContent=placingCell?'Choose the position of the new body cell.':'Cell placement cancelled.';});
  blueprint.addEventListener('click',event=>{if(!placingCell||event.target.closest('.blueprint-part,.blueprint-body-cell'))return;if(save.pendingCell&&bodyCells.length>=(Number(save.cells?.length||1)+1))return;const rect=blueprint.getBoundingClientRect();const x=Math.max(-.95,Math.min(.95,(event.clientX-(rect.left+rect.width/2))/(rect.width*.38)));const y=Math.max(-.95,Math.min(.95,(event.clientY-(rect.top+rect.height/2))/(rect.height*.38)));if(!validCellPosition(x,y)){ $('editorMessage').textContent='That position overlaps another cell. Place it farther away.';return;}bodyCells.push({x,y});placingCell=false;$('placeCellButton').textContent='Place expansion cell';$('editorMessage').textContent='Expansion cell placed. You control its exact position.';render();});
  $('externalView').addEventListener('click',()=>setPlacementView('external'));
  $('internalView').addEventListener('click',()=>setPlacementView('internal'));
  $('internalContainerSelect')?.addEventListener('change',event=>{activeContainer=event.target.value;render();});
  window.addEventListener('resize',drawPreview);
  $('rotateLeft').addEventListener('click',()=>rotateSelected(-15));
  $('rotateRight').addEventListener('click',()=>rotateSelected(15));
  $('removeSelected').addEventListener('click',()=>{if(selectedPlacement>=0)removePart(selectedPlacement);});
  $('cancelEditor').addEventListener('click',()=>{if(save.pendingCellRollback){Object.assign(save,save.pendingCellRollback);delete save.pendingCellRollback;delete save.pendingCell;localStorage.setItem('mitosis-save',JSON.stringify(save));window.MITOSIS_SAVES?.save(save);}location.href=gameUrl;});
  $('applyBuild').addEventListener('click',()=>{
    if(evoCost&&remaining<evoCost){$('editorMessage').textContent='You need '+evoCost+' DNA reserved for this evolution. Remove some structures or cancel.';return;}
    if(evolution==='mitochondria')save.mitochondria=true;
    if(evolution==='multicellular'){save.multicellular=true;if(bodyCells.length<2){$('editorMessage').textContent='Place at least one expansion cell to start your multicellular organism.';return;}}
    if(save.pendingCell&&bodyCells.length<Number(save.cells?.length||1)+1){$('editorMessage').textContent='Place the new cell before applying mitosis.';return;}
    remaining-=evoCost;
    save.dna=remaining;save.parts=counts();save.placements=placements;save.cells=bodyCells;
    save.multicellular=!!save.multicellular;delete save.pendingCell;delete save.pendingCellRollback;
    localStorage.setItem('mitosis-save',JSON.stringify(save));window.MITOSIS_SAVES?.save(save);location.href=gameUrl;
  });
  $('partSearch')?.addEventListener('input',render);
  render();
})();