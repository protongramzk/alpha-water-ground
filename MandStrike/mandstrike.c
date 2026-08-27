#include <stdint.h>

/*
 * ============================================================
 * MandStrike
 * Heavy / Unpredictable Combat Simulation Engine
 *
 * Target:
 *   wasm32-unknown-unknown
 *
 * No Emscripten.
 * No libc.
 * No filesystem.
 * No browser API.
 * ============================================================
 */


/* ============================================================
 * CONFIG
 * ============================================================
 */

#define MS_MAX_BATTLES     8
#define MS_MAX_ACTORS      64
#define MS_MAX_ACTIONS     32
#define MS_MAX_EVENTS      256
#define MS_MAX_STATUSES    16

#define MS_PLAYER          0
#define MS_ENEMY           1

#define MS_PHASE_IDLE      0
#define MS_PHASE_PLAYER    1
#define MS_PHASE_ENEMY     2
#define MS_PHASE_RESOLVE   3
#define MS_PHASE_END       4


/* ============================================================
 * EVENT TYPES
 * ============================================================
 */

#define MS_EVENT_NONE          0
#define MS_EVENT_ACTION_START  1
#define MS_EVENT_ACTION_HIT    2
#define MS_EVENT_DAMAGE        3
#define MS_EVENT_HEAL          4
#define MS_EVENT_STATUS_ADD    5
#define MS_EVENT_STATUS_REMOVE 6
#define MS_EVENT_BREAK         7
#define MS_EVENT_STAGGER       8
#define MS_EVENT_COUNTER       9
#define MS_EVENT_DEATH         10
#define MS_EVENT_ENVIRONMENT   11
#define MS_EVENT_TURN_END      12
#define MS_EVENT_MISS          13
#define MS_EVENT_CRITICAL      14


/* ============================================================
 * ACTION TYPES
 * ============================================================
 */

#define MS_ACTION_ATTACK       1
#define MS_ACTION_GUARD        2
#define MS_ACTION_HEAL         3
#define MS_ACTION_BREAK        4
#define MS_ACTION_SPECIAL      5


/* ============================================================
 * STATUS FLAGS
 * ============================================================
 */

#define MS_STATUS_NONE         0
#define MS_STATUS_GUARD        1
#define MS_STATUS_STAGGER      2
#define MS_STATUS_CHARGING     4
#define MS_STATUS_WEAKENED     8
#define MS_STATUS_COUNTER      16


/* ============================================================
 * ACTOR
 * ============================================================
 */

typedef struct {

    uint32_t id;

    uint32_t team;

    int32_t hp;
    int32_t max_hp;

    int32_t attack;
    int32_t defense;
    int32_t speed;

    int32_t luck;

    uint32_t flags;

    uint32_t actions;
    uint32_t max_actions;

    uint32_t status_flags;

    uint32_t intent_action;
    uint32_t intent_target;

    int32_t intent_power;

    uint32_t alive;

} MSActor;


/* ============================================================
 * ACTION
 * ============================================================
 */

typedef struct {

    uint32_t id;

    uint32_t type;

    int32_t power;

    int32_t accuracy;

    int32_t priority;

    uint32_t flags;

} MSAction;


/* ============================================================
 * COMMAND
 * ============================================================
 */

typedef struct {

    uint32_t actor_id;

    uint32_t action_id;

    uint32_t target_id;

} MSCommand;


/* ============================================================
 * EVENT
 * ============================================================
 */

typedef struct {

    uint32_t type;

    uint32_t source;

    uint32_t target;

    int32_t value;

    uint32_t flags;

} MSEvent;


/* ============================================================
 * BATTLE
 * ============================================================
 */

typedef struct {

    uint32_t active;

    uint32_t id;

    uint32_t turn;

    uint32_t phase;

    uint32_t winner;

    uint32_t actor_count;

    uint64_t rng_state;

    MSActor actors[MS_MAX_ACTORS];

    MSAction actions[MS_MAX_ACTIONS];

    uint32_t action_count;

    MSEvent events[MS_MAX_EVENTS];

    uint32_t event_count;

} MSBattle;


/* ============================================================
 * GLOBAL ENGINE
 * ============================================================
 */

static MSBattle battles[MS_MAX_BATTLES];


/* ============================================================
 * MEMORY
 * ============================================================
 *
 * Very small bump allocator.
 * JS can use returned pointers for ABI structures.
 * ============================================================
 */

#define MS_HEAP_SIZE (1024 * 1024)

static uint8_t heap[
    MS_HEAP_SIZE
];

static uint32_t heap_offset = 0;


__attribute__((export_name("mandstrike_alloc")))
uint32_t mandstrike_alloc(
    uint32_t size
) {

    if (
        size == 0 ||
        heap_offset + size >= MS_HEAP_SIZE
    ) {
        return 0;
    }

    uint32_t ptr =
        heap_offset;

    heap_offset += size;

    return ptr;
}


__attribute__((export_name("mandstrike_reset_heap")))
void mandstrike_reset_heap(void) {

    heap_offset = 0;
}


/* ============================================================
 * RNG
 * ============================================================
 */

static uint64_t ms_rng_next(
    MSBattle *battle
) {

    uint64_t x =
        battle->rng_state;

    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;

    battle->rng_state = x;

    return x;
}


static uint32_t ms_random(
    MSBattle *battle,
    uint32_t max
) {

    if (max == 0)
        return 0;

    return (
        uint32_t)(
            ms_rng_next(battle) % max
        );
}


/* ============================================================
 * EVENT
 * ============================================================
 */

static void ms_event(
    MSBattle *battle,
    uint32_t type,
    uint32_t source,
    uint32_t target,
    int32_t value,
    uint32_t flags
) {

    if (
        battle->event_count >=
        MS_MAX_EVENTS
    ) {
        return;
    }

    MSEvent *event =
        &battle->events[
            battle->event_count++
        ];

    event->type = type;
    event->source = source;
    event->target = target;
    event->value = value;
    event->flags = flags;
}


/* ============================================================
 * FIND ACTOR
 * ============================================================
 */

static MSActor *ms_actor(
    MSBattle *battle,
    uint32_t id
) {

    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        if (
            battle->actors[i].id == id
        ) {

            return
                &battle->actors[i];
        }
    }

    return 0;
}


/* ============================================================
 * FIND ACTION
 * ============================================================
 */

static MSAction *ms_action(
    MSBattle *battle,
    uint32_t id
) {

    for (
        uint32_t i = 0;
        i < battle->action_count;
        i++
    ) {

        if (
            battle->actions[i].id == id
        ) {

            return
                &battle->actions[i];
        }
    }

    return 0;
}


/* ============================================================
 * CREATE
 * ============================================================
 */

__attribute__((export_name("mandstrike_create")))
uint32_t mandstrike_create(void) {

    for (
        uint32_t i = 0;
        i < MS_MAX_BATTLES;
        i++
    ) {

        if (
            !battles[i].active
        ) {

            MSBattle *battle =
                &battles[i];

            battle->active = 1;

            battle->id = i + 1;

            battle->turn = 1;

            battle->phase =
                MS_PHASE_IDLE;

            battle->winner = 0;

            battle->actor_count = 0;

            battle->action_count = 0;

            battle->event_count = 0;

            battle->rng_state =
                0x9E3779B97F4A7C15ULL
                ^ (uint64_t)i;

            return i + 1;
        }
    }

    return 0;
}


/* ============================================================
 * GET BATTLE
 * ============================================================
 */

static MSBattle *ms_battle(
    uint32_t id
) {

    if (
        id == 0 ||
        id > MS_MAX_BATTLES
    ) {
        return 0;
    }

    MSBattle *battle =
        &battles[id - 1];

    if (!battle->active)
        return 0;

    return battle;
}


/* ============================================================
 * DESTROY
 * ============================================================
 */

__attribute__((export_name("mandstrike_destroy")))
void mandstrike_destroy(
    uint32_t id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return;

    battle->active = 0;
}


/* ============================================================
 * SEED
 * ============================================================
 */

__attribute__((export_name("mandstrike_seed")))
void mandstrike_seed(
    uint32_t id,
    uint64_t seed
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return;

    if (seed == 0)
        seed = 1;

    battle->rng_state =
        seed;
}


/* ============================================================
 * REGISTER ACTOR
 * ============================================================
 */

__attribute__((export_name("mandstrike_add_actor")))
int32_t mandstrike_add_actor(
    uint32_t id,
    uint32_t actor_id,
    uint32_t team,
    int32_t hp,
    int32_t attack,
    int32_t defense,
    int32_t speed,
    int32_t luck
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return -1;

    if (
        battle->actor_count >=
        MS_MAX_ACTORS
    ) {
        return -2;
    }

    MSActor *actor =
        &battle->actors[
            battle->actor_count++
        ];

    actor->id = actor_id;

    actor->team = team;

    actor->hp = hp;

    actor->max_hp = hp;

    actor->attack = attack;

    actor->defense = defense;

    actor->speed = speed;

    actor->luck = luck;

    actor->flags = 0;

    actor->actions = 2;

    actor->max_actions = 2;

    actor->status_flags =
        MS_STATUS_NONE;

    actor->intent_action = 0;

    actor->intent_target = 0;

    actor->intent_power = 0;

    actor->alive = 1;

    return 0;
}


/* ============================================================
 * REGISTER ACTION
 * ============================================================
 */

__attribute__((export_name("mandstrike_add_action")))
int32_t mandstrike_add_action(
    uint32_t id,
    uint32_t action_id,
    uint32_t type,
    int32_t power,
    int32_t accuracy,
    int32_t priority
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return -1;

    if (
        battle->action_count >=
        MS_MAX_ACTIONS
    ) {
        return -2;
    }

    MSAction *action =
        &battle->actions[
            battle->action_count++
        ];

    action->id =
        action_id;

    action->type =
        type;

    action->power =
        power;

    action->accuracy =
        accuracy;

    action->priority =
        priority;

    action->flags = 0;

    return 0;
}


/* ============================================================
 * DAMAGE
 * ============================================================
 */

static void ms_damage(
    MSBattle *battle,
    MSActor *source,
    MSActor *target,
    MSAction *action
) {

    if (
        !source ||
        !target ||
        !action
    ) {
        return;
    }

    if (!target->alive)
        return;


    /*
     * Accuracy
     *
     * Luck slightly modifies the roll.
     */

    uint32_t roll =
        ms_random(
            battle,
            100
        );


    int32_t accuracy =
        action->accuracy;


    accuracy +=
        source->luck;


    if (accuracy > 100)
        accuracy = 100;


    if (
        (int32_t)roll >=
        accuracy
    ) {

        ms_event(
            battle,
            MS_EVENT_MISS,
            source->id,
            target->id,
            0,
            0
        );

        return;
    }


    /*
     * Base damage
     */

    int32_t damage =
        source->attack +
        action->power;


    /*
     * Defense
     */

    damage -=
        target->defense;


    /*
     * Small variance.
     *
     * This is intentionally NOT
     * a fixed percentage.
     */

    int32_t variance =
        (int32_t)(
            ms_random(
                battle,
                11
            )
        ) - 5;


    damage +=
        variance;


    /*
     * Weakened
     */

    if (
        target->status_flags &
        MS_STATUS_WEAKENED
    ) {

        damage +=
            target->defense / 4;
    }


    /*
     * Guard
     */

    if (
        target->status_flags &
        MS_STATUS_GUARD
    ) {

        damage /= 2;
    }


    if (damage < 1)
        damage = 1;


    /*
     * Critical
     */

    uint32_t critical_roll =
        ms_random(
            battle,
            100
        );


    int32_t critical_chance =
        5 +
        source->luck;


    if (
        critical_roll <
        (uint32_t)critical_chance
    ) {

        damage =
            damage * 3 / 2;

        ms_event(
            battle,
            MS_EVENT_CRITICAL,
            source->id,
            target->id,
            damage,
            0
        );
    }


    target->hp -=
        damage;


    if (target->hp < 0)
        target->hp = 0;


    ms_event(
        battle,
        MS_EVENT_DAMAGE,
        source->id,
        target->id,
        damage,
        0
    );


    /*
     * Stagger chance.
     */

    uint32_t stagger_roll =
        ms_random(
            battle,
            100
        );


    if (
        stagger_roll < 12
    ) {

        target->status_flags |=
            MS_STATUS_STAGGER;


        ms_event(
            battle,
            MS_EVENT_STAGGER,
            source->id,
            target->id,
            0,
            0
        );
    }


    /*
     * Death
     */

    if (
        target->hp <= 0
    ) {

        target->alive = 0;

        target->actions = 0;

        ms_event(
            battle,
            MS_EVENT_DEATH,
            source->id,
            target->id,
            0,
            0
        );
    }
}


/* ============================================================
 * HEAL
 * ============================================================
 */

static void ms_heal(
    MSBattle *battle,
    MSActor *source,
    MSActor *target,
    MSAction *action
) {

    if (!target->alive)
        return;

    int32_t amount =
        source->attack +
        action->power;


    amount +=
        (int32_t)
        ms_random(
            battle,
            7
        );


    int32_t before =
        target->hp;


    target->hp +=
        amount;


    if (
        target->hp >
        target->max_hp
    ) {

        target->hp =
            target->max_hp;
    }


    amount =
        target->hp -
        before;


    ms_event(
        battle,
        MS_EVENT_HEAL,
        source->id,
        target->id,
        amount,
        0
    );
}


/* ============================================================
 * BREAK
 * ============================================================
 */

static void ms_break(
    MSBattle *battle,
    MSActor *source,
    MSActor *target
) {

    if (!target)
        return;


    target->intent_action = 0;

    target->intent_target = 0;

    target->intent_power = 0;


    target->status_flags &=
        ~MS_STATUS_CHARGING;


    ms_event(
        battle,
        MS_EVENT_BREAK,
        source->id,
        target->id,
        0,
        0
    );
}


/* ============================================================
 * EXECUTE ACTION
 * ============================================================
 */

static void ms_execute(
    MSBattle *battle,
    MSCommand *command
) {

    MSActor *source =
        ms_actor(
            battle,
            command->actor_id
        );

    MSActor *target =
        ms_actor(
            battle,
            command->target_id
        );

    MSAction *action =
        ms_action(
            battle,
            command->action_id
        );


    if (
        !source ||
        !action
    ) {
        return;
    }


    if (!source->alive)
        return;


    if (
        source->actions == 0
    ) {
        return;
    }


    source->actions--;


    ms_event(
        battle,
        MS_EVENT_ACTION_START,
        source->id,
        target
            ? target->id
            : 0,
        action->id,
        0
    );


    switch (
        action->type
    ) {

        case MS_ACTION_ATTACK:

            ms_damage(
                battle,
                source,
                target,
                action
            );

            break;


        case MS_ACTION_GUARD:

            source->status_flags |=
                MS_STATUS_GUARD;

            break;


        case MS_ACTION_HEAL:

            ms_heal(
                battle,
                source,
                target,
                action
            );

            break;


        case MS_ACTION_BREAK:

            ms_break(
                battle,
                source,
                target
            );

            break;


        case MS_ACTION_SPECIAL:

            /*
             * Special currently behaves
             * like a high-power attack.
             *
             * Future versions can make
             * this data-driven.
             */

            ms_damage(
                battle,
                source,
                target,
                action
            );

            break;
    }
}


/* ============================================================
 * COMMAND
 * ============================================================
 */

__attribute__((export_name("mandstrike_command")))
int32_t mandstrike_command(
    uint32_t id,
    uint32_t actor_id,
    uint32_t action_id,
    uint32_t target_id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return -1;


    if (
        battle->phase !=
        MS_PHASE_PLAYER
    ) {
        return -2;
    }


    MSCommand command;

    command.actor_id =
        actor_id;

    command.action_id =
        action_id;

    command.target_id =
        target_id;


    ms_execute(
        battle,
        &command
    );


    return 0;
}


/* ============================================================
 * ALL PLAYER ACTIONS SPENT
 * ============================================================
 */

static uint32_t
ms_players_done(
    MSBattle *battle
) {

    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        MSActor *actor =
            &battle->actors[i];

        if (
            actor->team ==
            MS_PLAYER &&
            actor->alive &&
            actor->actions > 0
        ) {

            return 0;
        }
    }

    return 1;
}


/* ============================================================
 * ENEMY AI
 * ============================================================
 *
 * Intentionally weighted and noisy.
 *
 * The AI doesn't always select the
 * mathematically optimal action.
 * ============================================================
 */

static MSActor *
ms_find_player(
    MSBattle *battle
) {

    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        MSActor *actor =
            &battle->actors[i];

        if (
            actor->team ==
            MS_PLAYER &&
            actor->alive
        ) {

            return actor;
        }
    }

    return 0;
}


static void ms_enemy_ai(
    MSBattle *battle,
    MSActor *enemy
) {

    MSActor *target =
        ms_find_player(
            battle
        );

    if (!target)
        return;


    /*
     * Health affects decision.
     */

    uint32_t roll =
        ms_random(
            battle,
            100
        );


    /*
     * Low HP:
     * occasionally guard.
     */

    if (
        enemy->hp <
        enemy->max_hp / 3
    ) {

        if (roll < 35) {

            enemy->intent_action =
                2;

            enemy->intent_target =
                target->id;

            enemy->intent_power = 0;

            return;
        }
    }


    /*
     * Sometimes charge.
     */

    if (roll < 15) {

        enemy->status_flags |=
            MS_STATUS_CHARGING;

        enemy->intent_action =
            1;

        enemy->intent_target =
            target->id;

        enemy->intent_power =
            20;

        return;
    }


    /*
     * Normal attack.
     */

    enemy->intent_action =
        1;

    enemy->intent_target =
        target->id;

    enemy->intent_power =
        10;
}


/* ============================================================
 * ENEMY RESOLUTION
 * ============================================================
 */

static void ms_enemy_turn(
    MSBattle *battle
) {

    battle->phase =
        MS_PHASE_ENEMY;


    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        MSActor *enemy =
            &battle->actors[i];


        if (
            enemy->team !=
            MS_ENEMY
        ) {
            continue;
        }


        if (!enemy->alive)
            continue;


        ms_enemy_ai(
            battle,
            enemy
        );


        /*
         * Resolve intent.
         */

        if (
            enemy->intent_action ==
            1
        ) {

            MSCommand command;

            command.actor_id =
                enemy->id;

            command.action_id =
                1;

            command.target_id =
                enemy->intent_target;


            ms_execute(
                battle,
                &command
            );

        } else if (
            enemy->intent_action ==
            2
        ) {

            enemy->status_flags |=
                MS_STATUS_GUARD;
        }


        enemy->intent_action = 0;
        enemy->intent_target = 0;
        enemy->intent_power = 0;


        if (
            !ms_find_player(
                battle
            )
        ) {

            break;
        }
    }
}


/* ============================================================
 * RESET TURN
 * ============================================================
 */

static void ms_next_turn(
    MSBattle *battle
) {

    battle->turn++;


    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        MSActor *actor =
            &battle->actors[i];


        if (!actor->alive)
            continue;


        actor->actions =
            actor->max_actions;


        actor->status_flags &=
            ~MS_STATUS_GUARD;


        actor->status_flags &=
            ~MS_STATUS_STAGGER;
    }


    battle->event_count = 0;

    battle->phase =
        MS_PHASE_PLAYER;
}


/* ============================================================
 * CHECK WINNER
 * ============================================================
 */

static uint32_t
ms_check_winner(
    MSBattle *battle
) {

    uint32_t players = 0;
    uint32_t enemies = 0;


    for (
        uint32_t i = 0;
        i < battle->actor_count;
        i++
    ) {

        MSActor *actor =
            &battle->actors[i];


        if (!actor->alive)
            continue;


        if (
            actor->team ==
            MS_PLAYER
        ) {

            players++;

        } else if (
            actor->team ==
            MS_ENEMY
        ) {

            enemies++;
        }
    }


    if (
        players == 0
    ) {

        battle->winner =
            MS_ENEMY;

        return 1;
    }


    if (
        enemies == 0
    ) {

        battle->winner =
            MS_PLAYER;

        return 1;
    }


    return 0;
}


/* ============================================================
 * STEP
 * ============================================================
 */

__attribute__((export_name("mandstrike_step")))
int32_t mandstrike_step(
    uint32_t id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return -1;


    if (
        battle->phase ==
        MS_PHASE_END
    ) {
        return 1;
    }


    if (
        ms_check_winner(
            battle
        )
    ) {

        battle->phase =
            MS_PHASE_END;

        return 1;
    }


    if (
        battle->phase ==
        MS_PHASE_PLAYER
    ) {

        if (
            ms_players_done(
                battle
            )
        ) {

            ms_enemy_turn(
                battle
            );


            if (
                ms_check_winner(
                    battle
                )
            ) {

                battle->phase =
                    MS_PHASE_END;

                return 1;
            }


            ms_event(
                battle,
                MS_EVENT_TURN_END,
                0,
                0,
                battle->turn,
                0
            );


            ms_next_turn(
                battle
            );
        }
    }


    return 0;
}


/* ============================================================
 * GET STATE
 * ============================================================
 */

__attribute__((export_name("mandstrike_get_state")))
uint32_t mandstrike_get_state(
    uint32_t id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return 0;

    return (
        uint32_t)(
            (uintptr_t)battle
        );
}


/* ============================================================
 * GET STATE SIZE
 * ============================================================
 */

__attribute__((export_name("mandstrike_get_state_size")))
uint32_t mandstrike_get_state_size(void) {

    return sizeof(
        MSBattle
    );
}


/* ============================================================
 * GET EVENTS
 * ============================================================
 */

__attribute__((export_name("mandstrike_get_events")))
uint32_t mandstrike_get_events(
    uint32_t id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return 0;

    return (
        uint32_t)(
            (uintptr_t)
            battle->events
        );
}


/* ============================================================
 * GET EVENT COUNT
 * ============================================================
 */

__attribute__((export_name("mandstrike_get_event_count")))
uint32_t mandstrike_get_event_count(
    uint32_t id
) {

    MSBattle *battle =
        ms_battle(id);

    if (!battle)
        return 0;

    return battle->event_count;
}
