/* MITOSIS — canvas rendering */
(() => {
  function cell(ctx,x,y,r,color,glow=true){
    ctx.save();ctx.translate(x,y);if(glow){ctx.shadowColor=color;ctx.shadowBlur=18;}
    const g=ctx.createRadialGradient(-r*.35,-r*.4,r*.08,0,0,r*1.2);g.addColorStop(0,'#fff');g.addColorStop(.18,color);g.addColorStop(1,color+'55');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=color;ctx.globalAlpha=.65;ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#142b31';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(r*.15,r*.05,r*.28,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function drawOrganism(ctx,p,glow=false){
    if(p.species!=='virus'){cell(ctx,p.x,p.y,p.radius,p.color,glow);return;}
    const r=Math.max(7.5,p.radius||5),color='#d79aff';
    ctx.save();ctx.translate(p.x,p.y);ctx.shadowColor=color;ctx.shadowBlur=14;
    ctx.strokeStyle='#efcfff';ctx.lineWidth=1.6;ctx.fillStyle='#8e62b7';
    for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(r*.68,0);ctx.lineTo(r*1.55,0);ctx.stroke();ctx.beginPath();ctx.arc(r*1.55,0,1.8,0,Math.PI*2);ctx.fillStyle='#f1d9ff';ctx.fill();ctx.restore();}
    ctx.beginPath();ctx.arc(0,0,r*.78,0,Math.PI*2);ctx.fillStyle='#8e62b7';ctx.fill();ctx.stroke();
    ctx.shadowBlur=0;ctx.beginPath();ctx.arc(0,0,r*.38,0,Math.PI*2);ctx.fillStyle='#e5b9ff';ctx.fill();
    ctx.restore();
  }
  function drawColony(ctx,p){
    const grid=Array.isArray(p.microTissues)?p.microTissues:[];
    const cols=12,rows=9,scale=Math.max(.7,Math.min(2.5,Number(p.sizeScale)||1)),tile=16*scale;
    const palette={epithelial:'#65cdb9',muscle:'#df8a86',connective:'#c9b27b',neural:'#b99be4',glandular:'#e6bd70',transport:'#8eb5c8'};
    const occupied=grid.map((id,index)=>({id,x:index%cols,y:Math.floor(index/cols)})).filter(t=>palette[t.id]);
    if(!occupied.length){drawOrganism(ctx,p,true);return;}
    const minX=Math.min(...occupied.map(t=>t.x)),maxX=Math.max(...occupied.map(t=>t.x));
    const minY=Math.min(...occupied.map(t=>t.y)),maxY=Math.max(...occupied.map(t=>t.y));
    const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
    ctx.save();ctx.translate(p.x,p.y);
    // Outline follows the occupied tissue footprint instead of drawing the entire empty editor grid.
    const left=(minX-centerX)*tile-tile*.62,top=(minY-centerY)*tile-tile*.62;
    const width=(maxX-minX+1)*tile+tile*.24,height=(maxY-minY+1)*tile+tile*.24;
    ctx.beginPath();ctx.roundRect(left,top,width,height,Math.min(tile*.8,18*scale));
    ctx.fillStyle='rgba(73,177,157,.055)';ctx.fill();
    ctx.strokeStyle='rgba(127,231,205,.42)';ctx.lineWidth=Math.max(1,1.4*scale);ctx.stroke();
    for(const t of occupied){
      const x=(t.x-centerX)*tile,y=(t.y-centerY)*tile,color=palette[t.id],r=tile*.46;
      ctx.save();ctx.translate(x,y);
      ctx.shadowColor=color;ctx.shadowBlur=5*scale;ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
      ctx.shadowBlur=0;ctx.strokeStyle='rgba(235,255,249,.72)';ctx.lineWidth=Math.max(1,1.1*scale);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.58)';ctx.beginPath();ctx.arc(-r*.28,-r*.3,r*.17,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
    // No extra center marker: every visible cell belongs to the actual tissue layout.
    ctx.restore();
  }
  function drawParts(ctx,p){
    const allPlacements=Array.isArray(p.placements)?p.placements:null;
    const placements=(allPlacements||[]).filter(item=>(item.compartment||'external')==='external'&&Number(item.cellIndex||0)===Number(p.cellIndex||0)),parts=p.parts||{};
    const styles={pseudopodia:['#66d9bd',5],filopodia:['#9de8db',2],invadopodia:['#d79aff',4],spikes:['#e6c56e',5],flagellum:['#9de8db',3],cilia:['#a8e8b5',2],armor:['#d2e5e0',4],pili:['#83c8d8',3],capsid:['#d79aff',5],tailTube:['#d9dfe8',5],contractileSheath:['#9daebc',7],baseplate:['#e6c56e',5],tailFibers:['#8dd9c7',2],genome:['#e9a8db',3],receptorProteins:['#a8e8b5',3],membranePores:['#7bbbd1',3],ribosomes:['#e6c56e',3],nucleus:['#d79aff',5],chloroplast:['#85c98a',4],cellWall:['#c9d6a1',5],capsule:['#b6c9b7',5],fimbriae:['#b8d8a0',2],endospore:['#d5bd78',5],plasmid:['#e9a8db',3],nucleoid:['#d79aff',4],mitochondrion:['#d78b70',4],roughER:['#7bbbd1',3],smoothER:['#78aebd',3],golgi:['#d5a7db',4],lysosome:['#e6c56e',4],vacuole:['#7bbbd1',4],peroxisome:['#c4d47c',4],cytoskeleton:['#9de8db',3],microtubules:['#a8c8d8',3],centrioles:['#e6c56e',4],vesicles:['#e6c56e',3],contractileVacuole:['#7bbbd1',4],eyespot:['#f0c76a',4],chromatophore:['#dc8b91',4],magnetosome:['#9aa8bd',4],toxinGland:['#c1a0d8',4],adhesivePad:['#8dd9c7',5],contractileFiber:['#9de8db',4],sporeCoat:['#b6c9b7',6],viralEnvelope:['#d79aff',4],viralSpikes:['#d79aff',3],portalProtein:['#e6c56e',4],tailPins:['#e6c56e',3],neckCollar:['#e6c56e',4],tailWhiskers:['#8dd9c7',2],genomeSpool:['#e9a8db',4],matrix:['#bd8fda',4],membraneReceptor:['#a8e8b5',3],ionChannels:['#7bbbd1',4],aquaporins:['#7bbbd1',4],photosystem:['#85c98a',4],thylakoids:['#85c98a',4],basalBody:['#b8c8d8',4],flagellarHook:['#9de8db',4],flagellarMotor:['#7bbbd1',4],flagellarRotor:['#a8c8d8',4],flagellarStator:['#d2e5e0',4],capsomere:['#d79aff',4],tailSpike:['#e6c56e',4],fiberHub:['#8dd9c7',4],tailBase:['#e6c56e',4],genomePackager:['#e9a8db',4],viralPolymerase:['#d5a7db',4],integrase:['#bd8fda',4],reverseTranscriptase:['#d79aff',4],viroplasm:['#9b77bd',4],porin:['#7bbbd1',4],effluxPump:['#78aebd',4],sLayer:['#c9d6a1',4],membraneAnchor:['#a8e8b5',4],extracellularMatrix:['#b8d8a0',4],collagen:['#c9d6a1',4],gapJunction:['#7bbbd1',4],desmosome:['#e6c56e',4],cellPlate:['#85c98a',4],contractileRing:['#d79aff',4],pyrenoid:['#85c98a',4]};
    if(allPlacements){
      if(!placements.length)return;
      ctx.save();ctx.translate(p.x,p.y);
      for(const item of placements){
        const style=styles[item.id];if(!style)continue;
        const [color,width]=style,tx=(Number(item.x)||0)*p.radius*2.5,ty=(Number(item.y)||0)*p.radius*2.5;
        const angle=Math.atan2(ty,tx),length=Math.hypot(tx,ty)||p.radius;
        ctx.save();ctx.translate(tx,ty);ctx.rotate(angle+(Number(item.rotation)||0)*Math.PI/180);ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
        if(item.id==='capsid'||item.id==='nucleus'||item.id==='endospore'||item.id==='lysosome'||item.id==='peroxisome'||item.id==='vacuole'||item.id==='contractileVacuole'||item.id==='eyespot'||item.id==='chromatophore'||item.id==='magnetosome'||item.id==='toxinGland'||item.id==='vesicles'){
          ctx.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3;const x=Math.cos(a)*(item.id==='capsid'?13:10),y=Math.sin(a)*(item.id==='capsid'?13:10);if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.closePath();ctx.fillStyle=item.id==='capsid'?'#8f68b8':color;ctx.fill();ctx.stroke();
        }else if(item.id==='mitochondrion'){ctx.beginPath();ctx.ellipse(0,0,15,8,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(-10,0);ctx.quadraticCurveTo(-5,-7,0,0);ctx.quadraticCurveTo(6,7,11,0);ctx.strokeStyle='#fff0d0';ctx.stroke();
        }else if(item.id==='genome'){
          ctx.beginPath();for(let k=0;k<36;k++){const a=k*.45,rad=2+k*.22;const x=Math.cos(a)*rad,y=Math.sin(a)*rad;if(k===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();
        }else if(item.id==='golgi'||item.id==='roughER'||item.id==='smoothER'||item.id==='thylakoids'){for(let k=0;k<4;k++){ctx.beginPath();ctx.ellipse(0,(k-1.5)*4,13,3,0,0,Math.PI*2);ctx.stroke();}
        }else if(item.id==='baseplate'){
          ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(12,0);ctx.lineTo(0,9);ctx.lineTo(-12,0);ctx.closePath();ctx.fill();ctx.stroke();
        }else if(item.id==='tailFibers'||item.id==='receptorProteins'){
          for(const branch of [-1,0,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(12,branch*7);ctx.lineTo(24,branch*12);ctx.stroke();}
        }else if(item.id==='contractileSheath'||item.id==='centrioles'){
          for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(k*5,-5);ctx.lineTo(k*5,5);ctx.stroke();}
        }else if(item.id==='ribosomes'){
          for(let k=0;k<4;k++){ctx.beginPath();ctx.arc((k%2)*7-3.5,Math.floor(k/2)*7-3.5,2.2,0,Math.PI*2);ctx.fill();}
        }else if(item.id==='chloroplast'||item.id==='photosystem'){
          ctx.beginPath();ctx.ellipse(0,0,12,6,0,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(7,0);ctx.stroke();
        }else if(item.id==='spikes'||item.id==='invadopodia'||item.id==='tailTube'||item.id==='pili'||item.id==='membranePores'||item.id==='fimbriae'||item.id==='viralSpikes'||item.id==='tailPins'||item.id==='tailWhiskers'||item.id==='portalProtein'||item.id==='neckCollar'||item.id==='ionChannels'||item.id==='aquaporins'||item.id==='membraneReceptor'||item.id==='adhesivePad'||item.id==='cellWall'||item.id==='capsule'||item.id==='sporeCoat'||item.id==='viralEnvelope'||item.id==='matrix'||item.id==='cytoskeleton'||item.id==='microtubules'||item.id==='contractileFiber'){
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.max(18,length-p.radius),0);ctx.stroke();
        }else if(item.id==='cilia'||item.id==='vesicles'){
          ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(10,-5,20,2);ctx.stroke();
        }else{
          ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(12,-8,24,0);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();return;
    }
    // Legacy saves without positional placements only render exterior structures here.
    // Organelles and intracellular machinery are never drawn on the cell surface.
    const INTERNAL_PARTS=new Set(['ribosomes','nucleus','chloroplast','endospore','plasmid','nucleoid','mitochondrion','roughER','smoothER','golgi','lysosome','vacuole','peroxisome','cytoskeleton','microtubules','centrioles','vesicles','contractileVacuole','chromatophore','magnetosome','toxinGland','contractileFiber','genome','genomeSpool','matrix','photosystem','thylakoids','viroplasm','genomePackager','viralPolymerase','integrase','reverseTranscriptase','pyrenoid']);
    const exteriorParts=Object.fromEntries(Object.entries(parts).filter(([id])=>!INTERNAL_PARTS.has(id)));
    let index=0,total=Object.values(exteriorParts).reduce((a,b)=>a+Number(b||0),0);
    ctx.save();ctx.translate(p.x,p.y);
    for(const [id,[color,width]] of Object.entries(styles))for(let i=0;i<Number(exteriorParts[id]||0);i++){
      const angle=index*Math.PI*2/Math.max(1,total),len=p.radius+(id==='flagellum'?p.radius*2.8:id==='filopodia'?p.radius*1.8:p.radius*1.15);
      ctx.save();ctx.rotate(angle);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(p.radius*.78,0);ctx.lineTo(len,0);ctx.stroke();ctx.restore();index++;
    }
    ctx.restore();
  }
  function drawClusterEnvironment(ctx,canvas,world,player){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h);
    // Cluster Stage is a separate habitat scene, not a filter over the cellular world.
    const backdrop=ctx.createLinearGradient(0,0,0,h);
    backdrop.addColorStop(0,'#102b3b');backdrop.addColorStop(.48,'#0a2630');backdrop.addColorStop(1,'#061920');
    ctx.fillStyle=backdrop;ctx.fillRect(0,0,w,h);drawBiomeAtmosphere(ctx,w,h,world,player);
    const glow=(x,y,r,color)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(20,90,100,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};
    glow(w*.18,h*.22,Math.max(w,h)*.42,'rgba(41,142,151,.18)');
    glow(w*.82,h*.72,Math.max(w,h)*.48,'rgba(63,118,156,.14)');
    const cx=player.x,cy=player.y,zoom=.92;
    ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);
    // Slow drifting particulate matter gives the habitat depth without covering the organisms.
    for(let i=0;i<110;i++){
      const x=cx+Math.sin(i*17.13+world.time*.035)*w*.92;
      const y=cy+Math.cos(i*9.71+world.time*.027)*h*.92;
      ctx.fillStyle=i%7===0?'rgba(171,229,206,.34)':'rgba(145,203,211,.16)';
      ctx.beginPath();ctx.arc(x,y,1+(i%4)*.45,0,Math.PI*2);ctx.fill();
    }
    // A few broad, low-contrast current streams establish fluid movement in this habitat.
    for(let band=0;band<4;band++){
      ctx.beginPath();
      for(let step=0;step<=28;step++){
        const x=cx-w*1.1+step*(w*2.2/28);
        const y=cy-h*.62+band*h*.42+Math.sin(step*.31+world.time*.18+band*1.7)*25;
        if(step===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.strokeStyle='rgba(94,184,190,.075)';ctx.lineWidth=18;ctx.lineCap='round';ctx.stroke();
    }
    for(const n of world.nutrients){
      ctx.save();ctx.shadowColor='#b6f0b8';ctx.shadowBlur=10;ctx.fillStyle='#b6f0b8';
      ctx.globalAlpha=.72+.28*Math.sin(world.time*2+n.phase);
      ctx.beginPath();ctx.arc(n.x,n.y,Math.max(3,n.r*1.25),0,Math.PI*2);ctx.fill();ctx.restore();
    }
    for(const npc of world.npcs){
      if(npc.clusterStage)drawColony(ctx,npc);
      else{
        drawOrganism(ctx,{...npc,color:npc.infected?'#b45d83':(npc.hosted?'#8a718f':npc.color)},false);
        drawParts(ctx,{...npc,cellIndex:0});
      }
      if(npc.infected){
        ctx.save();ctx.strokeStyle='#d79aff';ctx.globalAlpha=.7;ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(npc.x,npc.y,npc.radius+4+Math.sin(world.time*5)*2,0,Math.PI*2);ctx.stroke();ctx.restore();
      }
    }
    for(const daughter of (world.daughters||[])){drawOrganism(ctx,daughter,true);drawParts(ctx,daughter);}
    if(player.clusterStage)drawColony(ctx,player);
    else{drawOrganism(ctx,player,true);drawParts(ctx,player);}
    ctx.restore();
    ctx.fillStyle='rgba(197,236,226,.7)';ctx.font='11px sans-serif';
    ctx.fillText('CLUSTER ECOSYSTEM  /  FLUID HABITAT',18,24);
  }
  function drawBiomeAtmosphere(ctx,w,h,world,player){
    const biome=window.MITOSIS_NPCS?.biomeAt(player.x,player.y);if(!biome)return;
    const colors={reef:['rgba(45,150,125,.16)','rgba(17,68,72,.02)'],acid:['rgba(160,157,76,.17)','rgba(92,111,54,.025)'],thermal:['rgba(197,91,53,.2)','rgba(95,38,31,.025)'],abyss:['rgba(51,83,145,.2)','rgba(17,31,68,.025)']};
    const pair=colors[biome.id]||colors.reef,g=ctx.createRadialGradient(w*.5,h*.5,10,w*.5,h*.5,Math.max(w,h)*.78);
    g.addColorStop(0,pair[0]);g.addColorStop(1,pair[1]);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.globalAlpha=.22;
    if(biome.id==='reef'){for(let i=0;i<9;i++){const x=(i*137+53)%w,y=(i*83+31)%h;ctx.strokeStyle='#69d9c0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,12+(i%3)*7,0,Math.PI*1.45);ctx.stroke();}}
    else if(biome.id==='acid'){for(let i=0;i<18;i++){const x=(i*97+world.time*3)%w,y=(i*61+Math.sin(world.time+i)*12)%h;ctx.fillStyle='#c5d16e';ctx.beginPath();ctx.arc(x,y,2+i%3,0,Math.PI*2);ctx.fill();}}
    else if(biome.id==='thermal'){for(let i=0;i<12;i++){const x=(i*113+41)%w,y=(h-(world.time*13+i*71)%(h+30));ctx.strokeStyle='#ff9b66';ctx.beginPath();ctx.arc(x,y,3+i%4,0,Math.PI*2);ctx.stroke();}}
    else{for(let i=0;i<22;i++){const x=(i*79+17)%w,y=(i*53+29)%h;ctx.fillStyle='#a9c7ff';ctx.fillRect(x,y,1.5,1.5);}}
    ctx.restore();
  }
  function draw(ctx,canvas,world,player){
    if(world.clusterView||player.clusterStage){drawClusterEnvironment(ctx,canvas,world,player);return;}
    const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle='#071a20';ctx.fillRect(0,0,w,h);drawBiomeAtmosphere(ctx,w,h,world,player);
    const cx=player.x,cy=player.y;ctx.save();ctx.translate(w/2,h/2);ctx.translate(-cx,-cy);
    const grid=100;ctx.strokeStyle='rgba(116,180,174,.055)';ctx.lineWidth=1;
    for(let x=Math.floor((cx-w/2)/grid)*grid;x<cx+w/2+grid;x+=grid){ctx.beginPath();ctx.moveTo(x,cy-h/2-100);ctx.lineTo(x,cy+h/2+100);ctx.stroke();}
    for(let y=Math.floor((cy-h/2)/grid)*grid;y<cy+h/2+grid;y+=grid){ctx.beginPath();ctx.moveTo(cx-w/2-100,y);ctx.lineTo(cx+w/2+100,y);ctx.stroke();}
    for(const n of world.nutrients){ctx.save();ctx.shadowColor='#a8e8b5';ctx.shadowBlur=12;ctx.fillStyle='#a8e8b5';ctx.globalAlpha=.75+.25*Math.sin(world.time*2+n.phase);ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill();ctx.restore();}
    for(const npc of world.npcs){
      drawOrganism(ctx,{...npc,color:npc.infected?'#b45d83':(npc.hosted?'#8a718f':npc.color)},false);
      if(npc.multicellular)(npc.cells||[]).slice(1).forEach((c,i)=>{const attached={...npc,x:npc.x+c.x,y:npc.y+c.y,cellIndex:i+1,placements:(npc.placements||[]).filter(p=>Number(p.cellIndex||0)===i+1)};cell(ctx,attached.x,attached.y,npc.radius*.72,npc.color,false);drawParts(ctx,attached);});
      drawParts(ctx,{...npc,cellIndex:0});
      if(npc.infected){ctx.save();ctx.strokeStyle='#d79aff';ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.beginPath();ctx.arc(npc.x,npc.y,npc.radius+4+Math.sin(world.time*5)*2,0,Math.PI*2);ctx.stroke();ctx.restore();}
    }
    if(world.infection){
      const infection=world.infection,host=infection.host;
      cell(ctx,infection.hostX,infection.hostY,host.radius,host.color,false);
      ctx.save();ctx.beginPath();ctx.arc(infection.hostX,infection.hostY,infection.innerRadius,0,Math.PI*2);ctx.clip();
      const interior=ctx.createRadialGradient(infection.hostX,infection.hostY,2,infection.hostX,infection.hostY,infection.innerRadius);
      interior.addColorStop(0,'#172b3b');interior.addColorStop(1,'#080f1b');ctx.fillStyle=interior;
      ctx.fillRect(infection.hostX-infection.innerRadius,infection.hostY-infection.innerRadius,infection.innerRadius*2,infection.innerRadius*2);
      for(const n of infection.nutrients){ctx.save();ctx.shadowColor='#a8e8b5';ctx.shadowBlur=10;ctx.fillStyle='#a8e8b5';ctx.globalAlpha=.8+.2*Math.sin(world.time*3+n.phase);ctx.beginPath();ctx.arc(infection.hostX+n.x,infection.hostY+n.y,n.r,0,Math.PI*2);ctx.fill();ctx.restore();}
      const visible=Math.min(infection.copies-1,24);
      for(let i=0;i<visible;i++){const a=i*2.3999632297+infection.elapsed*.42,d=7+Math.sqrt(i)*Math.max(2,infection.innerRadius*.09);cell(ctx,infection.hostX+Math.cos(a)*d,infection.hostY+Math.sin(a)*d,Math.max(1.8,player.radius*.32),'#bd8ce8',false);}
      const mini={...player,x:infection.hostX+player.x,y:infection.hostY+player.y};drawOrganism(ctx,mini,true);drawParts(ctx,mini);ctx.restore();
      ctx.save();ctx.strokeStyle='#d79aff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(infection.hostX,infection.hostY,infection.innerRadius,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='rgba(215,154,255,.75)';ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(infection.hostX,infection.hostY,host.radius+7,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#f0dcff';ctx.font='10px sans-serif';ctx.fillText('INSIDE HOST · COPIES '+infection.copies,infection.hostX-host.radius,infection.hostY-host.radius-14);ctx.restore();
    }
    for(const daughter of (world.daughters||[])){drawOrganism(ctx,daughter,true);drawParts(ctx,daughter);}
    if(!world.infection){
      if(player.multicellular)player.cells.forEach((c,i)=>{if(i>0){const attached={...player,x:player.x+c.x*player.radius*2.5,y:player.y+c.y*player.radius*2.5,cellIndex:i,placements:(player.placements||[]).filter(p=>Number(p.cellIndex||0)===i)};cell(ctx,attached.x,attached.y,player.radius*.72,player.color);drawParts(ctx,attached);}});
      drawOrganism(ctx,player,true);drawParts(ctx,{...player,cellIndex:0});
    }
    ctx.restore();ctx.fillStyle='rgba(190,225,218,.55)';ctx.font='11px sans-serif';ctx.fillText('MICROSCOPIC ENVIRONMENT',18,24);
  }
  window.MITOSIS_RENDER={draw};
})();