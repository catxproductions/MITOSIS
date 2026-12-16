/* MITOSIS — autonomous ambient organisms with growth, evolution and reproduction */
(() => {
  const colors=['#8db5a6','#b5a4cf','#d1ad78','#7eabb9','#d18f83','#8ca9d4'];
  function createPopulation(count,randomPoint){
    return Array.from({length:count},(_,i)=>{
      const p=randomPoint(),species=['cell','bacteria','amoeba'][i%3],radius=8+Math.random()*7;
      return {x:p.x,y:p.y,radius,speed:12+Math.random()*22,angle:Math.random()*Math.PI*2,turnTimer:Math.random()*3,
        color:colors[i%colors.length],species,energy:65+Math.random()*35,growth:Math.random()*45,dna:0,
        divisionProgress:0,cells:[{x:0,y:0}],parts:{},multicellular:false,age:0,health:3,hosted:false};
    });
  }
  function update(npcs,dt,player,nutrients=[]){
    const populationAtFrameStart=npcs.length;
    for(let index=0;index<populationAtFrameStart;index++){
      const npc=npcs[index];
      npc.age+=dt;npc.turnTimer-=dt;
      if(npc.turnTimer<=0){npc.angle+=(Math.random()-.5)*2.2;npc.turnTimer=1+Math.random()*3;}
      const dx=player.x-npc.x,dy=player.y-npc.y,dist=Math.hypot(dx,dy);
      if(dist<125&&dist>0&&Math.random()<.012)npc.angle=Math.atan2(-dy,-dx);
      npc.x+=Math.cos(npc.angle)*npc.speed*dt;npc.y+=Math.sin(npc.angle)*npc.speed*dt;
      if(Math.abs(npc.x)>950||Math.abs(npc.y)>950)npc.angle=Math.atan2(-npc.y,-npc.x);
      npc.energy=Math.max(0,npc.energy-dt*.16);
      npc.growth=Math.min(100,npc.growth+dt*(npc.species==='bacteria'?2.1:1.45));
      for(let i=nutrients.length-1;i>=0;i--){
        const n=nutrients[i];
        if(Math.hypot(n.x-npc.x,n.y-npc.y)<npc.radius+n.r+4){
          npc.energy=Math.min(120,npc.energy+n.energy*1.5);npc.growth=Math.min(100,npc.growth+n.energy*.45);
          nutrients.splice(i,1);break;
        }
      }
      if(npc.growth>=100&&npc.energy>=28&&npc.age>12){
        npc.growth=0;npc.energy-=20;npc.dna++;
        if(npc.multicellular){
          const angle=Math.random()*Math.PI*2,d=npc.radius*2.2;
          npc.cells.push({x:Math.cos(angle)*d,y:Math.sin(angle)*d});
          npc.radius=Math.min(25,npc.radius+.35);
        }else if(npcs.length<36){
          const angle=Math.random()*Math.PI*2,offset=npc.radius*2.2;
          npcs.push({...npc,x:npc.x+Math.cos(angle)*offset,y:npc.y+Math.sin(angle)*offset,
            radius:npc.radius*.86,energy:Math.max(25,npc.energy*.72),growth:0,dna:0,
            divisionProgress:0,cells:[{x:0,y:0}],parts:{...npc.parts},multicellular:false,
            age:0,daughters:0,turnTimer:Math.random()*2});
        }
      }
      if(npc.dna>=2&&!npc.parts.flagellum&&Math.random()<dt*.025){npc.parts.flagellum=1;npc.speed*=1.12;}
      if(npc.dna>=4&&!npc.parts.cellWall&&Math.random()<dt*.02)npc.parts.cellWall=1;
    }
  }
  window.MITOSIS_NPCS={createPopulation,update};
})();