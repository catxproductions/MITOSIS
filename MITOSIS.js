/* MITOSIS — core simulation and evolution rules */
(() => {
  const SPECIES = {
    cell:{name:'Regular cell',description:'A balanced organism with room to adapt.',speed:175,size:30,energy:100,growthRate:1,color:'#66d9bd',ability:'adaptable'},
    bacteria:{name:'Bacteria',description:'A compact organism built for efficient growth.',speed:205,size:32,energy:115,growthRate:1.2,color:'#e6c56e',ability:'efficient'},
    virus:{name:'Virus',description:'A non-cellular life form that relies on hosts to replicate.',speed:190,size:5,energy:80,growthRate:.8,color:'#d79aff',ability:'host'},
    amoeba:{name:'Amoeba',description:'A flexible organism that can engulf nearby nutrients.',speed:145,size:36,energy:100,growthRate:1.05,color:'#ff9e83',ability:'engulf'}
  };
  class Organism {
    constructor(species) {
      this.species=SPECIES[species]?species:'cell';const base=SPECIES[this.species];
      this.name=base.name;this.description=base.description;this.x=0;this.y=0;this.vx=0;this.vy=0;
      this.sizeScale=1;this.radius=base.size;this.color=base.color;this.speed=base.speed;this.energy=base.energy;
      this.growth=0;this.dna=0;this.cells=[{x:0,y:0,angle:0}];this.parts={};this.clusterStage=false;this.microDNA=150;this.microOrgans={};
      this.mitochondria=false;this.multicellular=false;this.alive=true;this.divisionProgress=0;this.hostProgress=0;
    }
    applyParts(parts={}) {
      this.parts={...parts};
      const p=this.parts;
      const organs=this.microOrgans||{};
      this.speed=SPECIES[this.species].speed*(1+(organs.muscles||0)*.12+(organs.nerves||0)*.025+(p.flagellum||0)*.12+(p.cilia||0)*.045+(p.pseudopodia||0)*.025+(p.pili||0)*.02+(p.fimbriae||0)*.01+(p.contractileFiber||0)*.025+(p.flagellarMotor||0)*.07+(p.flagellarRotor||0)*.04+(p.flagellarHook||0)*.015+(p.eyespot||0)*.015+(p.magnetosome||0)*.02);
      this.energyEfficiency=Math.min(.5,(p.mitochondrion||0)*.055+(p.peroxisome||0)*.015+(p.endospore||0)*.04);
      this.contactResistance=Math.min(.7,(p.armor||0)*.08+(p.cellWall||0)*.06+(p.sLayer||0)*.05+(p.extracellularMatrix||0)*.025+(p.capsule||0)*.04+(p.sporeCoat||0)*.09+(organs.skeleton||0)*.08+(organs.skin||0)*.1+(organs.matrix||0)*.035);
      this.senseRange=1+(organs.senses||0)*.18+(organs.nerves||0)*.04+(p.filopodia||0)*.12+(p.eyespot||0)*.1+(p.membraneReceptor||0)*.08+(p.receptorProteins||0)*.08+(p.porin||0)*.02;
      this.storageBonus=(p.vacuole||0)*3+(p.plasmid||0)*.5;
      this.radius=SPECIES[this.species].size*this.sizeScale+(this.parts.armor||0)*.5+(this.species==='virus'?(this.parts.capsid||0)*.8:0);
    }
    collect(amount) {
      const organs=this.microOrgans||{};
      const nutrientBonus=1+(organs.channels||0)*.06+(organs.mouth||0)*.12+(organs.stomach||0)*.1+(organs.intestine||0)*.08+(this.parts.lysosome||0)*.08+(this.parts.vacuole||0)*.04+(this.parts.photosystem||0)*.12;
      this.energy=Math.min(150+(this.storageBonus||0),this.energy+amount*2.2*nutrientBonus);this.growth=Math.min(100,this.growth+amount*SPECIES[this.species].growthRate);
      this.divisionProgress+=amount;if(this.species==='virus')this.hostProgress+=amount;
      if(this.divisionProgress>=8){const earned=Math.floor(this.divisionProgress/8);if(this.clusterStage){this.microDNA=Math.max(0,Number(this.microDNA)||0)+earned;}else{this.dna+=earned;}this.divisionProgress%=8;}
      if(this.growth>100)this.growth=100;
    }
    update(dt,input,world) {
      if(!this.alive)return;
      const length=Math.hypot(input.x,input.y)||1;
      const boost=this.species==='amoeba' && input.engulf ? .72 : 1;
      this.vx=input.x/length*this.speed*boost;this.vy=input.y/length*this.speed*boost;
      this.x+=this.vx*dt;this.y+=this.vy*dt;
      const armorReduction=Math.max(this.contactResistance||0,Math.min(.45,(this.parts.armor||0)*.08));
      const organs=this.microOrgans||{};
      const organEfficiency=Math.min(.35,(organs.heart||0)*.035+(organs.lungs||0)*.025+(organs.gills||0)*.025+(organs.kidneys||0)*.02);
      this.energy=Math.max(0,this.energy-dt*(this.mitochondria ? .22 : .42)*(1-armorReduction)*(1-organEfficiency)*(1-(this.energyEfficiency||0)));
      if(this.species==='virus')this.energy=Math.max(0,this.energy-dt*.08);
      if((this.parts.photosystem||0)>0)this.energy=Math.min(150+(this.storageBonus||0),this.energy+dt*(this.parts.photosystem||0)*.12);
      if((this.parts.contractileVacuole||0)>0)this.energy=Math.min(150+(this.storageBonus||0),this.energy+dt*(this.parts.contractileVacuole||0)*.025);
      if(this.energy<=0)this.alive=false;
      const limit=world.boundary;this.x=Math.max(-limit,Math.min(limit,this.x));this.y=Math.max(-limit,Math.min(limit,this.y));
      
    }
    divide(){
      if(!this.alive||this.growth<100||this.energy<45)return null;
      this.growth=0;this.energy-=35;this.dna+=2;
      if(this.multicellular){
        return {type:'expansion',count:this.cells.length+1};
      }
      // Mitosis copies the parent's complete cell design and upgrades into the daughter.
      // Growth and stored energy are reset for the new cell, but its inherited biology is identical.
      return {
        type:'daughter',
        id:'daughter-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),
        species:this.species,
        x:this.x+this.radius*3,
        y:this.y,
        radius:this.radius,
        sizeScale:this.sizeScale,
        color:this.color,
        speed:this.speed,
        energy:Math.max(35,this.energy),
        growth:0,
        dna:this.dna,
        mitochondria:this.mitochondria,
        sizeScale:this.sizeScale,
        multicellular:false,
        alive:true,
        parts:{...this.parts},
        placements:(this.placements||[]).map(part=>({...part})),
        cells:[{x:0,y:0,angle:0}],
        age:0
      };
    }
    unlockMitochondria(){if(this.mitochondria||this.dna<4)return false;this.dna-=4;this.mitochondria=true;return true;}
    unlockMulticellular(){if(this.species!=='cell'||this.multicellular||this.dna<8)return false;this.dna-=8;this.multicellular=true;return true;}
    get cellCount(){return this.cells.length;}
  }
  window.MITOSIS={Organism,SPECIES};
})();