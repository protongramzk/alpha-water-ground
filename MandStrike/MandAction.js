export class MandAction {
    constructor(data = {}) {
        this.id = data.id;

        this.name =
            data.name ?? data.id;

        this.cost =
            data.cost ?? 1;

        this.type =
            data.type ?? "attack";

        this.power =
            data.power ?? 0;

        this.accuracy =
            data.accuracy ?? 1;

        this.effects =
            data.effects ?? [];
    }
}
