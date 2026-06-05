import type { Linter } from "eslint";
import { config as tseslintConfig } from "typescript-eslint";

/**
 * Utility function to make it easy to strictly type your "Flat" config file.
 *
 * An alias to {@link tseslintConfig}. See its docs for more info.
 */
export const config = tseslintConfig;

/**
 * Creates a shallow copy of the provided rule {@link value} if it is an error
 * and converts it to a a warning if. Otherwise returns the original value.
 */
export function convertLinterRuleErrorToWarning<Options extends unknown[]>(
  value: Linter.RuleEntry<Options>,
): Linter.RuleEntry<Options> {
  // "rule": "error" => "rule": "warn"
  if (typeof value === "string") {
    if (value === "error") return "warn";
    return value;
  }

  // "rule": 2 => "rule": 1
  if (typeof value === "number") {
    if (value === 2) return 1;
    return value;
  }

  if (Array.isArray(value)) {
    const [severity, ...rest] = value;

    // "rule": ["error", ...] => "rule": ["warn", ...]
    if (severity === "error") return ["warn", ...rest];
    // "rule": [2, ...] => "rule": [1, ...]
    if (severity === 2) return [1, ...rest];

    return value;
  }

  // Exhaustiveness check to ensure all possible RuleEntry types are handled.
  value satisfies never;

  // Unknown shapes are returned as-is.
  return value;
}

// Some plugins (like typescript-eslint) seem to add more properties
// to the config type. We only care about linter configs that have a rules
// property in them.
interface LinterConfig {
  rules?: Partial<Record<string, Linter.RuleEntry | undefined>> | undefined
}

/**
 * Creates a shallow copy of the provided {@link configs}
 * with all errors converted to warnings.
 * @param config The configuration
 */
export function convertLinterConfigsRulesErrorsToWarnings<T extends LinterConfig[]>(
  ...configs: T
): T {
  return configs.map(convertLinterConfigRulesErrorsToWarnings) as T;
}

/**
 * Creates a shallow copy of the provided {@link config}
 * with all errors converted to warnings.
 * @param config The configuration
 */
export function convertLinterConfigRulesErrorsToWarnings<T extends LinterConfig>(
  config: T,
): T {
  if (!config.rules) return config;

  return {
    ...config,
    rules: mapObjectValues(config.rules, (_rule, value) =>
      value ? convertLinterRuleErrorToWarning(value) : value,
    ),
  };
}


/**
 * Maps an object's properties by running the given callback function
 * for each property, and uses the returned value for the property's value.
 *
 * Equivalent to using {@link Object.fromEntries} and {@link Object.entries},
 * except this preserves types.
 */
function mapObjectValues<
  T extends Record<string, unknown>,
  U extends Record<keyof T, unknown>,
>(obj: T, callback: <K extends keyof T>(key: K, value: T[K]) => U[K]): U {
  const entries = Object.entries(obj) as [keyof T, T[keyof T]][];

  return Object.fromEntries(
    entries.map(([key, value]) => [key, callback(key, value)]),
  ) as U;
}
