import { VistryCondition } from "./VistryCondition.js";

export class VistryStory {
    constructor(nodes = {}) {
        this.nodes = nodes;
    }

    add(id, node) {
        if (this.nodes[id]) {
            throw new Error(
                `Story node "${id}" already exists`
            );
        }

        this.nodes[id] = {
            id,
            ...node
        };

        return this;
    }

    get(id) {
        const node = this.nodes[id];

        if (!node) {
            throw new Error(
                `Story node "${id}" not found`
            );
        }

        return node;
    }

    resolveNext(node, state) {
        if (!node.next) {
            return null;
        }

        if (typeof node.next === "string") {
            return node.next;
        }

        if (Array.isArray(node.next)) {
            for (const branch of node.next) {
                if (
                    !branch.condition ||
                    VistryCondition.evaluate(
                        branch.condition,
                        state
                    )
                ) {
                    return branch.target;
                }
            }
        }

        return null;
    }
}
