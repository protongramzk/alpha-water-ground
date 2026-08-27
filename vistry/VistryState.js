export class VistryState {
    constructor(options = {}) {
        this.background = {
            mode: "image",
            source: null,
            renderer: null,
            ...options.background
        };

        this.characters = {
            left: null,
            right: null,
            ...options.characters
        };

        this.dialogue = {
            speaker: null,
            text: "",
            ...options.dialogue
        };

        this.font = {
            family: "sans-serif",
            size: 28,
            weight: "normal",
            ...options.font
        };

        this.variables = {
            ...options.variables
        };

        this.currentNode = null;
        this.choices = [];
    }

    setBackground(background) {
        this.background = {
            ...this.background,
            ...background
        };
    }

    setCharacter(side, character) {
        if (!["left", "right"].includes(side)) {
            throw new Error(`Invalid character side: ${side}`);
        }

        this.characters[side] = character;
    }

    removeCharacter(side) {
        this.characters[side] = null;
    }

    setDialogue(speaker, text) {
        this.dialogue.speaker = speaker;
        this.dialogue.text = text;
    }

    setFont(font) {
        this.font = {
            ...this.font,
            ...font
        };
    }

    setVariable(name, value) {
        this.variables[name] = value;
    }

    getVariable(name, fallback = undefined) {
        return this.variables[name] ?? fallback;
    }

    hasVariable(name) {
        return Object.prototype.hasOwnProperty.call(
            this.variables,
            name
        );
    }

    snapshot() {
        return structuredClone(this);
    }
}
