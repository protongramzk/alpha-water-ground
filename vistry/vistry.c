#define WASM_EXPORT __attribute__((visibility("default")))

#define MAX_VARIABLES 128
#define MAX_NODES 256
#define MAX_CHOICES 8

// --- STRUCTS ---

typedef struct {
    unsigned int id;
    int value;
} VistryVariable;

typedef struct {
    unsigned int id;
    unsigned int type; // 1: dialogue, 2: choice, 3: set, 4: condition, 5: jump, 6: end
    unsigned int next_node;
    unsigned int alt_node; // dipake buat jump/condition false
} VistryNode;

typedef struct {
    unsigned int variable_id;
    unsigned int op; // 0: ==, 1: !=, 2: >, 3: >=, 4: <, 5: <=
    int target_value;
} VistryCondition;

typedef struct {
    unsigned int active_node_id;
    unsigned int var_count;
    VistryVariable variables[MAX_VARIABLES];
} VistryEngineState;

// --- GLOBAL STORAGE ---

static VistryEngineState g_engine;
static VistryNode g_nodes[MAX_NODES];
static unsigned int g_node_count = 0;

// --- WASM EXPORTS ---

WASM_EXPORT
void vistry_init(void) {
    g_engine.active_node_id = 0;
    g_engine.var_count = 0;
    g_node_count = 0;
}

WASM_EXPORT
void vistry_set_variable(unsigned int id, int value) {
    for (unsigned int i = 0; i < g_engine.var_count; i++) {
        if (g_engine.variables[i].id == id) {
            g_engine.variables[i].value = value;
            return;
        }
    }
    if (g_engine.var_count < MAX_VARIABLES) {
        g_engine.variables[g_engine.var_count].id = id;
        g_engine.variables[g_engine.var_count].value = value;
        g_engine.var_count++;
    }
}

WASM_EXPORT
int vistry_get_variable(unsigned int id, int fallback) {
    for (unsigned int i = 0; i < g_engine.var_count; i++) {
        if (g_engine.variables[i].id == id) {
            return g_engine.variables[i].value;
        }
    }
    return fallback;
}

WASM_EXPORT
int vistry_evaluate_condition(unsigned int variable_id, unsigned int op, int value) {
    int actual = vistry_get_variable(variable_id, 0);
    switch (op) {
        case 0: return actual == value;
        case 1: return actual != value;
        case 2: return actual > value;
        case 3: return actual >= value;
        case 4: return actual < value;
        case 5: return actual <= value;
        default: return 0;
    }
}

WASM_EXPORT
void vistry_add_node(unsigned int id, unsigned int type, unsigned int next_node, unsigned int alt_node) {
    if (g_node_count < MAX_NODES) {
        g_nodes[g_node_count].id = id;
        g_nodes[g_node_count].type = type;
        g_nodes[g_node_count].next_node = next_node;
        g_nodes[g_node_count].alt_node = alt_node;
        g_node_count++;
    }
}

WASM_EXPORT
unsigned int vistry_resolve_next(unsigned int node_id, unsigned int condition_result) {
    for (unsigned int i = 0; i < g_node_count; i++) {
        if (g_nodes[i].id == node_id) {
            if (g_nodes[i].type == 4) { // Condition Node
                return condition_result ? g_nodes[i].next_node : g_nodes[i].alt_node;
            }
            return g_nodes[i].next_node;
        }
    }
    return 0;
}

WASM_EXPORT
VistryEngineState* vistry_get_state(void) {
    return &g_engine;
}

