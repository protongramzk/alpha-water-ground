export class VistryVisual {
    constructor(canvas, options = {}) {
        if (!(canvas instanceof HTMLCanvasElement)) {
            throw new TypeError(
                "VistryVisual requires an HTMLCanvasElement"
            );
        }

        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");

        this.options = {
            clearColor: "#000",
            ...options
        };
    }

    clear() {
        const { ctx, canvas } = this;

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );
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

        if (bg.mode === "image") {
            this.renderImageBackground(bg);
            return;
        }

        if (bg.mode === "canvas") {
            if (typeof bg.renderer !== "function") {
                throw new Error(
                    "Canvas background requires renderer function"
                );
            }

            bg.renderer(
                this.ctx,
                this.canvas,
                state
            );

            return;
        }

        throw new Error(
            `Unknown background mode: ${bg.mode}`
        );
    }

    renderImageBackground(bg) {
        if (!bg.source) return;

        const image = bg.source;

        if (!(image instanceof HTMLImageElement)) {
            throw new TypeError(
                "Image background source must be HTMLImageElement"
            );
        }

        this.ctx.drawImage(
            image,
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );
    }

    renderCharacters(state) {
        this.renderCharacter(
            state.characters.left,
            "left"
        );

        this.renderCharacter(
            state.characters.right,
            "right"
        );
    }

    renderCharacter(character, side) {
    if (!character) return;

    const image = character.image;

    if (
        !(
            image instanceof HTMLImageElement ||
            image instanceof HTMLCanvasElement
        )
    ) {
        return;
    }

    const width =
        character.width ?? 400;

    const height =
        character.height ?? 600;

    const x =
        character.x ??
        (
            side === "left"
                ? 40
                : this.canvas.width - width - 40
        );

    const y =
        character.y ??
        this.canvas.height - height;

    this.ctx.drawImage(
        image,
        x,
        y,
        width,
        height
    );
}
    renderDialogue(state) {
        const { ctx, canvas } = this;
        const dialogue = state.dialogue;

        if (!dialogue.text) return;

        const boxHeight = 180;

        ctx.fillStyle = "rgba(0,0,0,0.75)";

        ctx.fillRect(
            0,
            canvas.height - boxHeight,
            canvas.width,
            boxHeight
        );

        ctx.font = `
            ${state.font.weight}
            ${state.font.size}px
            ${state.font.family}
        `;

        ctx.fillStyle = "#fff";

        if (dialogue.speaker) {
            ctx.fillText(
                dialogue.speaker,
                40,
                canvas.height - 130
            );
        }

        this.wrapText(
            dialogue.text,
            40,
            canvas.height - 90,
            canvas.width - 80,
            state.font.size * 1.4
        );
    }

    renderChoices(state) {
        if (!state.choices?.length) {
            return;
        }

        const { ctx, canvas } = this;

        let y = 100;

        ctx.font = `
            ${state.font.size}px
            ${state.font.family}
        `;

        for (let i = 0; i < state.choices.length; i++) {
            const choice = state.choices[i];

            ctx.fillStyle = "rgba(0,0,0,0.8)";

            ctx.fillRect(
                100,
                y,
                canvas.width - 200,
                60
            );

            ctx.fillStyle = "#fff";

            ctx.fillText(
                `${i + 1}. ${choice.text}`,
                120,
                y + 40
            );

            y += 75;
        }
    }

    wrapText(text, x, y, maxWidth, lineHeight) {
        const words = text.split(" ");
        let line = "";

        for (const word of words) {
            const test = line
                ? `${line} ${word}`
                : word;

            const width =
                this.ctx.measureText(test).width;

            if (width > maxWidth && line) {
                this.ctx.fillText(line, x, y);

                line = word;
                y += lineHeight;
            } else {
                line = test;
            }
        }

        if (line) {
            this.ctx.fillText(line, x, y);
        }
    }
}
