import type { ExecutionSettings, UpdateExecutionSettingsBody } from "../types/execution-guard";
import { V1ExecutionGuard } from "../v1/resources.generated";
import { BaseResource } from "./base-resource";

/**
 * The organization's AI kill switch. Reading it needs `execution_guard:read`; switching it needs
 * `execution_guard:write` AND an org-admin key, as the console reserves it to an admin.
 */
export class ExecutionGuardResource extends BaseResource {
  /** The generated v1 client this resource delegates to — the one implementation of each call. */
  private readonly v1 = new V1ExecutionGuard(this.http);

  /** Whether AI execution is currently switched on for the organization. */
  async get(): Promise<ExecutionSettings> {
    return this.v1.executionGuardGet();
  }

  /** Switch every model call the organization makes off (`enabled: false`) or back on. */
  async update(body: UpdateExecutionSettingsBody): Promise<ExecutionSettings> {
    return this.v1.executionGuardUpdate(body);
  }
}
