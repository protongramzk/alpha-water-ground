export class KuriWorld {
    static STORAGE_KEY = "kuriworld_progress_v1";

    constructor(options = {}) {
        this.storyData = options.story || null;
        this.currentNodeId = null;
        this.currentNode = null;
        this.listeners = new Map();

        // Engine references
        this.vistry = options.vistry || null;         // VistryEngine instance
        this.kuriMap = options.kuriMap || null;       // KuriMap instance
        this.mandStrike = options.mandStrike || null; // MandStrikeEngine instance

        // Helper callbacks / loaders
        this.mapLoader = options.mapLoader || null;   // async function(map_id) => { image, data }
        this.storageKey = options.storageKey || KuriWorld.STORAGE_KEY;

        this.running = false;
    }

    /* =========================================================
     * EVENT EMITTER
     * ========================================================= */

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
        return () => this.off(event, callback);
    }

    off(event, callback) {
        this.listeners.get(event)?.delete(callback);
    }

    emit(event, ...args) {
        const listeners = this.listeners.get(event);
        if (listeners) {
            for (const cb of listeners) {
                cb(...args);
            }
        }
    }

    /* =========================================================
     * STORY MANAGEMENT
     * ========================================================= */

    loadStory(storyData) {
        if (!storyData || typeof storyData !== "object" || !storyData.nodes) {
            throw new Error("Invalid story data: Must contain 'nodes' object.");
        }
        this.storyData = storyData;
        return this;
    }

    start(startNodeId = null) {
        if (!this.storyData) {
            throw new Error("Cannot start KuriWorld without story data.");
        }

        const nodeId = startNodeId || this.storyData.start_node_id;
        if (!nodeId || !this.storyData.nodes[nodeId]) {
            throw new Error(`Start node "${nodeId}" not found in story.`);
        }

        this.running = true;
        this.goto(nodeId);
        return this;
    }

    goto(nodeId) {
        if (!this.running) return;

        const node = this.storyData.nodes[nodeId];
        if (!node) {
            throw new Error(`Story node "${nodeId}" not found.`);
        }

        this.currentNodeId = nodeId;
        this.currentNode = node;
        this.saveProgress();

        this.emit("nodeEnter", { nodeId, node });

        switch (node.type) {
            case "story":
                this.handleStoryNode(node);
                break;
            case "map":
                this.handleMapNode(node);
                break;
            case "battle":
                this.handleBattleNode(node);
                break;
            case "end":
                this.handleEndNode(node);
                break;
            default:
                throw new Error(`Unknown node type: ${node.type}`);
        }
    }

    /* =========================================================
     * NODE HANDLERS
     * ========================================================= */

    handleStoryNode(node) {
        this.emit("storyStart", node);

        if (this.vistry) {
            // Update Vistry story if custom story is specified on the node
            if (node.vistryStory) {
                this.vistry.story = node.vistryStory;
            }

            if (this._vistryEndCleanup) {
                this._vistryEndCleanup();
                this._vistryEndCleanup = null;
            }

            this._vistryEndCleanup = this.vistry.on("end", () => {
                if (this._vistryEndCleanup) {
                    this._vistryEndCleanup();
                    this._vistryEndCleanup = null;
                }
                this.emit("storyEnd", node);

                if (node.next_node_id) {
                    this.goto(node.next_node_id);
                }
            });

            const startNode = node.start_dialogue_id || node.vistry_start_node || "start";
            this.vistry.start(startNode);
        } else {
            // Passthrough if no Vistry instance attached
            this.emit("storyEnd", node);
            if (node.next_node_id) {
                this.goto(node.next_node_id);
            }
        }
    }

    async handleMapNode(node) {
        this.emit("mapOpen", node);

        if (this.kuriMap) {
            if (this.mapLoader) {
                try {
                    const loadedMap = await this.mapLoader(node.map_id);
                    if (loadedMap) {
                        if (loadedMap.image) this.kuriMap.setImage(loadedMap.image);
                        if (loadedMap.data) this.kuriMap.setData(loadedMap.data);
                    }
                } catch (err) {
                    console.error(`[KuriWorld] Error loading map ${node.map_id}:`, err);
                }
            }

            this.kuriMap.onOk((selectedPlace) => {
                this.handlePlaceSelected(node, selectedPlace);
            });

            if (!this.kuriMap.mounted) {
                this.kuriMap.mount();
            } else {
                this.kuriMap.select(0);
            }
        }
    }

    handlePlaceSelected(mapNode, place) {
        this.emit("placeSelected", { mapNode, place });

        if (mapNode.routes && mapNode.routes[place.id]) {
            const nextNodeId = mapNode.routes[place.id];
            this.goto(nextNodeId);
        } else if (mapNode.next_node_id) {
            this.goto(mapNode.next_node_id);
        }
    }

    handleBattleNode(node) {
        this.emit("battleStart", node);

        if (this.mandStrike) {
            if (Array.isArray(node.actions)) {
                for (const action of node.actions) {
                    this.mandStrike.registerAction(action);
                }
            }

            if (this._mandStrikeEndCleanup) {
                this._mandStrikeEndCleanup();
                this._mandStrikeEndCleanup = null;
            }

            this._mandStrikeEndCleanup = this.mandStrike.on("battleEnd", (winner, state) => {
                if (this._mandStrikeEndCleanup) {
                    this._mandStrikeEndCleanup();
                    this._mandStrikeEndCleanup = null;
                }
                this.emit("battleEnd", { winner, state, node });

                if (winner === "actors") {
                    if (node.win_node_id) {
                        this.goto(node.win_node_id);
                    }
                } else {
                    if (node.lose_node_id) {
                        this.goto(node.lose_node_id);
                    }
                }
            });

            const actors = node.actors || node.battleData?.actors || [];
            const enemies = node.enemies || node.battleData?.enemies || [];

            this.mandStrike.start({ actors, enemies });
        }
    }

    handleEndNode(node) {
        this.running = false;
        this.emit("end", node);
    }

    /* =========================================================
     * LOCALSTORAGE PROGRESS
     * ========================================================= */

    saveProgress() {
        try {
            if (typeof localStorage !== "undefined") {
                const progress = {
                    currentNodeId: this.currentNodeId,
                    timestamp: Date.now()
                };
                localStorage.setItem(this.storageKey, JSON.stringify(progress));
            }
        } catch (e) {
            console.warn("[KuriWorld] Unable to save progress to localStorage:", e);
        }
    }

    loadProgress() {
        try {
            if (typeof localStorage !== "undefined") {
                const raw = localStorage.getItem(this.storageKey);
                if (raw) {
                    const data = JSON.parse(raw);
                    if (data.currentNodeId && this.storyData?.nodes[data.currentNodeId]) {
                        return data.currentNodeId;
                    }
                }
            }
        } catch (e) {
            console.warn("[KuriWorld] Unable to load progress from localStorage:", e);
        }
        return null;
    }

    clearProgress() {
        try {
            if (typeof localStorage !== "undefined") {
                localStorage.removeItem(this.storageKey);
            }
        } catch (e) {
            console.warn("[KuriWorld] Unable to clear progress from localStorage:", e);
        }
    }
}
