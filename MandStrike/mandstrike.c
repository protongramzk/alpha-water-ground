#define WASM_EXPORT __attribute__((visibility("default")))

#define MAX_ACTORS 16
#define MAX_EVENTS 64

// --- STRUCTS ---

typedef struct {
    unsigned int id;
    unsigned int team;
    int hp;
    int max_hp;
    int attack;
    int defense;
    int speed;
    int luck;
    unsigned int flags;
    unsigned int actions;
    unsigned int max_actions;
    unsigned int status_flags;
    unsigned int intent_action;
    unsigned int intent_target;
    int intent_power;
    unsigned int alive;
} MSActor;

typedef struct {
    unsigned int type;
    unsigned int source;
    unsigned int target;
    int value;
    unsigned int flags;
} MSEvent;

typedef struct {
    unsigned int active;
    unsigned int id;
    unsigned int turn;
    unsigned int phase; // 0: player, 1: enemy, 2: end
    unsigned int winner; // 0: none, 1: actors, 2: enemies
    unsigned int actor_count;
    unsigned long long rng_state;
    MSActor actors[MAX_ACTORS];
} MSBattle;

// --- GLOBAL STORAGE ---

static MSBattle g_battle;
static MSEvent g_events[MAX_EVENTS];
static unsigned int g_event_count = 0;

// --- HELPER RNG (Xorshift64) ---

static unsigned long long xorshift64(unsigned long long *state) {
    unsigned long long x = *state;
    x ^= x << 13;
    x ^= x >> 7;
    x ^= x << 17;
    return *state = x;
}

static void push_event(unsigned int type, unsigned int source, unsigned int target, int value, unsigned int flags) {
    if (g_event_count < MAX_EVENTS) {
        g_events[g_event_count].type = type;
        g_events[g_event_count].source = source;
        g_events[g_event_count].target = target;
        g_events[g_event_count].value = value;
        g_events[g_event_count].flags = flags;
        g_event_count++;
    }
}

// --- WASM EXPORTS ---

WASM_EXPORT
unsigned int mandstrike_create(void) {
    g_battle.active = 1;
    g_battle.id = 1;
    g_battle.turn = 1;
    g_battle.phase = 0;
    g_battle.winner = 0;
    g_battle.actor_count = 0;
    g_battle.rng_state = 88172645463325252LL;
    g_event_count = 0;
    return g_battle.id;
}

WASM_EXPORT
void mandstrike_seed(unsigned int id, unsigned long long seed) {
    if (g_battle.id == id) {
        g_battle.rng_state = seed ? seed : 88172645463325252LL;
    }
}

WASM_EXPORT
void mandstrike_destroy(unsigned int id) {
    if (g_battle.id == id) {
        g_battle.active = 0;
    }
}

WASM_EXPORT
int mandstrike_add_actor(unsigned int battle_id, unsigned int id, unsigned int team, int hp, int attack, int defense, int speed, int luck) {
    if (g_battle.id != battle_id || g_battle.actor_count >= MAX_ACTORS) return -1;

    MSActor *a = &g_battle.actors[g_battle.actor_count++];
    a->id = id;
    a->team = team;
    a->hp = hp;
    a->max_hp = hp;
    a->attack = attack;
    a->defense = defense;
    a->speed = speed;
    a->luck = luck;
    a->flags = 0;
    a->actions = 2;
    a->max_actions = 2;
    a->status_flags = 0;
    a->intent_action = 0;
    a->intent_target = 0;
    a->intent_power = 0;
    a->alive = 1;

    return 0;
}

WASM_EXPORT
int mandstrike_command(unsigned int battle_id, unsigned int actor_id, unsigned int action_type, unsigned int target_id) {
    if (g_battle.id != battle_id) return -1;
    
    MSActor *actor = 0;
    MSActor *target = 0;

    for (unsigned int i = 0; i < g_battle.actor_count; i++) {
        if (g_battle.actors[i].id == actor_id) actor = &g_battle.actors[i];
        if (g_battle.actors[i].id == target_id) target = &g_battle.actors[i];
    }

    if (!actor || actor->hp <= 0) return -2;

    g_event_count = 0; // Reset event log per command execution
    push_event(1, actor_id, target_id, action_type, 0); // action_start

    // Action Type: 1 = Attack, 2 = Guard, 3 = Heal
    if (action_type == 1 && target) {
        int dmg = actor->attack - target->defense;
        if (dmg < 1) dmg = 1;
        if (target->flags & 1) dmg /= 2; // Guard flag

        target->hp -= dmg;
        push_event(3, actor_id, target_id, dmg, 0); // damage

        if (target->hp <= 0) {
            target->hp = 0;
            target->alive = 0;
            push_event(10, actor_id, target_id, 0, 0); // death
        }
    } else if (action_type == 2) {
        actor->flags |= 1; // Guard flag ON
    } else if (action_type == 3 && target) {
        int heal = actor->attack;
        target->hp += heal;
        if (target->hp > target->max_hp) target->hp = target->max_hp;
        push_event(4, actor_id, target_id, heal, 0); // heal
    }

    return 0;
}

WASM_EXPORT
int mandstrike_step(unsigned int battle_id) {
    if (g_battle.id != battle_id) return -1;

    // Check Win/Loss Condition
    unsigned int player_alive = 0, enemy_alive = 0;
    for (unsigned int i = 0; i < g_battle.actor_count; i++) {
        if (g_battle.actors[i].alive) {
            if (g_battle.actors[i].team == 0) player_alive++;
            else enemy_alive++;
        }
    }

    if (player_alive == 0) {
        g_battle.winner = 2; // Enemies win
        g_battle.phase = 2;
    } else if (enemy_alive == 0) {
        g_battle.winner = 1; // Players win
        g_battle.phase = 2;
    }

    return 0;
}

WASM_EXPORT
MSBattle* mandstrike_get_state(unsigned int battle_id) {
    if (g_battle.id != battle_id) return 0;
    return &g_battle;
}

WASM_EXPORT
MSEvent* mandstrike_get_events(unsigned int battle_id) {
    return g_events;
}

WASM_EXPORT
unsigned int mandstrike_get_event_count(unsigned int battle_id) {
    return g_event_count;
}

