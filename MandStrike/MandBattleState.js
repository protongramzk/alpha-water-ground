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

    getActor(id) {
        return this.actors.find(
            actor => actor.id === id
        );
    }

    getEnemy(id) {
        return this.enemies.find(
            enemy => enemy.id === id
        );
    }

    getEntity(id) {
        return (
            this.getActor(id) ??
            this.getEnemy(id)
        );
    }

    getAllEntities() {
        return [
            ...this.actors,
            ...this.enemies
        ];
    }

    aliveActors() {
        return this.actors.filter(
            actor => actor.hp > 0
        );
    }

    aliveEnemies() {
        return this.enemies.filter(
            enemy => enemy.hp > 0
        );
    }

    isBattleOver() {
        return (
            this.aliveActors().length === 0 ||
            this.aliveEnemies().length === 0
        );
    }

    addLog(message) {
        this.log.push({
            turn: this.turn,
            message
        });
    }
}
