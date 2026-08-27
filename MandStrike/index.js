export class MandStrike {

    constructor() {
        this.instance = null;
        this.exports = null;
        this.memory = null;
        this.battleId = 0;
    }


    async init(
        wasmURL = "./mandstrike.wasm"
    ) {

        const result =
            await WebAssembly.instantiateStreaming(
                fetch(wasmURL),
                {}
            );

        this.instance =
            result.instance;

        this.exports =
            this.instance.exports;

        this.memory =
            this.exports.memory;

        return this;
    }


    get wasm() {

        if (!this.exports) {
            throw new Error(
                "MandStrike belum di-init"
            );
        }

        return this.exports;
    }


    create(
        seed = Date.now()
    ) {

        const id =
            this.wasm.mandstrike_create();

        if (!id) {
            throw new Error(
                "Gagal membuat battle"
            );
        }

        this.wasm.mandstrike_seed(
            id,
            BigInt(seed)
        );

        this.battleId =
            id;

        return id;
    }


    destroy(
        id = this.battleId
    ) {

        if (!id)
            return;

        this.wasm.mandstrike_destroy(
            id
        );

        if (
            id === this.battleId
        ) {
            this.battleId = 0;
        }
    }


    addActor({
        id,
        team,
        hp,
        attack,
        defense,
        speed,
        luck = 0
    }) {

        return this.wasm.mandstrike_add_actor(
            this.battleId,
            id,
            team,
            hp,
            attack,
            defense,
            speed,
            luck
        );
    }


    addAction({
        id,
        type,
        power = 0,
        accuracy = 100,
        priority = 0
    }) {

        return this.wasm.mandstrike_add_action(
            this.battleId,
            id,
            type,
            power,
            accuracy,
            priority
        );
    }


    command(
        actorId,
        actionId,
        targetId
    ) {

        const result =
            this.wasm.mandstrike_command(
                this.battleId,
                actorId,
                actionId,
                targetId
            );

        if (result !== 0) {

            throw new Error(
                `MandStrike command error: ${result}`
            );
        }

        return result;
    }


    step() {

        return this.wasm.mandstrike_step(
            this.battleId
        );
    }


    getState() {

        const ptr =
            this.wasm.mandstrike_get_state(
                this.battleId
            );

        if (!ptr)
            return null;

        const dv =
            new DataView(
                this.memory.buffer
            );

        /*
         * MSBattle
         *
         * 0   active
         * 4   id
         * 8   turn
         * 12  phase
         * 16  winner
         * 20  actor_count
         * 24  rng_state
         */

        const active =
            dv.getUint32(
                ptr + 0,
                true
            );

        const id =
            dv.getUint32(
                ptr + 4,
                true
            );

        const turn =
            dv.getUint32(
                ptr + 8,
                true
            );

        const phase =
            dv.getUint32(
                ptr + 12,
                true
            );

        const winner =
            dv.getUint32(
                ptr + 16,
                true
            );

        const actorCount =
            dv.getUint32(
                ptr + 20,
                true
            );

        const rngLow =
            dv.getUint32(
                ptr + 24,
                true
            );

        const rngHigh =
            dv.getUint32(
                ptr + 28,
                true
            );


        const actors = [];

        /*
         * MSActor = 64 bytes
         *
         * Actor array dimulai
         * setelah rng_state.
         */

        const actorStart =
            ptr + 32;


        for (
            let i = 0;
            i < actorCount;
            i++
        ) {

            const base =
                actorStart +
                i * 64;


            actors.push({

                id:
                    dv.getUint32(
                        base + 0,
                        true
                    ),

                team:
                    dv.getUint32(
                        base + 4,
                        true
                    ),

                hp:
                    dv.getInt32(
                        base + 8,
                        true
                    ),

                maxHp:
                    dv.getInt32(
                        base + 12,
                        true
                    ),

                attack:
                    dv.getInt32(
                        base + 16,
                        true
                    ),

                defense:
                    dv.getInt32(
                        base + 20,
                        true
                    ),

                speed:
                    dv.getInt32(
                        base + 24,
                        true
                    ),

                luck:
                    dv.getInt32(
                        base + 28,
                        true
                    ),

                flags:
                    dv.getUint32(
                        base + 32,
                        true
                    ),

                actions:
                    dv.getUint32(
                        base + 36,
                        true
                    ),

                maxActions:
                    dv.getUint32(
                        base + 40,
                        true
                    ),

                statusFlags:
                    dv.getUint32(
                        base + 44,
                        true
                    ),

                intentAction:
                    dv.getUint32(
                        base + 48,
                        true
                    ),

                intentTarget:
                    dv.getUint32(
                        base + 52,
                        true
                    ),

                intentPower:
                    dv.getInt32(
                        base + 56,
                        true
                    ),

                alive:
                    dv.getUint32(
                        base + 60,
                        true
                    )
            });
        }


        return {

            active,
            id,
            turn,
            phase,
            winner,

            rng:
                (
                    BigInt(rngHigh) << 32n
                ) |
                BigInt(rngLow),

            actors
        };
    }


    getEvents() {

        const ptr =
            this.wasm.mandstrike_get_events(
                this.battleId
            );

        const count =
            this.wasm.mandstrike_get_event_count(
                this.battleId
            );

        if (!ptr || !count)
            return [];


        const dv =
            new DataView(
                this.memory.buffer
            );


        const names = {

            1: "action_start",
            2: "action_hit",
            3: "damage",
            4: "heal",
            5: "status_add",
            6: "status_remove",
            7: "break",
            8: "stagger",
            9: "counter",
            10: "death",
            11: "environment",
            12: "turn_end",
            13: "miss",
            14: "critical"
        };


        const events = [];


        for (
            let i = 0;
            i < count;
            i++
        ) {

            const base =
                ptr +
                i * 20;


            const type =
                dv.getUint32(
                    base,
                    true
                );


            events.push({

                type,

                name:
                    names[type]
                    || "unknown",

                source:
                    dv.getUint32(
                        base + 4,
                        true
                    ),

                target:
                    dv.getUint32(
                        base + 8,
                        true
                    ),

                value:
                    dv.getInt32(
                        base + 12,
                        true
                    ),

                flags:
                    dv.getUint32(
                        base + 16,
                        true
                    )
            });
        }


        return events;
    }


    /*
     * Utility:
     * Jalankan command + resolve.
     */

    execute(
        actorId,
        actionId,
        targetId
    ) {

        this.command(
            actorId,
            actionId,
            targetId
        );

        this.step();

        return {

            state:
                this.getState(),

            events:
                this.getEvents()
        };
    }
}
