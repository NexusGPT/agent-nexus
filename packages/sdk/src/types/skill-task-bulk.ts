import type { ModelConfig, TextModelProvider } from "./common";

/**
 * Body for `client.skills.bulkUpdateTaskModelConfig()` — point several AI tasks at one model.
 *
 * The model fields follow `updateTask`'s rules, task by task: sending the switch without
 * `customModelId` detaches a custom model a task had, and a level the new model does not
 * offer is refused for that task alone.
 */
export interface BulkUpdateTaskModelConfigBody {
  /** 1 to 100 AI task ids. A repeated id is updated once. */
  taskIds: string[];
  modelName: string;
  modelProvider: TextModelProvider;
  /** Attach this custom model (BYOM) to every task named. */
  customModelId?: string;
  temperature?: number;
  /** Omitted, each task's level is cleared by the provider switch, as in `updateTask`. */
  reasoningLevel?: ModelConfig["reasoningLevel"];
}

/** One task the bulk call left as it was, with the code a single `updateTask` would answer. */
export interface BulkTaskModelConfigFailure {
  taskId: string;
  code: string;
  message: string;
}

/**
 * Response from `client.skills.bulkUpdateTaskModelConfig()`. Every named task is in exactly
 * one list, in the order first named.
 */
export interface BulkUpdateTaskModelConfigResult {
  /** Tasks now on the new model. */
  updated: string[];
  /** Tasks left as they were, and why. */
  failed: BulkTaskModelConfigFailure[];
}
