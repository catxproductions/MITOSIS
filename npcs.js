/* MITOSIS — ambient microorganisms */
(() => {
  function createPopulation(count, randomPoint) {
    return Array.from({length:count},(_,i)=> {
      const p=randomPoint();
      return {x:p.x,y:p.y,radius:8+Math.random()*9,speed:12+Math.random()*22,angle:Math.random()*Math.PI*2,turnTimer:Math.random()*3,color:['#8db5a6','#b5a4cf','#d1ad78','#7eabb9'][i%4],hosted:false};
    });
  }
  function update(npcs,dt,player) {
    for(const npc of npcs) {
      npc.turnTimer-=dt;
      if(npc.turnTimer<=0) { npc.angle+=(Math.random()-.5)*2.2; npc.turnTimer=1+Math.random()*3; }
      const dx=player.x-npc.x,dy=player.y-npc.y,dist=Math.hypot(dx,dy);
      if(dist<125 && dist>0 && Math.random()<0.012) npc.angle=Math.atan2(-dy,-dx);
      npc.x+=Math.cos(npc.angle)*npc.speed*dt; npc.y+=Math.sin(npc.angle)*npc.speed*dt;
      if(Math.abs(npc.x)>950||Math.abs(npc.y)>950) npc.angle=Math.atan2(-npc.y,-npc.x);
    }
  }
  window.MITOSIS_NPCS={createPopulation,update};
})();
