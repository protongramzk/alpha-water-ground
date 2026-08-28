// --- 1. VISUAL RENDERER ---
export class VistryVisual {
    constructor(canvas, options = {}) {
        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new TypeError("VistryVisual requires an HTMLCanvasElement");
        }
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.options = { clearColor: "#000", ...options };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    render(state) {
        this.clear();
        this.renderBackground(state);
        this.renderCharacters(state);
        this.renderDialogue(state);
        this.renderChoices(state);
    }

    renderBackground(state) {
        const bg = state.background;
        if (bg.mode === "image" && bg.source instanceof HTMLImageElement) {
            this.ctx.drawImage(bg.source, 0, 0, this.canvas.width, this.canvas.height);
        } else if (bg.mode === "canvas" && typeof bg.renderer === "function") {
            bg.renderer(this.ctx, this.canvas, state);
        }
    }

    renderCharacters(state) {
        this.renderCharacter(state.characters.left, "left");
        this.renderCharacter(state.characters.right, "right");
    }

    renderCharacter(character, side) {
        if (!character || !(character.image instanceof HTMLImageElement || character.image instanceof HTMLCanvasElement)) return;
        const width = character.width ?? 400;
        const height = character.height ?? 600;
        const x = character.x ?? (side === "left" ? 40 : this.canvas.width - width - 40);
        const y = character.y ?? (this.canvas.height - height);
        this.ctx.drawImage(character.image, x, y, width, height);
    }

    renderDialogue(state) {
        const dialogue = state.dialogue;
        if (!dialogue.text) return;

        const boxHeight = 180;
        this.ctx.fillStyle = "rgba(0,0,0,0.75)";
        this.ctx.fillRect(0, this.canvas.height - boxHeight, this.canvas.width, boxHeight);

        this.ctx.font = `${state.font.weight} ${state.font.size}px ${state.font.family}`;
        this.ctx.fillStyle = "#fff";

        if (dialogue.speaker) {
            this.ctx.fillText(dialogue.speaker, 40, this.canvas.height - 130);
        }

        this.wrapText(dialogue.text, 40, this.canvas.height - 90, this.canvas.width - 80, state.font.size * 1.4);
    }

    renderChoices(state) {
        if (!state.choices?.length) return;
        let y = 100;
        this.ctx.font = `${state.font.size}px ${state.font.family}`;

        for (let i = 0; i < state.choices.length; i++) {
            const choice = state.choices[i];
            this.ctx.fillStyle = "rgba(0,0,0,0.8)";
            this.ctx.fillRect(100, y, this.canvas.width - 200, 60);
            this.ctx.fillStyle = "#fff";
            this.ctx.fillText(`${i + 1}. ${choice.text}`, 120, y + 40);
            y += 75;
        }
    }

    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(" ");
        let line = "";
        for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (this.ctx.measureText(test).width > maxWidth && line) {
                this.ctx.fillText(line, x, y);
                line = word;
                y += lineHeight;
            } else {
                line = test;
            }
        }
        if (line) this.ctx.fillText(line, x, y);
    }
}

// --- 2. CONDITION EVALUATOR ---
export class VistryCondition {
    static evaluate(condition, state, ffi = null) {
        if (!condition) return true;
        if (condition.all) return condition.all.every(c => this.evaluate(c, state, ffi));
        if (condition.any) return condition.any.some(c => this.evaluate(c, state, ffi));
        if (condition.not) return !this.evaluate(condition.not, state, ffi);

        const { variable, operator, value } = condition;
        
        if (ffi && typeof value === 'number' && typeof variable === 'number') {
            const opMap = { "==": 0, "!=": 1, ">": 2, ">=": 3, "<": 4, "<=": 5 };
            if (opMap[operator] !== undefined) {
                return ffi.evaluateCondition(variable, opMap[operator], value) === 1;
            }
        }

        const actual = state.getVariable(variable);
        return this.compare(actual, operator, value);
    }

    static compare(actual, operator, expected) {
        switch (operator) {
            case "==": return actual == expected;
            case "===": return actual === expected;
            case "!=": return actual != expected;
            case "!==": return actual !== expected;
            case ">": return actual > expected;
            case ">=": return actual >= expected;
            case "<": return actual < expected;
            case "<=": return actual <= expected;
            case "contains": return actual?.includes?.(expected) ?? false;
            case "truthy": return Boolean(actual);
            case "falsy": return !actual;
            default: throw new Error(`Unknown condition operator: ${operator}`);
        }
    }
}

// --- 3. STORY GRAPH ---
export class VistryStory {
    constructor(nodes = {}) { this.nodes = nodes; }
    add(id, node) {
        if (this.nodes[id]) throw new Error(`Story node "${id}" already exists`);
        this.nodes[id] = { id, ...node };
        return this;
    }
    get(id) {
        const node = this.nodes[id];
        if (!node) throw new Error(`Story node "${id}" not found`);
        return node;
    }
    resolveNext(node, state, ffi = null) {
        if (!node.next) return null;
        if (typeof node.next === "string") return node.next;
        if (Array.isArray(node.next)) {
            for (const branch of node.next) {
                if (!branch.condition || VistryCondition.evaluate(branch.condition, state, ffi)) {
                    return branch.target;
                }
            }
        }
        return null;
    }
}

// --- 4. STATE MANAGEMENT ---
export class VistryState {
    constructor(options = {}) {
        this.background = { mode: "image", source: null, renderer: null, ...options.background };
        this.characters = { left: null, right: null, ...options.characters };
        this.dialogue = { speaker: null, text: "", ...options.dialogue };
        this.font = { family: "sans-serif", size: 28, weight: "normal", ...options.font };
        this.variables = { ...options.variables };
        this.currentNode = null;
        this.choices = [];
    }

    setBackground(background) { this.background = { ...this.background, ...background }; }
    setCharacter(side, character) { this.characters[side] = character; }
    removeCharacter(side) { this.characters[side] = null; }
    setDialogue(speaker, text) { this.dialogue.speaker = speaker; this.dialogue.text = text; }
    setFont(font) { this.font = { ...this.font, ...font }; }
    setVariable(name, value) { this.variables[name] = value; }
    getVariable(name, fallback = undefined) { return this.variables[name] ?? fallback; }
    hasVariable(name) { return Object.prototype.hasOwnProperty.call(this.variables, name); }
    snapshot() { return structuredClone(this); }
}

// --- 5. WASM FFI BRIDGE ---
export class VistryFFI {
    constructor() {
        this.exports = null;
    }

    async init(wasmPath = new URL("./vistry.wasm", import.meta.url).href) {
        let bytes;
        if (typeof window !== "undefined" || typeof self !== "undefined") {
            const res = await fetch(wasmPath);
            bytes = await res.arrayBuffer();
        } else {
            const fs = await import("fs");
            let localPath = wasmPath;
            if (localPath.startsWith("file://")) {
                const { fileURLToPath } = await import("url");
                localPath = fileURLToPath(localPath);
            }
            bytes = fs.readFileSync(localPath);
        }
        const result = await WebAssembly.instantiate(bytes, {});
        this.exports = result.instance.exports;
        this.exports.vistry_init();
    }

    setVariable(id, val) { this.exports?.vistry_set_variable(id, val); }
    getVariable(id, fallback) { return this.exports?.vistry_get_variable(id, fallback) ?? fallback; }
    evaluateCondition(varId, op, val) { return this.exports?.vistry_evaluate_condition(varId, op, val) ?? 0; }
}

// --- 6. MAIN ENGINE ---
export class VistryEngine {
    constructor({ story, state = new VistryState(), visual }) {
        if (!(story instanceof VistryStory)) throw new TypeError("story must be a VistryStory");
        this.story = story;
        this.state = state;
        this.visual = visual;
        this.running = false;
        this.currentNode = null;
        this.listeners = new Map();
        this.ffi = new VistryFFI();
        this.isWasmReady = false;
    }

    async initWasm(wasmPath) {
        await this.ffi.init(wasmPath);
        this.isWasmReady = true;
    }

    start(nodeId) {
        this.running = true;
        this.goto(nodeId);
        return this;
    }

    goto(nodeId) {
        const node = this.story.get(nodeId);
        this.currentNode = node;
        this.state.currentNode = node.id;
        this.emit("nodeEnter", node);
        this.processNode(node);
        return node;
    }

    processNode(node) {
        switch (node.type) {
            case "dialogue": this.processDialogue(node); break;
            case "choice": this.processChoice(node); break;
            case "set": this.processSet(node); break;
            case "condition": this.processCondition(node); break;
            case "jump": this.goto(node.target); break;
            case "end": this.stop(); break;
            default: throw new Error(`Unknown node type: ${node.type}`);
        }
        this.render();
    }

    processDialogue(node) {
        if (node.background) this.state.setBackground(node.background);
        if (node.characters) {
            for (const [side, char] of Object.entries(node.characters)) {
                this.state.setCharacter(side, char);
            }
        }
        if (node.font) this.state.setFont(node.font);
        this.state.setDialogue(node.speaker ?? null, node.text ?? "");
        this.state.choices = [];
    }

    processChoice(node) {
        this.state.setDialogue(node.speaker ?? null, node.text ?? "");
        this.state.choices = (node.choices ?? []).filter(choice => {
            if (!choice.condition) return true;
            return VistryCondition.evaluate(choice.condition, this.state, this.isWasmReady ? this.ffi : null);
        });
    }

    processSet(node) {
        if (node.values) {
            for (const [name, value] of Object.entries(node.values)) {
                this.setVariable(name, value);
            }
        }
        if (node.next) this.goto(node.next);
    }

    processCondition(node) {
        const result = VistryCondition.evaluate(node.condition, this.state, this.isWasmReady ? this.ffi : null);
        this.goto(result ? node.true : node.false);
    }

    next() {
        if (!this.currentNode || this.currentNode.type === "choice") return;
        const next = this.story.resolveNext(this.currentNode, this.state, this.isWasmReady ? this.ffi : null);
        if (!next) { this.stop(); return; }
        this.emit("nodeExit", this.currentNode);
        this.goto(next);
    }

    choose(index) {
        if (!this.currentNode || this.currentNode.type !== "choice") return;
        const choice = this.state.choices[index];
        if (!choice) throw new RangeError(`Invalid choice index: ${index}`);
        this.emit("choiceSelected", choice, index);
        if (choice.set) {
            for (const [name, value] of Object.entries(choice.set)) {
                this.setVariable(name, value);
            }
        }
        this.goto(choice.target);
    }

    setVariable(name, value) {
        this.state.setVariable(name, value);
        if (this.isWasmReady && typeof name === 'number' && typeof value === 'number') {
            this.ffi.setVariable(name, value);
        }
        this.emit("variableChanged", name, value);
    }

    getVariable(name, fallback) { return this.state.getVariable(name, fallback); }
    render() { if (this.visual) this.visual.render(this.state); this.emit("render", this.state); }
    stop() { this.running = false; this.emit("end", this.currentNode); }

    on(event, callback) {
        if (!this.listeners.has(event)) this.listeners.set(event, new Set());
        this.listeners.get(event).add(callback);
        return () => this.off(event, callback);
    }
    off(event, callback) { this.listeners.get(event)?.delete(callback); }
    emit(event, ...args) {
        const listeners = this.listeners.get(event);
        if (listeners) for (const cb of listeners) cb(...args);
    }
}
