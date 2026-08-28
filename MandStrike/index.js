// --- Core FFI Class ---
export class MandStrikeFFI {
    constructor() {
        this.instance = null;
        this.exports = null;
        this.memory = null;
        this.battleId = 0;
    }
    async initWasm(wasmPath = new URL("./mandstrike.wasm", import.meta.url).href) {
        let bytes;

        // 1. Cek Environment: Browser / Web Worker vs Node.js
        if (typeof window !== "undefined" || typeof self !== "undefined") {
            const response = await fetch(wasmPath);
            if (!response.ok) {
                throw new Error(`Gagal memuat WASM: ${response.status} ${response.statusText}`);
            }
            bytes = await response.arrayBuffer();
        } else {
            // Node.js: Menggunakan dynamic import 'fs' agar tidak bikin error saat di-bundle/browser
            const fs = await import("fs");
            
            // Jika wasmPath berupa URL string dari import.meta.url, konversi ke path lokal
            let localPath = wasmPath;
            if (localPath.startsWith("file://")) {
                const { fileURLToPath } = await import("url");
                localPath = fileURLToPath(localPath);
            }
            
            bytes = fs.readFileSync(localPath);
        }

        const result = await WebAssembly.instantiate(bytes, {});
        this.ffi.instance = result.instance;
        this.ffi.exports = result.instance.exports;
        this.ffi.memory = result.instance.exports.memory;
        this.isWasmReady = true;
    }

    create(seed = Date.now()) {
        const id = this.exports.mandstrike_create();
        if (!id) throw new Error("Gagal membuat battle");
        this.exports.mandstrike_seed(id, BigInt(seed));
        this.battleId = id;
        return id;
    }

    addActor({ id, team, hp, attack, defense, speed, luck = 0 }) {
        return this.exports.mandstrike_add_actor(this.battleId, id, team, hp, attack, defense, speed, luck);
    }

    command(actorId, actionType, targetId) {
        return this.exports.mandstrike_command(this.battleId, actorId, actionType, targetId);
    }

    step() {
        return this.exports.mandstrike_step(this.battleId);
    }

    getState() {
        const ptr = this.exports.mandstrike_get_state(this.battleId);
        if (!ptr) return null;
        const dv = new DataView(this.memory.buffer);

        const actorCount = dv.getUint32(ptr + 20, true);
        const actors = [];
        const actorStart = ptr + 32;

        for (let i = 0; i < actorCount; i++) {
            const base = actorStart + i * 64;
            actors.push({
                id: dv.getUint32(base + 0, true),
                team: dv.getUint32(base + 4, true),
                hp: dv.getInt32(base + 8, true),
                maxHp: dv.getInt32(base + 12, true),
                attack: dv.getInt32(base + 16, true),
                defense: dv.getInt32(base + 20, true),
                speed: dv.getInt32(base + 24, true),
                luck: dv.getInt32(base + 28, true),
                flags: dv.getUint32(base + 32, true),
                alive: dv.getUint32(base + 60, true)
            });
        }

        return {
            active: dv.getUint32(ptr + 0, true),
            turn: dv.getUint32(ptr + 8, true),
            phase: dv.getUint32(ptr + 12, true),
            winner: dv.getUint32(ptr + 16, true),
            actors
        };
    }
}

// --- Data Models ---
export class MandAction {
    constructor(data = {}) {
        this.id = data.id;
        this.name = data.name ?? data.id;
        this.cost = data.cost ?? 1;
        this.type = data.type ?? "attack";
        this.power = data.power ?? 0;
        this.accuracy = data.accuracy ?? 1;
        this.effects = data.effects ?? [];
    }
}

export class MandIntent {
    constructor(data = {}) {
        this.type = data.type ?? "attack";
        this.target = data.target ?? null;
        this.power = data.power ?? 0;
        this.action = data.action ?? null;
        this.turns = data.turns ?? 1;
    }
}

export class MandBattleState {
    constructor(data = {}) {
        this.turn = 1;
        this.phase = "start";
        this.actors = [];
        this.enemies = [];
        this.log = [];
        this.winner = null;
        this.selectedActor = null;
        this.selectedAction = null;
        this.selectedTarget = null;
        this.data = data;
    }

    getActor(id) { return this.actors.find(a => a.id === id); }
    getEnemy(id) { return this.enemies.find(e => e.id === id); }
    getEntity(id) { return this.getActor(id) ?? this.getEnemy(id); }
    aliveActors() { return this.actors.filter(a => a.hp > 0); }
    aliveEnemies() { return this.enemies.filter(e => e.hp > 0); }
    isBattleOver() { return this.aliveActors().length === 0 || this.aliveEnemies().length === 0; }
    addLog(message) { this.log.push({ turn: this.turn, message }); }
}

// --- Main Engine ---
export class MandStrikeEngine {
    constructor(config = {}) {
        this.config = {
            baseDamageMultiplier: config.baseDamageMultiplier ?? 1,
            criticalMultiplier: config.criticalMultiplier ?? 1.5,
            guardMultiplier: config.guardMultiplier ?? 0.5,
            ...config
        };
        this.state = new MandBattleState();
        this.actions = new Map();
        this.listeners = new Map();
        this.ffi = new MandStrikeFFI();
        this.isWasmReady = false;
    }

    async initWasm(wasmPath = "./mandstrike.wasm") {
        const fs = await import('fs');
        const buffer = fs.readFileSync(wasmPath);
        const result = await WebAssembly.instantiate(buffer, {});
        this.ffi.instance = result.instance;
        this.ffi.exports = result.instance.exports;
        this.ffi.memory = result.instance.exports.memory;
        this.isWasmReady = true;
    }

    on(event, callback) {
        if (!this.listeners.has(event)) this.listeners.set(event, new Set());
        this.listeners.get(event).add(callback);
        return () => this.off(event, callback);
    }

    off(event, callback) {
        this.listeners.get(event)?.delete(callback);
    }

    emit(event, ...args) {
        const listeners = this.listeners.get(event);
        if (listeners) {
            for (const callback of listeners) callback(...args);
        }
    }

    registerAction(data) {
        const action = data instanceof MandAction ? data : new MandAction(data);
        this.actions.set(action.id, action);
        return this;
    }

    getAction(id) {
        const action = this.actions.get(id);
        if (!action) throw new Error(`Unknown action: ${id}`);
        return action;
    }

    start({ actors = [], enemies = [] } = {}) {
        this.state = new MandBattleState();

        if (this.isWasmReady) {
            this.ffi.create();
            actors.forEach(a => this.ffi.addActor({ ...a, team: 0 }));
            enemies.forEach(e => this.ffi.addActor({ ...e, team: 1 }));
        }

        this.state.actors = actors.map(a => this.normalizeEntity(a, 0));
        this.state.enemies = enemies.map(e => this.normalizeEntity(e, 1));
        this.state.phase = "player";
        this.state.turn = 1;

        this.emit("battleStart", this.state);
        this.emitTurn();
        return this.state;
    }

    normalizeEntity(entity, team = 0) {
        return {
            id: entity.id,
            name: entity.name ?? entity.id,
            hp: entity.hp ?? 100,
            maxHp: entity.maxHp ?? entity.hp ?? 100,
            attack: entity.attack ?? 10,
            defense: entity.defense ?? 5,
            speed: entity.speed ?? 10,
            actions: entity.actions ?? 2,
            maxActions: entity.maxActions ?? 2,
            guard: false,
            status: [...(entity.status ?? [])],
            skills: [...(entity.skills ?? [])],
            intent: entity.intent ?? null,
            team: entity.team ?? team,
            ...entity
        };
    }

    startTurn() {
        if (this.state.isBattleOver()) return this.finishBattle();
        this.state.phase = "player";
        this.state.selectedActor = null;
        this.state.selectedAction = null;
        this.state.selectedTarget = null;

        for (const actor of this.state.aliveActors()) {
            actor.actions = actor.maxActions;
            actor.guard = false;
        }
        this.emitTurn();
    }

    emitTurn() {
        this.emit("turnStart", this.state.turn, this.state);
    }

    executeAction({ actorId, actionId, targetId }) {
        if (this.state.phase !== "player") throw new Error("It is not player phase");

        const actor = this.state.getEntity(actorId);
        if (!actor || actor.hp <= 0) throw new Error("Dead actor cannot act");

        const action = this.getAction(actionId);
        if (actor.actions < action.cost) throw new Error("Not enough actions");

        const target = targetId ? this.state.getEntity(targetId) : null;
        actor.actions -= action.cost;

        this.state.selectedActor = actor.id;
        this.state.selectedAction = action.id;
        this.state.selectedTarget = target?.id ?? null;

        if (this.isWasmReady) {
            const actionTypeMap = { attack: 1, guard: 2, heal: 3 };
            const typeCode = actionTypeMap[action.type] || 1;
            this.ffi.command(actor.id, typeCode, target ? target.id : 0);
            this.ffi.step();
            this.syncWasmState();
        } else {
            this.resolveAction(actor, action, target);
        }

        this.emit("action", { actor, action, target });

        if (this.state.isBattleOver()) return this.finishBattle();
        if (this.allActionsSpent()) this.startEnemyPhase();

        return true;
    }

    syncWasmState() {
        const wasmState = this.ffi.getState();
        if (!wasmState) return;

        for (const wActor of wasmState.actors) {
            const entity = this.state.getEntity(wActor.id);
            if (entity) {
                entity.hp = wActor.hp;
            }
        }
    }

    allActionsSpent() {
        return this.state.aliveActors().every(actor => actor.actions <= 0);
    }

    resolveAction(actor, action, target) {
        if (action.type === "attack" && target) {
            let damage = Math.max(1, actor.attack + action.power - target.defense);
            if (target.guard) damage *= this.config.guardMultiplier;
            damage = Math.round(damage);
            target.hp = Math.max(0, target.hp - damage);
            this.state.addLog(`${actor.name} dealt ${damage} damage to ${target.name}.`);
            this.emit("damage", { attacker: actor, target, damage });
            if (target.hp <= 0) this.emit("defeat", target);
        } else if (action.type === "guard") {
            actor.guard = true;
            this.state.addLog(`${actor.name} guards.`);
        } else if (action.type === "heal") {
            target = target ?? actor;
            const amount = Math.max(1, actor.attack + action.power);
            const oldHp = target.hp;
            target.hp = Math.min(target.maxHp, target.hp + amount);
            const actual = target.hp - oldHp;
            this.state.addLog(`${actor.name} healed ${target.name} for ${actual}.`);
            this.emit("heal", { actor, target, amount: actual });
        }
    }

    startEnemyPhase() {
        this.state.phase = "enemy";
        this.emit("enemyPhase", this.state);

        for (const enemy of this.state.aliveEnemies()) {
            this.executeEnemyIntent(enemy);
            if (this.state.isBattleOver()) return this.finishBattle();
        }

        this.state.turn++;
        this.startTurn();
    }

    executeEnemyIntent(enemy) {
        const intent = enemy.intent;
        if (!intent) return;

        const target = intent.target ? this.state.getEntity(intent.target) : this.state.aliveActors()[0];

        if (intent.type === "attack") {
            const action = this.getAction(intent.action ?? "attack");
            this.resolveAction(enemy, { ...action, power: intent.power ?? action.power }, target);
        } else if (intent.type === "guard") {
            enemy.guard = true;
            this.state.addLog(`${enemy.name} guards.`);
        }
    }

    finishBattle() {
        this.state.phase = "end";
        this.state.winner = this.state.aliveActors().length > 0 ? "actors" : "enemies";
        this.emit("battleEnd", this.state.winner, this.state);
        return this.state.winner;
    }
}
