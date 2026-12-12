// Mock mínimo de @minecraft/server 1.12.0 para smoke tests
export const events = { beforeBreak: [], itemUse: [], itemUseOn: [], playerSpawn: [], scriptEvent: [] };
export const cmdLog = [];
export const intervals = [];

class Dyn {
  constructor(){ this._p = new Map(); }
  getDynamicProperty(k){ return this._p.get(k); }
  setDynamicProperty(k,v){ if(v===undefined) this._p.delete(k); else this._p.set(k,v); }
}

class Container {
  constructor(){ this.items = new Map(); }
  getItem(slot){ return this.items.get(slot); }
  setItem(slot,item){ if(!item) this.items.delete(slot); else this.items.set(slot,item); }
  get size(){ return 36; }
}

class Equippable {
  constructor(player){ this.player = player; }
  getEquipment(slot){ return this.player._hand; }
  getEquipmentSlot(slot){ return { getItem: () => this.player._hand, setItem: (it) => { this.player._hand = it; } }; }
  setEquipment(slot,it){ this.player._hand = it; }
}

class DurabilityComponent {
  constructor(item, max=100){ this.item = item; this.damage = 0; this.maxDurability = max; }
}
class EnchantableComponent {
  constructor(){}
  getEnchantment(){ return undefined; }
}

export class ItemStack extends Dyn {
  constructor(typeId, amount=1){ super(); this.typeId = typeId; this.amount = amount; this.components = new Map(); this.nameTag = undefined; }
  getComponent(id){
    if(id === "minecraft:durability"){
      if(!this.components.has(id)) this.components.set(id, new DurabilityComponent(this, 1561));
      return this.components.get(id);
    }
    if(id === "minecraft:enchantable") return new EnchantableComponent();
    return undefined;
  }
}

export class Player extends Dyn {
  constructor(name, x=0,y=64,z=0){
    super();
    this.name = name; this.x=x; this.y=y; this.z=z;
    this.messages = []; this.sounds = []; this.cmds = [];
    this.dimension = DIM;
    this._hand = new ItemStack("minecraft:air");
    this.selectedSlotIndex = 0;
    this.isSneaking = false;
    this.actionBars = []; this.titles = [];
    this.onScreenDisplay = { setActionBar: (t) => { this.actionBars.push(t); }, setTitle: (t,o) => { this.titles.push([t,o]); } };
    this._container = new Container();
    this._equippable = new Equippable(this);
  }
  sendMessage(m){ this.messages.push(m); }
  playSound(id,opts){ this.sounds.push([id,opts]); }
  getGameMode(){ return "survival"; }
  getRotation(){ return { x: 0, y: this._yaw || 0 }; }
  getHeadLocation(){ return { x: this.x, y: this.y + 1.6, z: this.z }; }
  getViewDirection(){ return { x: 0, y: 0, z: -1 }; }
  getComponent(id){ if(id === "minecraft:equippable") return this._equippable; if(id==="minecraft:inventory") return { container: this._container }; return undefined; }
  runCommand(c){
    this.cmds.push(c); cmdLog.push([this.name,c]);
    if(c === "function sp_kit"){
      this._container.setItem(0, new ItemStack("sp:vein_pickaxe"));
      this._container.setItem(1, new ItemStack("sp:miner_torch", 8));
    }
    if(c.startsWith("locate structure")){
      return { successCount: 1, statusMessage: "The nearest village is at (120, 64, -340)" };
    }
    if(c.startsWith("give ")) {
      const parts = c.split(" ");
      this._container.setItem(this._container.size-1, new ItemStack(parts[2], Number(parts[3]||1)));
    }
    return { successCount: 1 };
  }
  getBlockFromViewDirection(){ return { block: { location: { x: this.x, y: this.y-2, z: this.z } } }; }
}

class Block {
  constructor(typeId,x,y,z){ this.typeId = typeId; this.x=x; this.y=y; this.z=z;
    this.location = { x, y, z };
    this.isAir = typeId === "minecraft:air";
    this.dimension = DIM; }
  setType(t){ this.typeId = t; this.isAir = (t === "minecraft:air"); if(this.dimension) this.dimension.blocks.set(this.dimension.key(this.x,this.y,this.z), this); }
}

class Dimension {
  constructor(id="minecraft:overworld"){ this.id = id; this.blocks = new Map(); this.particles = []; this.cmds = []; }
  key(x,y,z){ return `${x},${y},${z}`; }
  setBlock(x,y,z,t){ this.blocks.set(this.key(x,y,z), new Block(t,x,y,z)); }
  getBlock(loc){ if(!loc) return undefined; return this.blocks.get(this.key(loc.x,loc.y,loc.z)) || new Block("minecraft:air",loc.x,loc.y,loc.z); }
  spawnParticle(id,loc){ this.particles.push([id,loc]); }
  getPlayers(){ return [...players.values()]; }
  runCommand(c){ this.cmds.push(c); cmdLog.push(["dim",c]); return { successCount: 1 }; }
}

export const DIM = new Dimension();
export const players = new Map();

export const system = {
  currentTick: 0,
  runTimeout(fn, t){ setTimeout(() => { try { fn(); } catch(e){ console.error("timeout err", e); } }, 0); return 0; },
  runInterval(fn, t){ intervals.push({fn,t}); return intervals.length; },
  afterEvents: {
    scriptEventReceive: { subscribe(fn){ events.scriptEvent.push(fn); } }
  }
};

export const world = {
  _p: new Map(),
  getDynamicProperty(k){ return this._p.get(k); },
  setDynamicProperty(k,v){ if(v===undefined) this._p.delete(k); else this._p.set(k,v); },
  getAllPlayers(){ return [...players.values()]; },
  getPlayers(){ return [...players.values()]; },
  getDimension(){ return DIM; },
  getAbsoluteTime(){ return system.currentTick; },
  gameRules: { doWeatherCycle:true, doInsomnia:true, doFireTick:true, randomTickSpeed:3 },
  beforeEvents: {
    playerBreakBlock: { subscribe(fn){ events.beforeBreak.push(fn); } }
  },
  afterEvents: {
    itemUse: { subscribe(fn){ events.itemUse.push(fn); } },
    itemUseOn: { subscribe(fn){ events.itemUseOn.push(fn); } },
    playerSpawn: { subscribe(fn){ events.playerSpawn.push(fn); } },
    playerJoin: { subscribe(fn){ events.playerSpawn.push(fn); } }
  },
  sendMessage(m){ /* console */ }
};
