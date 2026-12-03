/**
 * THE CREDENTIAL FILE — where it is, what it holds, and the read and write of it.
 *
 * One file because the V1/V2 FORMAT is one reason to change: the loader and the
 * writer both branch on `parsed.profiles`, and a format change that moved one
 * without the other would write a shape the next read cannot find. Which PROFILE
 * either half is acting on is the one question above both of them, and it lives
 * in `./config-profile-name`.
 *
 * ⚠️ MODULE-LOAD TIMING IS LOAD-BEARING. `CONFIG_FILE` resolves once, from
 * `os.homedir()`, at module load — so several suites move `HOME` in a
 * `vi.hoisted` block before importing `./config`. Importing that index still
 * loads this leaf at the same instant, so the hoist keeps working.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { selectedProfileName } from "./config-profile-name";
import { warnIfLoosePermissions, writeSecretFile } from "./secret-file";

const CONFIG_DIR = path.join(os.homedir(), ".nexus-mcp");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");

export interface NexusMcpConfig {
  apiKey?: string;
  baseUrl?: string;
  /**
   * The organization the profile acts on, stored by `nexus auth use-org`.
   *
   * Only meaningful for an org-unbound token (`nxs_p_`, `nxs_o_`), which carries
   * no organization of its own — the one it acts on is whichever the
   * `organization-id` header names. `resolveOrganization` in
   * `./config-organization` is what reads it.
   */
  orgId?: string;
}

/**
 * Load config from disk.
 * Supports both V1 (flat) and V2 (profiles) formats.
 * For V2, extracts the selected profile's credentials.
 *
 * ⚠️ THE FILE IS SHARED WITH `@agent-nexus/cli`, WHICH IS ALSO ITS WRITER. This
 * reader is deliberately the narrower one — it has no `--profile` flag and no
 * `.nexusrc` walk — but the two levels it CAN honour, `NEXUS_PROFILE` and the
 * active profile, must agree with the CLI's own precedence or the same config
 * file means two different things depending on which binary read it.
 *
 * 🚨 PREFER `nexus mcp serve`. It is this bridge on the CLI's full resolution —
 * `--profile`, `NEXUS_PROFILE`, `.nexusrc`, the active profile — with no second
 * login and no second credential store (NEX-3022). This package remains for
 * hosts already configured against it.
 */
export function loadConfig(): NexusMcpConfig {
  try {
    const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
    // The file holds an API key in plaintext. A loose mode found HERE is a past
    // exposure the write path's chmod cannot undo, so it is said out loud once.
    warnIfLoosePermissions(CONFIG_FILE);
    const parsed = JSON.parse(raw) as Record<string, unknown>;

    // V2 format: extract the selected profile
    if (parsed.profiles && typeof parsed.profiles === "object") {
      const activeName = selectedProfileName(parsed);
      const profiles = parsed.profiles as Record<
        string,
        { apiKey?: string; baseUrl?: string; orgId?: string }
      >;
      const profile = profiles[activeName];
      if (profile) {
        return { apiKey: profile.apiKey, baseUrl: profile.baseUrl, orgId: profile.orgId };
      }
      return {};
    }

    // V1 format: use as-is
    return parsed as NexusMcpConfig;
  } catch {
    return {};
  }
}

/**
 * Save config to disk.
 * If the config file is already V2, writes into the SELECTED profile — the same
 * one {@link loadConfig} read, never a second opinion about which that is; see
 * {@link selectedProfileName} for what the disagreement cost.
 * Otherwise writes the flat V1 format (CLI will migrate on next run).
 */
export function saveConfig(config: NexusMcpConfig): void {
  // Check if existing config is V2
  try {
    const raw = fs.readFileSync(CONFIG_FILE, "utf-8");
    const existing = JSON.parse(raw) as Record<string, unknown>;

    if (existing.profiles && typeof existing.profiles === "object") {
      // V2: write into the profile this process is ON, which is the profile the
      // caller's `loadConfig()` just read.
      const activeName = selectedProfileName(existing);
      const profiles = existing.profiles as Record<string, Record<string, unknown>>;
      profiles[activeName] = {
        ...(profiles[activeName] ?? {}),
        apiKey: config.apiKey,
        ...(config.baseUrl ? { baseUrl: config.baseUrl } : {})
      };
      writeSecretFile(CONFIG_FILE, JSON.stringify(existing, null, 2) + "\n");
      return;
    }
  } catch {
    // No existing config or parse error — write V1
  }

  // Write V1 format
  writeSecretFile(CONFIG_FILE, JSON.stringify(config, null, 2) + "\n");
}
