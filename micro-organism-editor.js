/* MITOSIS — Cluster Stage body-plan editor */
(() => {
  const ORGANS=[
    {id:'mouth',name:'Mouth',system:'DIGESTIVE',cost:12,max:1,desc:'Improves nutrient intake and feeding efficiency.',x:50,y:27},
    {id:'stomach',name:'Stomach',system:'DIGESTIVE',cost:18,max:1,desc:'Processes collected nutrients into usable energy.',x:50,y:43},
    {id:'intestine',name:'Intestine',system:'DIGESTIVE',cost:16,max:2,desc:'Improves nutrient absorption.',x:50,y:56},
    {id:'muscles',name:'Muscle bundles',system:'MUSCULAR',cost:20,max:3,desc:'Increases movement speed and body coordination.',x:24,y:48},
    {id:'heart',name:'Heart',system:'CIRCULATORY',cost:24,max:2,desc:'Supports circulation and reduces baseline energy use.',x:43,y:43},
    {id:'lungs',name:'Lungs',system:'RESPIRATORY',cost:18,max:2,desc:'Improves energy efficiency in air-breathing environments.',x:57,y:37},
    {id:'gills',name:'Gills',system:'RESPIRATORY',cost:15,max:2,desc:'Adds aquatic respiration adaptation.',x:68,y:39},
    {id:'nerves',name:'Nerve network',system:'NERVOUS',cost:20,max:2,desc:'Improves coordination and response.',x:50,y:18},
    {id:'senses',name:'Sensory organs',system:'SENSORY',cost:14,max:3,desc:'Expands the range at which nutrients and nearby organisms are detected.',x:50,y:8},
    {id:'skeleton',name:'Internal support',system:'STRUCTURAL',cost:22,max:2,desc:'Adds structural support and resistance to impacts.',x:50,y:49},
    {id:'skin',name:'Protective covering',system:'INTEGUMENTARY',cost:16,max:2,desc:'Improves protection from contact damage.',x:78,y:58},
    {id:'kidneys',name:'Filtration organs',system:'EXCRETORY',cost:17,max:2,desc:'Improves internal waste processing and energy balance.',x:58,y:61}
  ];
  const $=id=>document.getElementById(id);
  let save;
  try{save=JSON.parse(sessionStorage.getItem('mitosis-save')||'null');}catch{save=null;}
  if(!save||!save.species||!save.multicellular){location.href='game-screen.html';return;}
  if(!save.clusterStage){save.clusterStage=true;save.microDNA=150;save.microOrgans={};}
  let dna=Math.max(0,Number.isFinite(Number(save.microDNA))?Number(save.microDNA):150);
  let sizeScale=Math.max(1,Math.min(2.5,Number(save.sizeScale)||1));
  const sizeCosts=[30,40,50,60,70,80];
  const sizeLevel=()=>Math.max(0,Math.min(6,Math.round((sizeScale-1)/.25)));
  const organs={...(save.microOrgans||{})};
  const gameUrl='game-screen.html?species='+encodeURIComponent(save.species);
  $('returnGame').href=gameUrl;
  const total=()=>Object.values(organs).reduce((sum,n)=>sum+Math.max(0,Number(n)||0),0);
  const systems=()=>new Set(ORGANS.filter(o=>(organs[o.id]||0)>0).map(o=>o.system)).size;
  function render(){
    $('microDNA').textContent=Math.floor(dna);
    $('organCount').textContent=total();
    $('systemCount').textContent=systems();
    const level=sizeLevel(),nextCost=sizeCosts[level];
    $('sizeLevelText').textContent='CURRENT SIZE · '+Math.round(sizeScale*100)+'%'+(level>=6?' · MAXIMUM REACHED':'');
    $('growCellButton').textContent=level>=6?'MAX SIZE REACHED':'Grow · '+nextCost+' DNA';
    $('growCellButton').disabled=level>=6||dna<nextCost;
    $('microBlueprint').style.transform='scale('+Math.min(1.28,1+(sizeScale-1)*.18)+')';
    $('organLibrary').innerHTML=ORGANS.map(o=>{
      const count=Math.max(0,Number(organs[o.id])||0);
      return '<article class="organ-card"><div class="organ-copy"><span class="organ-system">'+o.system+'</span><strong>'+o.name+'</strong><p>'+o.desc+'</p><small>'+o.cost+' DNA · '+count+'/'+o.max+' BUILT</small></div><div class="organ-controls"><button type="button" data-remove="'+o.id+'" aria-label="Remove '+o.name+'" '+(count<=0?'disabled':'')+'>−</button><b>'+count+'</b><button type="button" data-add="'+o.id+'" aria-label="Add '+o.name+'" '+(count>=o.max||dna<o.cost?'disabled':'')+'>+</button></div></article>';
    }).join('');
    $('organMarkers').innerHTML=ORGANS.filter(o=>(organs[o.id]||0)>0).map(o=>'<span class="organ-marker" style="left:'+o.x+'%;top:'+o.y+'%" title="'+o.name+'">'+o.name+(organs[o.id]>1?' ×'+organs[o.id]:'')+'</span>').join('');
  }
  $('growCellButton').addEventListener('click',()=>{
    const level=sizeLevel(),cost=sizeCosts[level];
    if(level>=6||dna<cost)return;
    dna-=cost;sizeScale=Math.min(2.5,sizeScale+.25);
    $('microMessage').textContent='Cell enlargement complete. Your organism is now '+Math.round(sizeScale*100)+'% of its original cell size.';
    render();
  });
  $('organLibrary').addEventListener('click',event=>{
    const add=event.target.closest('[data-add]'),remove=event.target.closest('[data-remove]');
    if(add){const o=ORGANS.find(item=>item.id===add.dataset.add);if(!o)return;const count=Number(organs[o.id]||0);if(count>=o.max||dna<o.cost)return;organs[o.id]=count+1;dna-=o.cost;$('microMessage').textContent=o.name+' added to your body plan.';render();}
    if(remove){const o=ORGANS.find(item=>item.id===remove.dataset.remove);if(!o)return;const count=Number(organs[o.id]||0);if(count<=0)return;organs[o.id]=count-1;if(!organs[o.id])delete organs[o.id];dna+=o.cost;$('microMessage').textContent=o.name+' removed. DNA refunded.';render();}
  });
  $('cancelMicro').addEventListener('click',()=>location.href=gameUrl);
  $('applyMicro').addEventListener('click',()=>{
    save.clusterStage=true;save.microDNA=dna;save.microOrgans={...organs};save.sizeScale=sizeScale;
    sessionStorage.setItem('mitosis-save',JSON.stringify(save));
    location.href=gameUrl;
  });
  render();
})();