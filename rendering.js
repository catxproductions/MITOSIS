/* MITOSIS — canvas rendering */
(() => {
  function cell(ctx,x,y,r,color,glow=true) {
    ctx.save(); ctx.translate(x,y);
    if(glow){ctx.shadowColor=color;ctx.shadowBlur=18;}
    const gradient=ctx.createRadialGradient(-r*.35,-r*.4,r*.08,0,0,r*1.2);
    gradient.addColorStop(0,'#ffffff'); gradient.addColorStop(.18,color); gradient.addColorStop(1,color+'55');
    ctx.fillStyle=gradient; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0; ctx.strokeStyle=color; ctx.globalAlpha=.65; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='#142b31';ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(r*.15,r*.05,r*.28,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function draw(ctx,canvas,world,player) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    ctx.clearRect(0,0,w,h); ctx.fillStyle='#071a20';ctx.fillRect(0,0,w,h);
    const camX=player.x,camY=player.y;
    ctx.save();ctx.translate(w/2-camX,h/2-camY);
    const grid=100;ctx.strokeStyle='rgba(116,180,174,.055)';ctx.lineWidth=1;
    for(let x=Math.floor((camX-w/2)/grid)*grid;x<camX+w/2+grid;x+=grid){ctx.beginPath();ctx.moveTo(x,camY-h/2-100);ctx.lineTo(x,camY+h/2+100);ctx.stroke();}
    for(let y=Math.floor((camY-h/2)/grid)*grid;y<camY+h/2+grid;y+=grid){ctx.beginPath();ctx.moveTo(camX-w/2-100,y);ctx.lineTo(camX+w/2+100,y);ctx.stroke();}
    for(const n of world.nutrients){ctx.save();ctx.shadowColor='#a8e8b5';ctx.shadowBlur=12;ctx.fillStyle='#a8e8b5';ctx.globalAlpha=.75+.25*Math.sin(world.time*2+n.phase);ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,Math.PI*2);ctx.fill();ctx.restore();}
    for(const npc of world.npcs)cell(ctx,npc.x,npc.y,npc.radius,npc.hosted?'#8a718f':npc.color,false);
    if(player.multicellular) player.cells.forEach((c,i)=>{if(i>0)cell(ctx,player.x+c.x,player.y+c.y,player.radius*.72,player.color);});
    cell(ctx,player.x,player.y,player.radius,player.color);
    ctx.restore();
    ctx.fillStyle='rgba(190,225,218,.55)';ctx.font='11px sans-serif';ctx.fillText('MICROSCOPIC ENVIRONMENT',18,24);
  }
  window.MITOSIS_RENDER={draw};
})();
