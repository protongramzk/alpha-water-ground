import { VistryState } from "./VistryState.js";
import { VistryStory } from "./VistryStory.js";
import { VistryCondition } from "./VistryCondition.js";

export class VistryEngine {
    constructor({
        story,
        state = new VistryState(),
        visual
    }) {
        if (!(story instanceof VistryStory)) {
            throw new TypeError(
                "story must be a VistryStory"
            );
        }

        this.story = story;
        this.state = state;
        this.visual = visual;

        this.running = false;
        this.currentNode = null;

        this.listeners = new Map();
    }

    start(nodeId) {
        this.running = true;

        this.goto(nodeId);

        return this;
    }

    goto(nodeId) {
        const node = this.story.get(nodeId);

        this.currentNode = node;
        this.state.currentNode = node.id;

        this.emit("nodeEnter", node);

        this.processNode(node);

        return node;
    }

    processNode(node) {
        switch (node.type) {
            case "dialogue":
                this.processDialogue(node);
                break;

            case "choice":
                this.processChoice(node);
                break;

            case "set":
                this.processSet(node);
                break;

            case "condition":
                this.processCondition(node);
                break;

            case "jump":
                this.goto(node.target);
                break;

            case "end":
                this.stop();
                break;

            default:
                throw new Error(
                    `Unknown node type: ${node.type}`
                );
        }

        this.render();
    }

    processDialogue(node) {
        if (node.background) {
            this.state.setBackground(
                node.background
            );
        }

        if (node.characters) {
            for (const [side, character]
                of Object.entries(node.characters)) {

                this.state.setCharacter(
                    side,
                    character
                );
            }
        }

        if (node.font) {
            this.state.setFont(node.font);
        }

        this.state.setDialogue(
            node.speaker ?? null,
            node.text ?? ""
        );

        this.state.choices = [];
    }

    processChoice(node) {
        this.state.setDialogue(
            node.speaker ?? null,
            node.text ?? ""
        );

        this.state.choices =
            (node.choices ?? [])
                .filter(choice => {
                    if (!choice.condition) {
                        return true;
                    }

                    return VistryCondition.evaluate(
                        choice.condition,
                        this.state
                    );
                });
    }

    processSet(node) {
        if (node.values) {
            for (
                const [name, value]
                of Object.entries(node.values)
            ) {
                this.state.setVariable(
                    name,
                    value
                );
            }
        }

        if (node.next) {
            this.goto(node.next);
        }
    }

    processCondition(node) {
        const result =
            VistryCondition.evaluate(
                node.condition,
                this.state
            );

        this.goto(
            result
                ? node.true
                : node.false
        );
    }

    next() {
        if (!this.currentNode) {
            return;
        }

        if (this.currentNode.type === "choice") {
            return;
        }

        const next =
            this.story.resolveNext(
                this.currentNode,
                this.state
            );

        if (!next) {
            this.stop();
            return;
        }

        this.emit(
            "nodeExit",
            this.currentNode
        );

        this.goto(next);
    }

    choose(index) {
        if (
            !this.currentNode ||
            this.currentNode.type !== "choice"
        ) {
            return;
        }

        const choices = this.state.choices;
        const choice = choices[index];

        if (!choice) {
            throw new RangeError(
                `Invalid choice index: ${index}`
            );
        }

        this.emit(
            "choiceSelected",
            choice,
            index
        );

        if (choice.set) {
            for (
                const [name, value]
                of Object.entries(choice.set)
            ) {
                this.state.setVariable(
                    name,
                    value
                );
            }
        }

        this.goto(choice.target);
    }

    setVariable(name, value) {
        this.state.setVariable(
            name,
            value
        );

        this.emit(
            "variableChanged",
            name,
            value
        );
    }

    getVariable(name, fallback) {
        return this.state.getVariable(
            name,
            fallback
        );
    }

    evaluate(condition) {
        return VistryCondition.evaluate(
            condition,
            this.state
        );
    }

    render() {
        if (this.visual) {
            this.visual.render(
                this.state
            );
        }

        this.emit(
            "render",
            this.state
        );
    }

    stop() {
        this.running = false;

        this.emit(
            "end",
            this.currentNode
        );
    }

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

        if (!listeners) return;

        for (const callback of listeners) {
            callback(...args);
        }
    }
}
