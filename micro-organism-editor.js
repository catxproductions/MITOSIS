/* MITOSIS — emergent tissue construction editor */
(() => {
  const W=12,H=9,COST=2;
  const TISSUES=[
    {id:'epithelial',name:'Epithelial',tag:'LINING',color:'#65cdb9',symbol:'E',desc:'Surface and lining cells.'},
    {id:'muscle',name:'Muscle',tag:'CONTRACTILE',color:'#df8a86',symbol:'M',desc:'Contractile cells for movement and pumping.'},
    {id:'connective',name:'Connective',tag:'SUPPORT',color:'#c9b27b',symbol:'C',desc:'Structural cells and extracellular matrix.'},
    {id:'neural',name:'Neural',tag:'SIGNAL',color:'#b99be4',symbol:'N',desc:'Signal-carrying cells and processing networks.'},
    {id:'blood',name:'Blood',tag:'TRANSPORT',color:'#d66f79',symbol:'B',desc:'Transport and exchange cells.'},
    {id:'glandular',name:'Glandular',tag:'SECRETION',color:'#e6bd70',symbol:'G',desc:'Secretory and digestive cells.'},
    {id:'bone',name:'Bone',tag:'RIGID SUPPORT',color:'#d6d1b8',symbol:'O',desc:'Rigid mineralized support cells.'},
    {id:'cartilage',name:'Cartilage',tag:'FLEXIBLE SUPPORT',color:'#8eb5c8',symbol:'K',desc:'Flexible cushioning support cells.'},
    {id:'adipose',name:'Adipose',tag:'STORAGE',color:'#d9bd82',symbol:'A',desc:'Energy-storage cells.'}
  ];
  const RECIPES=[
    {id:'muscleBundle',name:'Muscle bundle',needs:{muscle:5,connective:2},effect:'Movement and contraction'},
    {id:'skin',name:'Protective epithelium',needs:{epithelial:5,connective:2},effect:'Outer protection'},
    {id:'heart',name:'Pumping organ',needs:{muscle:5,blood:4,connective:2},effect:'Circulation and energy balance'},
    {id:'gut',name:'Digestive organ',needs:{epithelial:4,glandular:3,muscle:2},effect:'Nutrient processing'},
    {id:'lung',name:'Gas-exchange organ',needs:{epithelial:4,blood:3,connective:1},effect:'Respiration efficiency'},
    {id:'neuralCenter',name:'Neural center',needs:{neural:5,connective:2},effect:'Sensing and coordination'},
    {id:'skeleton',name:'Support framework',needs:{bone:4,cartilage:3,connective:3},effect:'Structural resistance'},
    {id:'kidneys',name:'Filtration organ',needs:{epithelial:3,blood:3,glandular:2},effect:'Waste processing'},
    {id:'energyDepot',name:'Energy depot',needs:{adipose:5,blood:1,connective:1},effect:'Energy storage'}
  ];
  const $=id=>document.getElementById(id);
  let save;try{save=JSON.parse(sessionStorage.getItem('mitosis-save')||'null');}catch{save=null;}
  if(!save||!save.species||!save.multicellular){location.href='game-screen.html';return;}
  if(!save.clusterStage){save.clusterStage=true;save.microDNA=150;}
  let dna=Math.max(0,Number(save.microDNA)||0);
  let sizeScale=Math.max(1,Math.min(2.5,Number(save.sizeScale)||1));
  const sizeCosts=[30,40,50,60,70,80],sizeLevel=()=>Math.max(0,Math.min(6,Math.round((sizeScale-1)/.25)));
  let selected='epithelial',erase=false;
  let grid=Array.isArray(save.microTissues)&&save.microTissues.length===W*H?save.microTissues.slice():Array(W*H).fill('');
  // Migrate body plans made in the previous editor into equivalent tissue layouts.
  if((!Array.isArray(save.microTissues)||save.microTissues.length===0)&&save.microOrgans){
    let cursor=0;
    const legacy=[
      ['muscleBundle',Number(save.microOrgans.muscles)||0],['skin',Number(save.microOrgans.skin)||0],
      ['heart',Number(save.microOrgans.heart)||0],['gut',Math.max(Number(save.microOrgans.stomach)||0,Number(save.microOrgans.intestine)||0)],
      ['lung',Number(save.microOrgans.lungs)||0],['neuralCenter',Math.max(Number(save.microOrgans.nerves)||0,Number(save.microOrgans.senses)||0)],
      ['skeleton',Number(save.microOrgans.skeleton)||0],['kidneys',Number(save.microOrgans.kidneys)||0]
    ];
    for(const [id,amount] of legacy){const recipe=RECIPES.find(r=>r.id===id);for(let n=0;n<Math.min(2,amount);n++)for(const [tissue,needed] of Object.entries(recipe.needs))for(let k=0;k<needed&&cursor<grid.length;k++)grid[cursor++]=tissue;}
  }
  const gameUrl='game-screen.html?species='+encodeURIComponent(save.species);
  $('returnGame').href=gameUrl;
  const countTissues=()=>grid.reduce((out,id)=>(id&&(out[id]=(out[id]||0)+1),out),{});
  function tissueRegions(){
    const seen=new Set(),regions=[];
    for(let start=0;start<grid.length;start++){
      if(!grid[start]||seen.has(start))continue;
      const queue=[start],counts={};seen.add(start);
      while(queue.length){
        const index=queue.shift(),id=grid[index];counts[id]=(counts[id]||0)+1;
        const x=index%W,y=Math.floor(index/W),neighbors=[];
        if(x>0)neighbors.push(index-1);if(x<W-1)neighbors.push(index+1);
        if(y>0)neighbors.push(index-W);if(y<H-1)neighbors.push(index+W);
        for(const next of neighbors)if(grid[next]&&!seen.has(next)){seen.add(next);queue.push(next);}
      }
      regions.push(counts);
    }
    return regions;
  }
  function organStatus(counts,recipe){
    return tissueRegions().reduce((total,region)=>{
      const possible=Math.min(...Object.entries(recipe.needs).map(([id,n])=>Math.floor((region[id]||0)/n)));
      return total+(Number.isFinite(possible)?possible:0);
    },0);
  }
  function render(){
    const counts=countTissues(),total=grid.filter(Boolean).length;
    $('microDNA').textContent=Math.floor(dna);$('tissueTotal').textContent=total;$('tissueCount').textContent=total+' TISSUE CLUSTERS';$('organCount').textContent=RECIPES.reduce((n,r)=>n+organStatus(counts,r),0);
    const level=sizeLevel(),cost=sizeCosts[level];$('sizeLevelText').textContent='CURRENT SIZE · '+Math.round(sizeScale*100)+'%'+(level>=6?' · MAXIMUM':'');$('growCellButton').textContent=level>=6?'MAX SIZE':'Grow · '+cost+' DNA';$('growCellButton').disabled=level>=6||dna<cost;
    $('tissuePalette').innerHTML=TISSUES.map(t=>'<button type="button" class="tissue-choice '+(selected===t.id&&!erase?'active':'')+'" data-tissue="'+t.id+'"><span class="tissue-swatch" style="--tissue-color:'+t.color+'">'+t.symbol+'</span><span><strong>'+t.name+'</strong><small>'+t.tag+' · '+(counts[t.id]||0)+' CLUSTERS</small><em>'+t.desc+'</em></span></button>').join('');
    $('tissueBoard').innerHTML=grid.map((id,i)=>{const t=TISSUES.find(x=>x.id===id);return '<button type="button" role="gridcell" aria-label="Grid cell '+(i+1)+(t?', '+t.name:' empty')+'" class="tissue-tile '+(t?'filled':'empty')+'" data-index="'+i+'" '+(t?'style="--tissue-color:'+t.color+'"':'')+'>'+(t?t.symbol:'')+'</button>';}).join('');
    $('organRecipes').innerHTML=RECIPES.map(r=>{const n=organStatus(counts,r),need=Object.entries(r.needs).map(([id,v])=>v+' '+TISSUES.find(t=>t.id===id).name).join(' + ');return '<article class="organ-recipe '+(n?'complete':'')+'"><strong>'+r.name+'</strong><small>'+need+'</small><span>'+(n?'ASSEMBLED ×'+n:'INCOMPLETE')+' · '+r.effect+'</span></article>';}).join('');
    $('eraseTissue').classList.toggle('active',erase);
  }
  $('tissuePalette').addEventListener('click',e=>{const b=e.target.closest('[data-tissue]');if(!b)return;selected=b.dataset.tissue;erase=false;render();});
  $('tissueBoard').addEventListener('click',e=>{
    const tile=e.target.closest('[data-index]');if(!tile)return;const i=Number(tile.dataset.index),old=grid[i];
    if(erase){if(old){grid[i]='';dna+=COST;}render();return;}
    if(old===selected)return;
    if(dna<COST){$('microMessage').textContent='Not enough DNA. Remove a tissue cluster to refund its cost.';return;}
    if(old)dna+=COST;dna-=COST;grid[i]=selected;
    $('microMessage').textContent=TISSUES.find(t=>t.id===selected).name+' cell cluster placed.';render();
  });
  $('growCellButton').addEventListener('click',()=>{const level=sizeLevel(),cost=sizeCosts[level];if(level>=6||dna<cost)return;dna-=cost;sizeScale=Math.min(2.5,sizeScale+.25);$('microMessage').textContent='Cells enlarged to '+Math.round(sizeScale*100)+'%.';render();});
  $('eraseTissue').addEventListener('click',()=>{erase=!erase;render();});
  $('clearTissues').addEventListener('click',()=>{const removed=grid.filter(Boolean).length;grid=Array(W*H).fill('');dna+=removed*COST;$('microMessage').textContent='Tissue layout cleared. DNA refunded.';render();});
  $('cancelMicro').addEventListener('click',()=>location.href=gameUrl);
  $('applyMicro').addEventListener('click',()=>{
    const counts=countTissues(),organs={};
    for(const r of RECIPES){const amount=organStatus(counts,r);if(amount)organs[r.id]=amount;}
    // Translate assembled tissue organs into the existing simulation's functional systems.
    save.microTissues=grid.slice();save.microTissueCounts=counts;save.microOrgans={
      muscles:organs.muscleBundle||0,skin:organs.skin||0,heart:organs.heart||0,
      stomach:organs.gut||0,intestine:organs.gut||0,mouth:organs.gut||0,
      lungs:organs.lung||0,nerves:organs.neuralCenter||0,senses:organs.neuralCenter||0,
      skeleton:organs.skeleton||0,kidneys:organs.kidneys||0,adipose:organs.energyDepot||0
    };
    save.clusterStage=true;save.microDNA=dna;save.microOrganBuilds=organs;save.sizeScale=sizeScale;
    sessionStorage.setItem('mitosis-save',JSON.stringify(save));location.href=gameUrl;
  });
  render();
})();