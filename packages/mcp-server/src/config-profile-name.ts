/**
 * WHICH PROFILE THIS PROCESS IS ON. Read by BOTH the loader and the writer.
 *
 * ══════════════════════════════════════════════════════════════════════════════
 * 🚨 ONE FUNCTION, BECAUSE TWO ANSWERS MUTATE THE WRONG PROFILE IN SILENCE.
 * ══════════════════════════════════════════════════════════════════════════════
 *
 * `loadConfig` honours `NEXUS_PROFILE`; `saveConfig` used to write the ACTIVE
 * profile unconditionally. With the variable set those are different entries, and
 * every write in this package is a read-modify-write:
 *
 *   NEXUS_PROFILE=staging nexus-mcp logout
 *     → reads `staging`, finds its key, deletes it,
 *     → writes the result into `production`.
 *
 * The key the operator asked to remove is still there and the one they were using
 * elsewhere is gone. `login` has the same shape, storing a freshly pasted key on
 * a profile nobody named. Neither prints anything to say so.
 *
 * `NEXUS_PROFILE` outranks the active profile because that is the CLI's own
 * precedence (`resolveProfile`, level 4 above level 6) — the per-shell selector
 * beats the machine-global one. The two binaries share this file, so a
 * disagreement about which entry it means is a disagreement about which
 * organization a tool call lands in.
 *
 * ⚠️ ITS OWN FILE, AND NOT RE-EXPORTED FROM `./config`. The selector is the one
 * thing `config-store.ts`'s two halves have to agree on, so it sits above both
 * rather than inside either — the same arrangement `packages/cli` reaches for in
 * `config-profile-name.ts`. It is exported only so those halves can import it;
 * `./config` deliberately does not forward it, which is what keeps the number of
 * places this question is answered at one.
 */
export function selectedProfileName(parsed: Record<string, unknown>): string {
  return process.env.NEXUS_PROFILE || (parsed.activeProfile as string) || "default";
}
