import { MandBattleState } from "./MandBattleState.js";
import { MandAction } from "./MandAction.js";
import { MandIntent } from "./MandIntent.js";

export class MandStrikeEngine {

    constructor(config = {}) {

        this.config = {

            baseDamageMultiplier:
                config.baseDamageMultiplier ?? 1,

            criticalMultiplier:
                config.criticalMultiplier ?? 1.5,

            guardMultiplier:
                config.guardMultiplier ?? 0.5,

            ...config
        };


        this.state =
            new MandBattleState();


        this.actions =
            new Map();


        this.listeners =
            new Map();
    }


    /*
     * ========================================================
     * EVENTS
     * ========================================================
     */

    on(event, callback) {

        if (!this.listeners.has(event)) {
            this.listeners.set(
                event,
                new Set()
            );
        }


        this.listeners
            .get(event)
            .add(callback);


        return () => {
            this.off(event, callback);
        };
    }


    off(event, callback) {

        this.listeners
            .get(event)
            ?.delete(callback);
    }


    emit(event, ...args) {

        const listeners =
            this.listeners.get(event);


        if (!listeners) {
            return;
        }


        for (const callback of listeners) {
            callback(...args);
        }
    }


    /*
     * ========================================================
     * ACTION REGISTRY
     * ========================================================
     */

    registerAction(data) {

        const action =
            data instanceof MandAction
                ? data
                : new MandAction(data);


        this.actions.set(
            action.id,
            action
        );


        return this;
    }


    getAction(id) {

        const action =
            this.actions.get(id);


        if (!action) {

            throw new Error(
                `Unknown action: ${id}`
            );
        }


        return action;
    }


    /*
     * ========================================================
     * START BATTLE
     * ========================================================
     */

    start({
        actors = [],
        enemies = []
    } = {}) {

        this.state =
            new MandBattleState();


        this.state.actors =
            actors.map(
                actor => this.normalizeEntity(actor)
            );


        this.state.enemies =
            enemies.map(
                enemy => this.normalizeEntity(enemy)
            );


        this.state.phase =
            "player";


        this.state.turn =
            1;


        this.emit(
            "battleStart",
            this.state
        );


        this.emitTurn();


        return this.state;
    }


    /*
     * ========================================================
     * NORMALIZE ENTITY
     * ========================================================
     */

    normalizeEntity(entity) {

        return {

            id: entity.id,

            name:
                entity.name ?? entity.id,

            hp:
                entity.hp ?? 100,

            maxHp:
                entity.maxHp ??
                entity.hp ??
                100,

            attack:
                entity.attack ?? 10,

            defense:
                entity.defense ?? 5,

            speed:
                entity.speed ?? 10,

            actions:
                entity.actions ?? 2,

            maxActions:
                entity.maxActions ?? 2,

            guard: false,

            status:
                [...(entity.status ?? [])],

            skills:
                [...(entity.skills ?? [])],

            intent:
                entity.intent ?? null,

            team:
                entity.team ?? "neutral",

            ...entity
        };
    }


    /*
     * ========================================================
     * TURN
     * ========================================================
     */

    startTurn() {

        if (this.state.isBattleOver()) {
            return this.finishBattle();
        }


        this.state.phase =
            "player";


        this.state.selectedActor =
            null;


        this.state.selectedAction =
            null;


        this.state.selectedTarget =
            null;


        for (
            const actor
            of this.state.aliveActors()
        ) {

            actor.actions =
                actor.maxActions;

            actor.guard =
                false;
        }


        this.emitTurn();
    }


    emitTurn() {

        this.emit(
            "turnStart",
            this.state.turn,
            this.state
        );
    }


    /*
     * ========================================================
     * PLAYER ACTION
     * ========================================================
     */

    executeAction({
        actorId,
        actionId,
        targetId
    }) {

        if (
            this.state.phase !== "player"
        ) {

            throw new Error(
                "It is not player phase"
            );
        }


        const actor =
            this.state.getEntity(
                actorId
            );


        if (!actor) {
            throw new Error(
                `Actor not found: ${actorId}`
            );
        }


        if (actor.hp <= 0) {
            throw new Error(
                "Dead actor cannot act"
            );
        }


        const action =
            this.getAction(
                actionId
            );


        if (
            actor.actions <
            action.cost
        ) {

            throw new Error(
                "Not enough actions"
            );
        }


        const target =
            targetId
                ? this.state.getEntity(
                    targetId
                )
                : null;


        actor.actions -=
            action.cost;


        this.state.selectedActor =
            actor.id;


        this.state.selectedAction =
            action.id;


        this.state.selectedTarget =
            target?.id ?? null;


        this.resolveAction(
            actor,
            action,
            target
        );


        this.emit(
            "action",
            {
                actor,
                action,
                target
            }
        );


        if (
            this.state.isBattleOver()
        ) {

            return this.finishBattle();
        }


        if (
            this.allActionsSpent()
        ) {

            this.startEnemyPhase();
        }


        return true;
    }


    allActionsSpent() {

        return this.state
            .aliveActors()
            .every(
                actor =>
                    actor.actions <= 0
            );
    }


    /*
     * ========================================================
     * ACTION RESOLUTION
     * ========================================================
     */

    resolveAction(
        actor,
        action,
        target
    ) {

        if (
            action.type === "attack"
        ) {

            this.attack(
                actor,
                target,
                action
            );

            return;
        }


        if (
            action.type === "guard"
        ) {

            actor.guard = true;

            this.state.addLog(
                `${actor.name} guards.`
            );

            return;
        }


        if (
            action.type === "heal"
        ) {

            this.heal(
                actor,
                target,
                action
            );

            return;
        }


        if (
            action.type === "break"
        ) {

            this.breakIntent(
                target
            );

            return;
        }


        if (
            typeof action.execute ===
            "function"
        ) {

            action.execute({
                engine: this,
                state: this.state,
                actor,
                target
            });

            return;
        }


        throw new Error(
            `Unknown action type: ${action.type}`
        );
    }


    /*
     * ========================================================
     * ATTACK
     * ========================================================
     */

    attack(
        attacker,
        target,
        action
    ) {

        if (!target) {
            return;
        }


        if (target.hp <= 0) {
            return;
        }


        const hit =
            Math.random() <=
            action.accuracy;


        if (!hit) {

            this.state.addLog(
                `${attacker.name} missed.`
            );

            return;
        }


        let damage =
            attacker.attack +
            action.power -
            target.defense;


        damage =
            Math.max(
                1,
                damage
            );


        if (target.guard) {

            damage *=
                this.config.guardMultiplier;
        }


        damage =
            Math.round(damage);


        target.hp =
            Math.max(
                0,
                target.hp - damage
            );


        this.state.addLog(
            `${attacker.name} dealt ${damage} damage to ${target.name}.`
        );


        this.emit(
            "damage",
            {
                attacker,
                target,
                damage
            }
        );


        if (target.hp <= 0) {

            this.emit(
                "defeat",
                target
            );
        }
    }


    /*
     * ========================================================
     * HEAL
     * ========================================================
     */

    heal(
        actor,
        target,
        action
    ) {

        target ??= actor;


        const amount =
            Math.max(
                1,
                actor.attack +
                action.power
            );


        const oldHp =
            target.hp;


        target.hp =
            Math.min(
                target.maxHp,
                target.hp + amount
            );


        const actual =
            target.hp - oldHp;


        this.state.addLog(
            `${actor.name} healed ${target.name} for ${actual}.`
        );


        this.emit(
            "heal",
            {
                actor,
                target,
                amount: actual
            }
        );
    }


    /*
     * ========================================================
     * BREAK
     * ========================================================
     */

    breakIntent(target) {

        if (!target) {
            return;
        }


        if (!target.intent) {

            this.state.addLog(
                `${target.name} has no intent.`
            );

            return;
        }


        target.intent = null;


        this.state.addLog(
            `${target.name}'s intent was broken.`
        );


        this.emit(
            "intentBreak",
            target
        );
    }


    /*
     * ========================================================
     * ENEMY PHASE
     * ========================================================
     */

    startEnemyPhase() {

        this.state.phase =
            "enemy";


        this.emit(
            "enemyPhase",
            this.state
        );


        for (
            const enemy
            of this.state.aliveEnemies()
        ) {

            this.executeEnemyIntent(
                enemy
            );


            if (
                this.state.isBattleOver()
            ) {

                return this.finishBattle();
            }
        }


        this.state.turn++;


        this.startTurn();
    }


    /*
     * ========================================================
     * ENEMY INTENT
     * ========================================================
     */

    executeEnemyIntent(enemy) {

        const intent =
            enemy.intent;


        if (!intent) {
            return;
        }


        const target =
            intent.target
                ? this.state.getEntity(
                    intent.target
                )
                : this.state
                    .aliveActors()[0];


        if (
            intent.type === "attack"
        ) {

            const action =
                this.getAction(
                    intent.action ??
                    "attack"
                );


            const fakeActor =
                enemy;


            const power =
                intent.power ??
                action.power;


            this.attack(
                fakeActor,
                target,
                {
                    ...action,
                    power
                }
            );


            return;
        }


        if (
            intent.type === "charge"
        ) {

            /*
             * Charge sendiri belum menyerang.
             * Intent berikutnya bisa dibuat sebagai
             * attack besar.
             */

            this.state.addLog(
                `${enemy.name} is charging.`
            );

            return;
        }


        if (
            intent.type === "guard"
        ) {

            enemy.guard = true;

            this.state.addLog(
                `${enemy.name} guards.`
            );

            return;
        }


        if (
            typeof intent.execute ===
            "function"
        ) {

            intent.execute({
                engine: this,
                state: this.state,
                enemy,
                target
            });
        }
    }


    /*
     * ========================================================
     * END
     * ========================================================
     */

    finishBattle() {

        this.state.phase =
            "end";


        if (
            this.state.aliveActors()
                .length > 0
        ) {

            this.state.winner =
                "actors";

        } else {

            this.state.winner =
                "enemies";
        }


        this.emit(
            "battleEnd",
            this.state.winner,
            this.state
        );


        return this.state.winner;
    }
}
