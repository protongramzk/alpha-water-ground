export class MandIntent {
    constructor(data = {}) {
        this.type =
            data.type ?? "attack";

        this.target =
            data.target ?? null;

        this.power =
            data.power ?? 0;

        this.action =
            data.action ?? null;

        this.turns =
            data.turns ?? 1;
    }
}
