/* MITOSIS — core simulation and evolution rules */
(() => {
  const SPECIES = {
    cell: { name: 'Regular cell', description: 'A balanced organism with room to adapt.', speed: 175, size: 15, energy: 100, growthRate: 1, color: '#66d9bd', ability: 'adaptable' },
    bacteria: { name: 'Bacteria', description: 'A compact organism built for efficient growth.', speed: 205, size: 12, energy: 115, growthRate: 1.2, color: '#e6c56e', ability: 'efficient' },
    virus: { name: 'Virus', description: 'A non-cellular life form that relies on hosts to replicate.', speed: 190, size: 10, energy: 80, growthRate: 0.8, color: '#d79aff', ability: 'host' },
    amoeba: { name: 'Amoeba', description: 'A flexible organism that can engulf nearby nutrients.', speed: 145, size: 18, energy: 100, growthRate: 1.05, color: '#ff9e83', ability: 'engulf' }
  };
  class Organism {
    constructor(species) {
      this.species = SPECIES[species] ? species : 'cell';
      const base = SPECIES[this.species];
      this.name = base.name; this.description = base.description;
      this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
      this.radius = base.size; this.color = base.color; this.speed = base.speed;
      this.energy = base.energy; this.growth = 0; this.dna = 0;
      this.cells = [{x:0,y:0,angle:0}]; this.mitochondria = false; this.multicellular = false;
      this.alive = true; this.divisionProgress = 0; this.hostProgress = 0;
    }
    collect(amount) {
      this.energy = Math.min(150, this.energy + amount * 2.2);
      this.growth = Math.min(100, this.growth + amount * SPECIES[this.species].growthRate);
      this.divisionProgress += amount;
      if (this.species === 'virus') this.hostProgress += amount;
      if (this.divisionProgress >= 8) {
        const earned = Math.floor(this.divisionProgress / 8);
        this.dna += earned; this.divisionProgress %= 8;
      }
      if (this.growth >= 100) {
        this.growth = 0; this.dna += 2; this.radius = Math.min(25, this.radius + 1);
        this.energy = Math.max(0, this.energy - 12);
        if (!this.multicellular && this.cells.length === 1) this.cells[0].angle = Math.random() * Math.PI * 2;
      }
    }
    update(dt, input, world) {
      if (!this.alive) return;
      const length = Math.hypot(input.x, input.y) || 1;
      const boost = this.species === 'amoeba' && input.engulf ? 0.72 : 1;
      this.vx = (input.x / length) * this.speed * boost;
      this.vy = (input.y / length) * this.speed * boost;
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.energy = Math.max(0, this.energy - dt * (this.mitochondria ? 0.22 : 0.42));
      if (this.species === 'virus') this.energy = Math.max(0, this.energy - dt * 0.08);
      if (this.energy <= 0) this.alive = false;
      const limit = world.boundary;
      this.x = Math.max(-limit, Math.min(limit, this.x)); this.y = Math.max(-limit, Math.min(limit, this.y));
      if (this.multicellular) this.cells.forEach((cell, i) => {
        if (i === 0) return;
        const angle = cell.angle;
        cell.x += (Math.cos(angle) * (this.radius * 1.45) - cell.x) * Math.min(1, dt * 4);
        cell.y += (Math.sin(angle) * (this.radius * 1.45) - cell.y) * Math.min(1, dt * 4);
      });
    }
    unlockMitochondria() {
      if (this.mitochondria || this.dna < 4) return false;
      this.dna -= 4; this.mitochondria = true; this.speed *= 1.04; return true;
    }
    unlockMulticellular() {
      // Multicellularity is exclusive to the regular-cell origin.
      if (this.species !== 'cell' || this.multicellular || this.dna < 8) return false;
      this.dna -= 8; this.multicellular = true;
      for (let i = 0; i < 3; i++) this.cells.push({x:0,y:0,angle:(Math.PI * 2 * i) / 3});
      return true;
    }
    get cellCount() { return this.cells.length; }
  }
  window.MITOSIS = { Organism, SPECIES };
})();
