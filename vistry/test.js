import readline from "readline";
import { VistryEngine, VistryStory, VistryState } from "./index.js";

// Setup readline interface buat baca input angka 1, 2, 3 dari Terminal
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function runInteractiveTest() {
    console.log("🎮 === VISTRY ENGINE INTERACTIVE CLI TEST === 🎮\n");

    const story = new VistryStory();

    // 1. NODE START
    story.add("start", {
        type: "dialogue",
        speaker: "Ezaijo",
        text: "Hidayat! Kita terdeteksi masuk ke dalam zona simulasi Vistry. WASM Core perlu dikonfigurasi.",
        next: "pilihan_awal"
    });

    // 2. PILIHAN UTAMA (3 Pilihan Input 1, 2, 3)
    story.add("pilihan_awal", {
        type: "choice",
        speaker: "Ezaijo",
        text: "Modul mana yang ingin kamu aktivasikan dulu?",
        choices: [
            { text: "Aktifkan WASM Precision Core (Set Variable 100 = 1)", target: "set_wasm_on", set: { 100: 1 } },
            { text: "Jalankan JS Fallback Only (Set Variable 100 = 0)", target: "set_wasm_off", set: { 100: 0 } },
            { text: "Abort & Keluar dari simulasi", target: "exit_node" }
        ]
    });

    // 3. SET NODE -> BRANCHING
    story.add("set_wasm_on", {
        type: "set",
        values: { 100: 1 },
        next: "check_condition"
    });

    story.add("set_wasm_off", {
        type: "set",
        values: { 100: 0 },
        next: "check_condition"
    });

    // 4. CONDITION EVALUATION (Memory C / WASM Test)
    story.add("check_condition", {
        type: "condition",
        condition: { variable: 100, operator: "==", value: 1 },
        true: "wasm_branch",
        false: "js_branch"
    });

    story.add("wasm_branch", {
        type: "dialogue",
        speaker: "System [WASM]",
        text: "⚡ Core C Engine Aktif! Perhitungan kondisi diproses di Wasm Linear Memory.",
        next: "pilihan_lanjutan"
    });

    story.add("js_branch", {
        type: "dialogue",
        speaker: "System [JS]",
        text: "🐢 Running on pure JavaScript Fallback mode.",
        next: "pilihan_lanjutan"
    });

    // 5. PILIHAN SECONDARY (3 Pilihan)
    story.add("pilihan_lanjutan", {
        type: "choice",
        speaker: "Ezaijo",
        text: "Tes respon throughput engine sekarang?",
        choices: [
            { text: "Uji Stress Test (Looping State)", target: "end_success" },
            { text: "Cetak Status Variable Memori", target: "show_status" },
            { text: "Selesai & Keluar", target: "exit_node" }
        ]
    });

    story.add("show_status", {
        type: "dialogue",
        speaker: "System",
        text: "Status Variable ID 100 berhasil tersimpan aman di memory.",
        next: "exit_node"
    });

    story.add("end_success", {
        type: "dialogue",
        speaker: "System",
        text: "🚀 Test berhasil! Engine siap dipasang ke UI Canvas Browser.",
        next: "exit_node"
    });

    story.add("exit_node", {
        type: "end"
    });

    // Inisialisasi Engine tanpa Renderer Canvas
    const engine = new VistryEngine({
        story,
        state: new VistryState()
    });

    await engine.initWasm();

    // Print Dialogue & Render Pilihan ke Console
    engine.on("render", (state) => {
        if (state.dialogue.text) {
            const speaker = state.dialogue.speaker ? `[${state.dialogue.speaker}]` : "[System]";
            console.log(`\n💬 ${speaker}: "${state.dialogue.text}"`);
        }

        if (state.choices.length > 0) {
            console.log("\n📋 Pilihan Kamu:");
            state.choices.forEach((choice, idx) => {
                console.log(`   [${idx + 1}] ${choice.text}`);
            });
            promptInput(engine);
        }
    });

    engine.on("end", () => {
        console.log("\n✨ Simulasi Selesai. Bye Hidayat!");
        rl.close();
    });

    // Function buat nampung input 1, 2, 3 dari Terminal
    function promptInput(eng) {
        rl.question("\n👉 Masukkan angka pilihan (1-3): ", (input) => {
            const choiceIdx = parseInt(input.trim()) - 1;
            
            if (isNaN(choiceIdx) || choiceIdx < 0 || choiceIdx >= eng.state.choices.length) {
                console.log("❌ Pilihan gak valid! Coba masukkan angka sesuai menu.");
                promptInput(eng);
            } else {
                eng.choose(choiceIdx);
            }
        });
    }

    // Auto Advance kalau node bertipe Dialogue biasa

    function autoNext() {
        if (engine.currentNode && engine.currentNode.type === "dialogue") {
            setTimeout(() => {
                engine.next();
                autoNext();
            }, 800);
        }
    }

    // Jalankan engine awal
    engine.start("start");

    // Tangani auto-advance HANYA ketika node berpindah (Event Driven)
    engine.on("nodeEnter", (node) => {
        if (node.type === "dialogue") {
            // Beri jeda 800ms lalu otomatis lanjut ke node berikutnya
            setTimeout(() => {
                if (engine.running && engine.currentNode?.type === "dialogue") {
                    engine.next();
                }
            }, 800);
        }
    });
    autoNext();
}

runInteractiveTest().catch(console.error);
