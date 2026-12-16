/* MITOSIS — canvas rendering */
(() => {
  function cell(ctx,x,y,r,color,glow=true){
    ctx.save();ctx.translate(x,y);if(glow){ctx.shadowColor=color;ctx.shadowBlur=18;}
    const g=ctx.createRadialGradient(-r*.35,-r*.4,r*.08,0,0,r*1.2);g.addColorStop(0,'#fff');g.addColorStop(.18,color);g.addColorStop(1,color+'55');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=color;ctx.globalAlpha=.65;ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#142b31';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(r*.15,r*.05,r*.28,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  function drawParts(ctx,p){
    const placements=p.placements||[],parts=p.parts||{};
    const styles={pseudopodia:['#66d9bd',5],filopodia:['#9de8db',2],invadopodia:['#d79aff',4],spikes:['#e6c56e',5],flagellum:['#9de8db',3],cilia:['#a8e8b5',2],armor:['#d2e5e0',4]};
    if(placements.length){
      ctx.save();ctx.translate(p.x,p.y);
      for(const item of placements){
        const style=styles[item.id];if(!style)continue;
        const [color,width]=style,tx=(Number(item.x)||0)*p.radius*2.5,ty=(Number(item.y)||0)*p.radius*2.5;
        const angle=Math.atan2(ty,tx),length=Math.hypot(tx,ty)||p.radius;
        ctx.save();ctx.rotate(angle);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
        if(item.id==='spikes'||item.id==='invadopodia'){ctx.beginPath();ctx.moveTo(p.radius*.7,0);ctx.lineTo(Math.max(p.radius,length),0);ctx.stroke();}
        else if(item.id==='cilia'){ctx.beginPath();ctx.moveTo(p.radius*.7,0);ctx.quadraticCurveTo(length*.65,-5,length,2);ctx.stroke();}
        else{ctx.beginPath();ctx.moveTo(p.radius*.7,0);ctx.quadraticCurveTo(length*.7,-8,length,0);ctx.stroke();}
        ctx.restore();
      }
      ctx.restore();return;
    }
    let index=0,total=Object.values(parts).reduce((a,b)=>a+Number(b||0),0);
    ctx.save();ctx.translate(p.x,p.y);
    for(const [id,[color,width]] of Object.entries(styles))for(let i=0;i<Number(parts[id]||0);i++){
      const angle=index*Math.PI*2/Math.max(1,total),len=p.radius+(id==='flagellum'?p.radius*2.8:id==='filopodia'?p.radius*1.8:p.radius*1.15);
      ctx.save();ctx.rotate(angle);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
      ctx.beginPath();ctx.moveTo(p.radius*.78,0);ctx.lineTo(len,0);ctx.stroke();ctx.restore();index++;
    }
    ctx.restore();
  }
  function draw(ctx,canvas,world,player){
    const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle='#071a20';ctx.fillRect(0,0,w,h);
    const cx=player.x,cy=player.y;ctx.save();ctx.translate(w/2-cx,h/2-cy);
    const grid=100;ctx.strokeStyle='rgba(116,180,174,.055)';ctx.lineWidth=1;
    for(let x=Math.floor((cx-w/2)/grid)*grid;x<cx+w/2+grid;x+=grid){ctx.beginPath();ctx.moveTo(x,cy-h/2-100);ctx.lineTo(x,cy+h/2+100);ctx.stroke();}
    for(let y=Math.floor((cy-h/2)/grid)*grid;y<cy+h/2+grid;y+=grid){ctx.beginPath();ctx.moveTo(cx-w/2-100,y);ctx.lineTo(cx+w/2+100,y);ctx.stroke();}
    for(const n of world.nutrients){ctx.save();ctx.shadowColor='#a8e8b5';ctx.shadowBlur=12;ctx.fillStyle='#a8e8b5';ctx.globalAlpha=.75+.25*Math.sin(world.time*2+n.phase);ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill();ctx.restore();}
    for(const npc of world.npcs)cell(ctx,npc.x,npc.y,npc.radius,npc.hosted?'#8a718f':npc.color,false);
    for(const daughter of (world.daughters||[]))cell(ctx,daughter.x,daughter.y,daughter.radius,daughter.color,true);
    if(player.multicellular)player.cells.forEach((c,i)=>{if(i>0)cell(ctx,player.x+c.x,player.y+c.y,player.radius*.72,player.color);});
    drawParts(ctx,player);cell(ctx,player.x,player.y,player.radius,player.color);ctx.restore();
    ctx.fillStyle='rgba(190,225,218,.55)';ctx.font='11px sans-serif';ctx.fillText('MICROSCOPIC ENVIRONMENT',18,24);
  }
  window.MITOSIS_RENDER={draw};
})();