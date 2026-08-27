export class KuriWorld {

    static STORAGE_KEY = "kuriverse-world-v1";

    constructor(options = {}) {

        this.options = {
            autosave: true,
            ...options
        };

        this.events = [];

        this.state = this.createDefaultState();

        this.load();
    }


    /* =====================================================
       DEFAULT WORLD
       ===================================================== */

    createDefaultState() {

        return {

            version: 1,

            time: {

                year: 2024,

                month: 1,

                day: 1,

                hour: 6,

                minute: 0
            },


            location: {

                world: "banjarmasin",

                map: "leaves_block",

                place: "house"
            },


            flags: {},


            variables: {},


            inventory: [],


            party: [],


            meta: {

                started: false,

                playTime: 0,

                lastSave: null
            }
        };
    }


    /* =====================================================
       RESET
       ===================================================== */

    reset() {

        this.state =
            this.createDefaultState();

        this.events = [];

        this.save();

        return this.state;
    }


    /* =====================================================
       TIME
       ===================================================== */

    getTime() {

        return {
            ...this.state.time
        };
    }


    setTime(data = {}) {

        Object.assign(
            this.state.time,
            data
        );

        this.normalizeTime();

        this.touch();

        this.checkEvents();

        return this.getTime();
    }


    advanceTime(minutes = 0) {

        minutes =
            Math.max(
                0,
                Math.floor(minutes)
            );


        if (minutes === 0) {
            return this.getTime();
        }


        this.state.time.minute +=
            minutes;


        this.state.meta.playTime +=
            minutes;


        this.normalizeTime();

        this.touch();

        this.checkEvents();


        return this.getTime();
    }


    normalizeTime() {

        let time =
            this.state.time;


        /*
         * Menormalisasi menit
         */

        while (
            time.minute >= 60
        ) {

            time.minute -= 60;

            time.hour++;
        }


        while (
            time.minute < 0
        ) {

            time.minute += 60;

            time.hour--;
        }


        /*
         * Menormalisasi jam
         */

        while (
            time.hour >= 24
        ) {

            time.hour -= 24;

            this.nextDay();
        }


        while (
            time.hour < 0
        ) {

            time.hour += 24;

            this.previousDay();
        }


        this.normalizeDate();
    }


    nextDay() {

        this.state.time.day++;

        this.normalizeDate();
    }


    previousDay() {

        this.state.time.day--;

        this.normalizeDate();
    }


    normalizeDate() {

        const days =
            this.daysInMonth(
                this.state.time.year,
                this.state.time.month
            );


        while (
            this.state.time.day > days
        ) {

            this.state.time.day -= days;

            this.state.time.month++;


            if (
                this.state.time.month > 12
            ) {

                this.state.time.month = 1;

                this.state.time.year++;
            }
        }


        while (
            this.state.time.day < 1
        ) {

            this.state.time.month--;


            if (
                this.state.time.month < 1
            ) {

                this.state.time.month = 12;

                this.state.time.year--;
            }


            this.state.time.day +=
                this.daysInMonth(
                    this.state.time.year,
                    this.state.time.month
                );
        }
    }


    daysInMonth(
        year,
        month
    ) {

        return new Date(
            year,
            month,
            0
        ).getDate();
    }


    getHour() {

        return this.state.time.hour;
    }


    getMinuteOfDay() {

        return (
            this.state.time.hour * 60 +
            this.state.time.minute
        );
    }


    getDateString() {

        const t =
            this.state.time;

        return [
            t.year,
            String(t.month).padStart(2, "0"),
            String(t.day).padStart(2, "0")
        ].join("-");
    }


    getTimeString() {

        const t =
            this.state.time;

        return (
            String(t.hour).padStart(2, "0") +
            ":" +
            String(t.minute).padStart(2, "0")
        );
    }


    getDateTimeString() {

        return (
            this.getDateString() +
            " " +
            this.getTimeString()
        );
    }


    getPeriod() {

        const hour =
            this.state.time.hour;


        if (hour >= 5 && hour < 10)
            return "morning";


        if (hour >= 10 && hour < 15)
            return "noon";


        if (hour >= 15 && hour < 18)
            return "afternoon";


        if (hour >= 18 && hour < 22)
            return "evening";


        return "night";
    }


    /* =====================================================
       LOCATION
       ===================================================== */

    getLocation() {

        return {
            ...this.state.location
        };
    }


    setLocation(data = {}) {

        Object.assign(
            this.state.location,
            data
        );

        this.touch();

        this.checkEvents();

        return this.getLocation();
    }


    /* =====================================================
       FLAGS
       ===================================================== */

    getFlag(
        key,
        fallback = false
    ) {

        return (
            key in this.state.flags
                ? this.state.flags[key]
                : fallback
        );
    }


    setFlag(
        key,
        value = true
    ) {

        this.state.flags[key] =
            value;

        this.touch();

        this.checkEvents();

        return value;
    }


    hasFlag(key) {

        return (
            this.state.flags[key] === true
        );
    }


    deleteFlag(key) {

        delete this.state.flags[key];

        this.touch();
    }


    /* =====================================================
       VARIABLES
       ===================================================== */

    getVariable(
        key,
        fallback = null
    ) {

        return (
            key in this.state.variables
                ? this.state.variables[key]
                : fallback
        );
    }


    setVariable(
        key,
        value
    ) {

        this.state.variables[key] =
            value;

        this.touch();

        this.checkEvents();

        return value;
    }


    addVariable(
        key,
        amount
    ) {

        const current =
            Number(
                this.getVariable(
                    key,
                    0
                )
            );


        return this.setVariable(
            key,
            current + amount
        );
    }


    /* =====================================================
       INVENTORY
       ===================================================== */

    addItem(item) {

        this.state.inventory.push(
            item
        );

        this.touch();
    }


    removeItem(itemId) {

        const index =
            this.state.inventory.findIndex(
                item =>
                    item.id === itemId
            );


        if (index === -1)
            return false;


        this.state.inventory.splice(
            index,
            1
        );

        this.touch();

        return true;
    }


    hasItem(itemId) {

        return this.state.inventory.some(
            item =>
                item.id === itemId
        );
    }


    /* =====================================================
       EVENT SCHEDULER
       ===================================================== */

    registerEvent(event) {

        if (!event?.id) {

            throw new Error(
                "KuriWorld event membutuhkan id"
            );
        }


        const exists =
            this.events.some(
                e =>
                    e.id === event.id
            );


        if (exists) {

            throw new Error(
                `Event '${event.id}' sudah terdaftar`
            );
        }


        this.events.push(
            event
        );


        return event.id;
    }


    registerEvents(events = []) {

        for (
            const event of events
        ) {

            this.registerEvent(
                event
            );
        }
    }


    unregisterEvent(id) {

        this.events =
            this.events.filter(
                event =>
                    event.id !== id
            );
    }


    getEvents() {

        return [
            ...this.events
        ];
    }


    checkEvents() {

        const triggered = [];


        for (
            const event of this.events
        ) {

            if (
                !this.matchTrigger(
                    event
                )
            ) {

                continue;
            }


            if (
                !this.matchCondition(
                    event
                )
            ) {

                continue;
            }


            if (
                event.once &&
                this.hasFlag(
                    `event:${event.id}`
                )
            ) {

                continue;
            }


            this.executeEvent(
                event
            );


            triggered.push(
                event.id
            );


            if (event.once) {

                this.setFlag(
                    `event:${event.id}`,
                    true
                );
            }
        }


        return triggered;
    }


    /* =====================================================
       TRIGGER
       ===================================================== */

    matchTrigger(event) {

        if (!event.trigger)
            return true;


        const trigger =
            event.trigger;


        switch (
            trigger.type
        ) {

            case "time":

                return this.matchTime(
                    trigger
                );


            case "date":

                return this.matchDate(
                    trigger
                );


            case "location":

                return this.matchLocation(
                    trigger
                );


            case "enterPlace":

                return (
                    this.state.location.place ===
                    trigger.place
                );


            case "flag":

                return (
                    this.getFlag(
                        trigger.key
                    ) === trigger.value
                );


            case "variable":

                return this.matchVariable(
                    trigger
                );


            case "always":

                return true;


            default:

                return false;
        }
    }


    /* =====================================================
       TIME TRIGGER
       ===================================================== */

    matchTime(trigger) {

        const current =
            this.getMinuteOfDay();


        if (
            trigger.after != null &&
            current < trigger.after
        ) {

            return false;
        }


        if (
            trigger.before != null &&
            current >= trigger.before
        ) {

            return false;
        }


        if (
            trigger.at != null &&
            current !== trigger.at
        ) {

            return false;
        }


        return true;
    }


    /* =====================================================
       DATE TRIGGER
       ===================================================== */

    matchDate(trigger) {

        const t =
            this.state.time;


        if (
            trigger.year != null &&
            t.year !== trigger.year
        ) {

            return false;
        }


        if (
            trigger.month != null &&
            t.month !== trigger.month
        ) {

            return false;
        }


        if (
            trigger.day != null &&
            t.day !== trigger.day
        ) {

            return false;
        }


        return true;
    }


    /* =====================================================
       LOCATION TRIGGER
       ===================================================== */

    matchLocation(trigger) {

        const location =
            this.state.location;


        if (
            trigger.world != null &&
            location.world !== trigger.world
        ) {

            return false;
        }


        if (
            trigger.map != null &&
            location.map !== trigger.map
        ) {

            return false;
        }


        if (
            trigger.place != null &&
            location.place !== trigger.place
        ) {

            return false;
        }


        return true;
    }


    /* =====================================================
       VARIABLE TRIGGER
       ===================================================== */

    matchVariable(trigger) {

        const value =
            this.getVariable(
                trigger.key
            );


        switch (
            trigger.operator
        ) {

            case ">":
                return value > trigger.value;

            case ">=":
                return value >= trigger.value;

            case "<":
                return value < trigger.value;

            case "<=":
                return value <= trigger.value;

            case "!=":
                return value !== trigger.value;

            case "=":
            case "==":
                return value === trigger.value;

            default:
                return false;
        }
    }


    /* =====================================================
       CONDITION
       ===================================================== */

    matchCondition(event) {

        if (
            typeof event.condition !==
            "function"
        ) {

            return true;
        }


        return Boolean(
            event.condition(
                this.state,
                this
            )
        );
    }


    /* =====================================================
       EVENT EXECUTION
       ===================================================== */

    executeEvent(event) {

        if (
            typeof event.action ===
            "function"
        ) {

            return event.action(
                this.state,
                this
            );
        }


        if (
            Array.isArray(
                event.action
            )
        ) {

            for (
                const action of event.action
            ) {

                this.executeAction(
                    action
                );
            }
        }
    }


    /* =====================================================
       DATA DRIVEN ACTION
       ===================================================== */

    executeAction(action) {

        switch (
            action.type
        ) {

            case "setFlag":

                this.setFlag(
                    action.key,
                    action.value
                );

                break;


            case "setVariable":

                this.setVariable(
                    action.key,
                    action.value
                );

                break;


            case "addVariable":

                this.addVariable(
                    action.key,
                    action.value
                );

                break;


            case "advanceTime":

                this.advanceTime(
                    action.minutes
                );

                break;


            case "setTime":

                this.setTime(
                    action
                );

                break;


            case "setLocation":

                this.setLocation(
                    action
                );

                break;


            case "giveItem":

                this.addItem(
                    action.item
                );

                break;


            case "removeItem":

                this.removeItem(
                    action.id
                );

                break;


            case "story":

                this.emit(
                    "story",
                    action.scene
                );

                break;


            case "battle":

                this.emit(
                    "battle",
                    action.encounter
                );

                break;


            case "map":

                this.emit(
                    "map",
                    action.map
                );

                break;


            case "custom":

                if (
                    typeof action.run ===
                    "function"
                ) {

                    action.run(
                        this.state,
                        this
                    );
                }

                break;


            default:

                console.warn(
                    "Unknown KuriWorld action:",
                    action.type
                );
        }
    }


    /* =====================================================
       EVENTS / BRIDGE
       ===================================================== */

    on(type, callback) {

        if (!this.listeners) {
            this.listeners = {};
        }


        if (!this.listeners[type]) {
            this.listeners[type] = [];
        }


        this.listeners[type].push(
            callback
        );


        return () => {

            this.listeners[type] =
                this.listeners[type]
                    .filter(
                        fn =>
                            fn !== callback
                    );
        };
    }


    emit(type, data) {

        const listeners =
            this.listeners?.[type]
            || [];


        for (
            const callback of listeners
        ) {

            callback(
                data,
                this.state
            );
        }
    }


    /* =====================================================
       STATE
       ===================================================== */

    getState() {

        return structuredClone(
            this.state
        );
    }


    setState(state) {

        this.state =
            structuredClone(
                state
            );

        this.normalizeTime();

        this.touch();

        return this.getState();
    }


    /* =====================================================
       SAVE / LOAD
       ===================================================== */

    save() {

        this.state.meta.lastSave =
            Date.now();


        localStorage.setItem(
            KuriWorld.STORAGE_KEY,
            JSON.stringify(
                this.state
            )
        );


        return true;
    }


    load() {

        const raw =
            localStorage.getItem(
                KuriWorld.STORAGE_KEY
            );


        if (!raw) {

            this.save();

            return false;
        }


        try {

            const parsed =
                JSON.parse(raw);


            this.state = {
                ...this.createDefaultState(),
                ...parsed,

                time: {
                    ...this.createDefaultState().time,
                    ...parsed.time
                },

                location: {
                    ...this.createDefaultState().location,
                    ...parsed.location
                },

                flags: {
                    ...parsed.flags
                },

                variables: {
                    ...parsed.variables
                }
            };


            return true;

        } catch (error) {

            console.error(
                "KuriWorld load error:",
                error
            );


            this.reset();

            return false;
        }
    }


    touch() {

        if (
            this.options.autosave
        ) {

            this.save();
        }
    }
}