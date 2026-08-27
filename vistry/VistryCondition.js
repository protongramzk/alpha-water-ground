export class VistryCondition {
    static evaluate(condition, state) {
        if (!condition) {
            return true;
        }

        if (condition.all) {
            return condition.all.every(
                c => this.evaluate(c, state)
            );
        }

        if (condition.any) {
            return condition.any.some(
                c => this.evaluate(c, state)
            );
        }

        if (condition.not) {
            return !this.evaluate(condition.not, state);
        }

        const {
            variable,
            operator,
            value
        } = condition;

        const actual = state.getVariable(variable);

        return this.compare(actual, operator, value);
    }

    static compare(actual, operator, expected) {
        switch (operator) {
            case "==":
                return actual == expected;

            case "===":
                return actual === expected;

            case "!=":
                return actual != expected;

            case "!==":
                return actual !== expected;

            case ">":
                return actual > expected;

            case ">=":
                return actual >= expected;

            case "<":
                return actual < expected;

            case "<=":
                return actual <= expected;

            case "contains":
                return actual?.includes?.(expected) ?? false;

            case "truthy":
                return Boolean(actual);

            case "falsy":
                return !actual;

            default:
                throw new Error(
                    `Unknown condition operator: ${operator}`
                );
        }
    }
}
