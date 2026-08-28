import { MandStrikeEngine } from "./index.js";
import { performance } from "perf_hooks";

// --- HELPER VISUAL HEALTH BAR ---
function drawHealthBar(current, max, length = 16) {
    const percentage = Math.max(0, current) / max;
    const filled = Math.round(length * percentage);
    const empty = length - filled;
    const bar = "█".repeat(filled) + "░".repeat(empty);
    const color = percentage > 0.5 ? "\x1b[32m" : percentage > 0.25 ? "\x1b[33m" : "\x1b[31m";
    return `${color}[${bar}]\x1b[0m ${current}/${max} HP`;
}

// --- BENCHMARK SUITE ---
async function runBenchmark(iterations = 10000) {
    console.log("==========================================");
    console.log(`⚡ RUNNING WASM BENCHMARK (${iterations.toLocaleString()} Battles)`);
    console.log("==========================================");

    const engine = new MandStrikeEngine();
    await engine.initWasm("./mandstrike.wasm");

    engine.registerAction({ id: "strike", name: "Strike", type: "attack", power: 25 });

    const start = performance.now();

    for (let i = 0; i < iterations; i++) {
        engine.start({
            actors: [{ id: 1, name: "Pikachu", hp: 200, maxHp: 200, attack: 30, defense: 10 }],
            enemies: [{ id: 2, name: "Charizard", hp: 250, maxHp: 250, attack: 28, defense: 12 }]
        });

        while (!engine.state.isBattleOver()) {
            engine.executeAction({ actorId: 1, actionId: "strike", targetId: 2 });
        }
    }

    const end = performance.now();
    const duration = (end - start).toFixed(2);
    const opsPerSec = Math.round((iterations / (end - start)) * 1000);

    console.log(`⏱️ Total Waktu  : ${duration} ms`);
    console.log(`🚀 Throughput   : ${opsPerSec.toLocaleString()} battles/sec`);
    console.log("==========================================\n");
}

// --- SERU & SENGIT SIMULATION ---
async function runFierceBattle() {
    console.log("🔥 POKÉMON HARDCORE BATTLE (CLI SIMULATION) 🔥\n");

    const engine = new MandStrikeEngine();
    try {
        await engine.initWasm("./mandstrike.wasm");
        console.log("🟢 WASM Native Core: Active\n");
    } catch {
        console.log("🟡 Fallback JS Engine Active\n");
    }

    // Skill Pool
    engine.registerAction({ id: "volt_tackle", name: "Volt Tackle", type: "attack", power: 38 });
    engine.registerAction({ id: "thunderbolt", name: "Thunderbolt", type: "attack", power: 22 });
    engine.registerAction({ id: "roost", name: "Roost", type: "heal", power: 35 });
    engine.registerAction({ id: "blast_burn", name: "Blast Burn", type: "attack", power: 50 });
    engine.registerAction({ id: "flare_blitz", name: "Flare Blitz", type: "attack", power: 28 });
    engine.registerAction({ id: "dragon_claw", name: "Dragon Claw", type: "attack", power: 20 });

    // Event Visualizer Log
    engine.on("turnStart", (turn) => {
        console.log(`\n──────────────────── TURN ${turn} ────────────────────`);
    });

    engine.on("action", ({ actor, action, target }) => {
        const tgtName = target ? target.name : "dirinya sendiri";
        console.log(`⚔️  ${actor.name} meluncurkan [${action.name}] ke ${tgtName}!`);
    });

    engine.on("damage", ({ target, damage }) => {
        console.log(`💥 ${target.name} terkena -${damage} Damage!`);
        console.log(`   Status: ${drawHealthBar(target.hp, target.maxHp)}`);
    });

    engine.on("heal", ({ target, amount }) => {
        console.log(`✨ ${target.name} memulihkan +${amount} HP!`);
        console.log(`   Status: ${drawHealthBar(target.hp, target.maxHp)}`);
    });

    // Inisialisasi High-Stats Roster
    engine.start({
        actors: [{
            id: 1,
            name: "Pikachu (Overclock)",
            hp: 180,
            maxHp: 180,
            attack: 32,
            defense: 12,
            speed: 35,
            maxActions: 1
        }],
        enemies: [{
            id: 2,
            name: "Charizard (Boss)",
            hp: 240,
            maxHp: 240,
            attack: 30,
            defense: 15,
            speed: 28,
            intent: { type: "attack", action: "flare_blitz", target: 1 }
        }]
    });

    const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

    // Dynamic Battle Loop
    while (!engine.state.isBattleOver()) {
        await sleep(600);

        const pikachu = engine.state.getActor(1);
        const charizard = engine.state.getEnemy(2);

        if (engine.state.phase === "player") {
            // Adaptive AI Pikachu
            let move = "thunderbolt";
            if (pikachu.hp < 60 && Math.random() > 0.3) {
                move = "roost";
            } else if (charizard.hp < 80) {
                move = "volt_tackle"; // All-out attack
            }

            engine.executeAction({
                actorId: 1,
                actionId: move,
                targetId: move === "roost" ? 1 : 2
            });

            // Dynamic Boss Intent Phase Transition (Rage Mechanics)
            if (charizard.hp > 0) {
                if (charizard.hp <= 80) {
                    console.log("⚠️  Charizard ENRAGED! Menyiapkan Blast Burn!");
                    charizard.intent = { type: "attack", action: "blast_burn", power: 50, target: 1 };
                } else if (Math.random() > 0.5) {
                    charizard.intent = { type: "attack", action: "dragon_claw", power: 22, target: 1 };
                } else {
                    charizard.intent = { type: "attack", action: "flare_blitz", power: 28, target: 1 };
                }
            }
        }
    }

    console.log("\n==========================================");
    if (engine.state.winner === "actors") {
        console.log("🏆 VICTORY! Pikachu menumbangkan Boss Charizard!");
    } else {
        console.log("💀 DEFEAT! Charizard menghanguskan Pikachu!");
    }
    console.log("==========================================");
}

async function main() {
    await runBenchmark(10000);
    await runFierceBattle();
}

main();
