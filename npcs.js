/* MITOSIS — autonomous ambient organisms: foraging, adaptation and reproduction */
(() => {
  const colors=['#8db5a6','#b5a4cf','#d1ad78','#7eabb9','#d18f83','#8ca9d4'];
  const SPECIES_RADII={cell:30,bacteria:32,amoeba:36,virus:7};
  const BIOMES=[{id:'reef',name:'Nutrient Reef',speed:1.08,drain:.8,nutrient:1.25,adaptation:'photosynthesis'},{id:'acid',name:'Acidic Flats',speed:.92,drain:1.35,nutrient:.8,adaptation:'acidShield'},{id:'thermal',name:'Thermal Vents',speed:1.2,drain:1.2,nutrient:1.05,adaptation:'heatFlagella'},{id:'abyss',name:'Deep Basin',speed:.82,drain:.72,nutrient:1.45,adaptation:'slowMetabolism'}];
  function biomeAt(x,y){const angle=Math.atan2(y,x),distance=Math.hypot(x,y);if(distance<300)return BIOMES[0];if(angle>-.78&&angle<=.78)return BIOMES[2];if(angle>.78&&angle<=2.35)return BIOMES[1];if(angle<-.78&&angle>=-2.35)return BIOMES[3];return BIOMES[0];}
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function makeColony(x,y,kind){
    const palettes={
      barrier:{epithelial:1,connective:1},
      contractile:{muscle:1,connective:1},
      digestive:{glandular:1,epithelial:1},
      signaling:{neural:1,connective:1},
      channel:{transport:1,epithelial:1}
    };
    const tissue=palettes[kind]||palettes.barrier,grid=Array(108).fill(null);
    // Give each NPC colony a distinct compact tissue silhouette.
    const shapes={
      barrier:[[4,2],[5,2],[6,2],[3,3],[4,3],[5,3],[6,3],[7,3],[3,4],[4,4],[5,4],[6,4],[7,4],[4,5],[5,5],[6,5]],
      contractile:[[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[4,5],[5,5],[6,5]],
      digestive:[[4,1],[5,1],[6,1],[3,2],[4,2],[5,2],[6,2],[7,2],[3,3],[4,3],[5,3],[6,3],[7,3],[4,4],[5,4],[6,4]],
      signaling:[[5,1],[4,2],[5,2],[6,2],[3,3],[4,3],[5,3],[6,3],[7,3],[4,4],[5,4],[6,4],[5,5]],
      channel:[[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[3,3],[5,3],[7,3],[4,4],[5,4],[6,4]]
    };
    const points=shapes[kind]||shapes.barrier;
    points.forEach(([x0,y0],i)=>{const types=Object.keys(tissue);grid[y0*12+x0]=types[i%types.length];});
    return {x,y,radius:27,baseRadius:27,sizeScale:1,speed:10+Math.random()*9,angle:Math.random()*Math.PI*2,turnTimer:1+Math.random()*2,
      color:'#69cbb5',species:'cell',energy:90,growth:Math.random()*30,dna:0,cells:[{x:0,y:0}],parts:{},placements:[],
      multicellular:true,clusterStage:true,microTissues:grid,age:0,health:6,hosted:false,forageTimer:0,evolutionTier:2,
      colonyKind:kind,displayName:({barrier:'Barrier Colony',contractile:'Contractile Colony',digestive:'Digestive Colony',signaling:'Signal Colony',channel:'Channel Colony'})[kind]};
  }
  function createPopulation(count,randomPoint,options={}){
    const clusterStage=!!options.clusterStage;
    const speciesMix=clusterStage
      ?['cell','bacteria','amoeba','virus','cell','virus','bacteria','cell','virus','amoeba','cell','bacteria','virus','cell','bacteria','virus','amoeba','cell']
      :['cell','bacteria','amoeba','virus','bacteria','cell','virus','bacteria','amoeba','virus','bacteria','cell','virus','bacteria','amoeba','virus','bacteria','cell'];
    const population=Array.from({length:count},(_,i)=>{
      const p=randomPoint(),species=speciesMix[i%speciesMix.length];
      const radius=SPECIES_RADII[species]*(.9+Math.random()*.2);
      const predator=species==='amoeba'&&i%9===2,scavenger=!predator&&species==='bacteria'&&i%7===3;
      const speed=12+Math.random()*22;
      return {x:p.x,y:p.y,radius,baseRadius:radius,sizeScale:1,speed,baseSpeed:speed,role:predator?'predator':scavenger?'scavenger':'grazer',angle:Math.random()*Math.PI*2,turnTimer:Math.random()*2,
        color:predator?'#e56f79':scavenger?'#b6bd82':species==='virus'?'#d79aff':species==='bacteria'?'#e6c56e':species==='amoeba'?'#ff9e83':colors[i%colors.length],species,energy:75+Math.random()*35,growth:Math.random()*35,dna:0,
        cells:[{x:0,y:0}],parts:{},placements:[],multicellular:false,age:0,health:3,hosted:false,
        forageTimer:0,evolutionTier:0};
    });
    if(clusterStage){
      const kinds=['barrier','contractile','digestive','signaling','channel','barrier'];
      const colonies=kinds.map((kind,i)=>{const p=randomPoint();return makeColony(p.x,p.y,kind);});
      // Keep the microscopic world mixed: independent colonies alongside individual cells and viruses.
      population.splice(0,Math.min(colonies.length,population.length),...colonies);
    }
    return population;
  }
  function forage(npc,nutrients,dt){
    let target=null,best=Infinity;
    for(const n of nutrients){const d=(n.x-npc.x)**2+(n.y-npc.y)**2;if(d<best){best=d;target=n;}}
    if(target&&best<520**2){const desired=Math.atan2(target.y-npc.y,target.x-npc.x);let diff=Math.atan2(Math.sin(desired-npc.angle),Math.cos(desired-npc.angle));npc.angle+=clamp(diff,-2.8*dt,2.8*dt);}
  }
  function evolve(npc){
    const tier=npc.evolutionTier||0;
    if(npc.dna>=2&&tier<1){npc.parts.flagellum=1;npc.speed*=1.18;npc.evolutionTier=1;return 'propulsion';}
    if(npc.dna>=4&&tier<2){npc.parts.cellWall=1;npc.baseRadius=Math.min(SPECIES_RADII[npc.species]*1.5,(npc.baseRadius||npc.radius)+1.5);npc.radius=npc.baseRadius*(npc.sizeScale||1);npc.evolutionTier=2;return 'protection';}
    if(npc.dna>=6&&tier<3){npc.parts.filopodia=2;npc.evolutionTier=3;return 'sensing';}
    if(npc.dna>=8&&tier<4&&npc.species==='cell'){npc.multicellular=true;npc.cells.push({x:npc.radius*2.05,y:0});npc.evolutionTier=4;return 'multicellularity';}
    return null;
  }
  function adaptToBiome(npc,biome){
    if(npc.adaptedBiome===biome.id||npc.evolutionTier<2)return;
    npc.adaptedBiome=biome.id;npc.parts=npc.parts||{};
    if(biome.id==='reef'){npc.parts.photosystem=1;npc.energy=Math.min(140,npc.energy+8);npc.color='#83c98a';}
    else if(biome.id==='acid'){npc.parts.cellWall=1;npc.parts.capsule=1;npc.health=Math.max(npc.health||3,4);npc.color='#c9d6a1';}
    else if(biome.id==='thermal'){npc.parts.flagellum=1;npc.baseSpeed=(npc.baseSpeed||npc.speed)*1.12;npc.color='#e6a16f';}
    else if(biome.id==='abyss'){npc.metabolismScale=.68;npc.color='#83a9c8';}
    npc.lastEvolution='adapted to '+biome.name;
  }
  function canInject(npc){
    const p=npc.parts||{};
    return npc.species==='virus'||((p.tailTube||0)>0&&(p.baseplate||0)>0&&(p.tailFibers||0)>0)||npc.viralInjection===true;
  }
  function spawnViralOffspring(npcs,host,source){
    const available=Math.max(0,60-npcs.length),count=Math.min(2+Math.floor(Math.random()*3),available);
    const sourceParts={...(source.parts||{})};
    for(let i=0;i<count;i++){
      const angle=Math.random()*Math.PI*2,d=host.radius+10+Math.random()*20;
      const baseRadius=5;
      npcs.push({x:host.x+Math.cos(angle)*d,y:host.y+Math.sin(angle)*d,radius:baseRadius*(source.sizeScale||1),baseRadius,sizeScale:source.sizeScale||1,
        speed:source.speed||32,angle:Math.random()*Math.PI*2,turnTimer:.5+Math.random()*2,color:'#d79aff',species:'virus',energy:75,growth:0,dna:0,
        cells:[{x:0,y:0}],parts:sourceParts,placements:(source.placements||[]).map(p=>({...p})),multicellular:false,age:0,health:1,hosted:false,
        forageTimer:0,evolutionTier:0,viralInjection:true,infectionCooldown:2});
    }
  }
  function update(npcs,dt,player,nutrients=[]){
    const frameCount=npcs.length;
    for(let index=0;index<frameCount;index++){
      const npc=npcs[index];npc.age+=dt;npc.turnTimer-=dt;
      const biome=biomeAt(npc.x,npc.y);npc.biome=biome.id;const baseSpeed=npc.baseSpeed||npc.speed;npc.speed=baseSpeed*biome.speed;adaptToBiome(npc,biome);
      npc.forageTimer=(npc.forageTimer||0)-dt;
      if(npc.forageTimer<=0){forage(npc,nutrients,dt);npc.forageTimer=.35;}
      if(npc.turnTimer<=0){npc.angle+=(Math.random()-.5)*1.2;npc.turnTimer=1.5+Math.random()*2.5;}
      if(npc.infected){
        npc.infected.elapsed+=dt;
        if(npc.infected.elapsed>=npc.infected.duration){
          const source=npc.infected.source||{species:'virus',parts:{},speed:32,sizeScale:1};
          spawnViralOffspring(npcs,npc,source);
          npc.pendingRemoval=true;
          continue;
        }
        npc.x+=Math.cos(npc.angle)*npc.speed*.18*dt;npc.y+=Math.sin(npc.angle)*npc.speed*.18*dt;
        continue;
      }
      npc.infectionCooldown=Math.max(0,(npc.infectionCooldown||0)-dt);
      const dx=player.x-npc.x,dy=player.y-npc.y,dist=Math.hypot(dx,dy);
      // Predatory amoebae pursue smaller NPCs; prey flee when a predator closes in.
      if(npc.role==='predator'){
        let prey=null,nearest=360;
        for(const candidate of npcs){if(candidate===npc||candidate.pendingRemoval||candidate.infected||candidate.species==='virus'||candidate.radius>=npc.radius*.92)continue;const d=Math.hypot(candidate.x-npc.x,candidate.y-npc.y);if(d<nearest){nearest=d;prey=candidate;}}
        if(prey){const desired=Math.atan2(prey.y-npc.y,prey.x-npc.x),turn=Math.atan2(Math.sin(desired-npc.angle),Math.cos(desired-npc.angle));npc.angle+=clamp(turn,-3.1*dt,3.1*dt);if(nearest<npc.radius+prey.radius+4){prey.health=(prey.health??3)-1.5*dt;if(prey.health<=0){prey.pendingRemoval=true;npc.energy=Math.min(140,npc.energy+24);npc.growth=Math.min(100,npc.growth+18);npc.lastHunt='successful';}}}
      }else{
        const hunter=npcs.find(other=>other!==npc&&other.role==='predator'&&Math.hypot(other.x-npc.x,other.y-npc.y)<150);
        if(hunter){const away=Math.atan2(npc.y-hunter.y,npc.x-hunter.x),turn=Math.atan2(Math.sin(away-npc.angle),Math.cos(away-npc.angle));npc.angle+=clamp(turn,-2.8*dt,2.8*dt);}
      }
      if(dist<145&&dist>0){const away=Math.atan2(-dy,-dx);let diff=Math.atan2(Math.sin(away-npc.angle),Math.cos(away-npc.angle));npc.angle+=clamp(diff,-1.8*dt,1.8*dt);}
      // Autonomous injectors seek nearby uninfected host organisms and infect on contact.
      if(canInject(npc)&&npc.infectionCooldown<=0){
        let host=null,nearest=Infinity;
        for(const candidate of npcs){
          if(candidate===npc||candidate.species==='virus'||candidate.infected||candidate.pendingRemoval)continue;
          const d=Math.hypot(candidate.x-npc.x,candidate.y-npc.y);
          if(d<nearest){nearest=d;host=candidate;}
        }
        if(host&&nearest<190){
          const desired=Math.atan2(host.y-npc.y,host.x-npc.x);
          let turn=Math.atan2(Math.sin(desired-npc.angle),Math.cos(desired-npc.angle));
          npc.angle+=clamp(turn,-2.4*dt,2.4*dt);
          if(nearest<=npc.radius+host.radius+9){
            host.infected={elapsed:0,duration:7+Math.random()*3,source:{species:npc.species,parts:{...(npc.parts||{})},placements:(npc.placements||[]).map(p=>({...p})),speed:npc.speed,sizeScale:npc.sizeScale||1}};
            host.infectionCooldown=12;
            npc.infectionCooldown=5;
            npc.lastEvolution='viral injection';
          }
        }
      }
      if(npc.role==='scavenger'&&npc.energy<85){const remains=npcs.find(other=>other!==npc&&other.pendingRemoval&&Math.hypot(other.x-npc.x,other.y-npc.y)<240);if(remains){const a=Math.atan2(remains.y-npc.y,remains.x-npc.x),turn=Math.atan2(Math.sin(a-npc.angle),Math.cos(a-npc.angle));npc.angle+=clamp(turn,-2.2*dt,2.2*dt);npc.energy=Math.min(140,npc.energy+dt*1.8);}}
      const propulsion=npc.parts.flagellum?1.2:1;
      npc.x+=Math.cos(npc.angle)*npc.speed*propulsion*dt;npc.y+=Math.sin(npc.angle)*npc.speed*propulsion*dt;
      if(Math.abs(npc.x)>950||Math.abs(npc.y)>950)npc.angle=Math.atan2(-npc.y,-npc.x);
      npc.energy=Math.max(0,npc.energy-dt*.075*biome.drain*(npc.metabolismScale||1));if(biome.id==='reef'&&npc.parts.photosystem)npc.energy=Math.min(140,npc.energy+dt*.11);
      npc.growth=Math.min(100,npc.growth+dt*(npc.species==='bacteria'?1.5:1.1));
      for(let i=nutrients.length-1;i>=0;i--){const n=nutrients[i];if(Math.hypot(n.x-npc.x,n.y-npc.y)<npc.radius+n.r+7){
        npc.energy=Math.min(140,npc.energy+n.energy*2.1);npc.growth=Math.min(100,npc.growth+n.energy*1.35);nutrients.splice(i,1);break;
      }}
      if(npc.energy<28&&npc.growth<100)npc.growth=Math.min(100,npc.growth+dt*.8);
      if(npc.growth>=100&&npc.energy>=24&&npc.age>8){
        npc.growth=0;npc.energy-=22;npc.dna=(npc.dna||0)+2;
        const adaptation=evolve(npc);if(adaptation)npc.lastEvolution=adaptation;
        if(npc.multicellular){
          const angle=Math.random()*Math.PI*2,d=npc.radius*2.05;
          npc.cells.push({x:Math.cos(angle)*d,y:Math.sin(angle)*d});
          if(npc.cells.length>5)npc.cells.splice(1,1);
        }else if(npcs.length<42){
          const angle=Math.random()*Math.PI*2,offset=npc.radius*2.1;
          npcs.push({...npc,x:npc.x+Math.cos(angle)*offset,y:npc.y+Math.sin(angle)*offset,
            radius:npc.radius,baseRadius:npc.baseRadius||npc.radius,sizeScale:npc.sizeScale||1,energy:Math.max(30,npc.energy*.72),growth:0,dna:0,
            cells:[{x:0,y:0}],parts:{...npc.parts},placements:(npc.placements||[]).map(p=>({...p})),
            multicellular:false,age:0,evolutionTier:npc.evolutionTier||0,turnTimer:Math.random()*2});
        }
      }
      if(npc.energy<=0){npc.energy=24;npc.growth=Math.max(npc.growth,55);}
    }
    for(let i=npcs.length-1;i>=0;i--)if(npcs[i].pendingRemoval)npcs.splice(i,1);
  }
  window.MITOSIS_NPCS={createPopulation,update,biomeAt,BIOMES};
})();