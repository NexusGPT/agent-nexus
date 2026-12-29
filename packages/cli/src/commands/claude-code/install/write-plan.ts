import path from "node:path";

import type { PlatformIo } from "../../../skills-corpus/platform";
import {
  carryOverUnsettledEntries,
  commitInstallLedger,
  openInstallLedger
} from "../../../util/skills-install.ledger";
import { removeDroppedFiles } from "../../../util/skills-install.remove-dropped-files";
import {
  type ClaudeMdStatus,
  writeRootClaudeMd,
  writeRootSettingsJson
} from "../../../util/skills-install.write-preservable-file";
import { writeSkillFiles } from "../../../util/skills-install.write-skill-files";
import { droppedFilesFor, type DroppedFilesScope } from "./dropped-files";

/** What one install actually did to the disk. */
export interface WriteOutcome {
  created: number;
  updated: number;
  skipped: number;
  /** Files on disk, different from the bundle, that this CLI did not write. */
  preservedPaths: string[];
  removedPaths: string[];
  keptDroppedPaths: string[];
  claudeMdStatus: ClaudeMdStatus | null;
  settingsStatus: ClaudeMdStatus | null;
}

/**
 * Write the plan.
 *
 * One ledger for the whole install: it is read once, accumulates every file
 * this run writes, and is committed at the end — so a file written earlier in
 * this same run is recognised later in it.
 */
export function writeInstallPlan(scope: DroppedFilesScope, io: PlatformIo): WriteOutcome {
  const { plan, target, resolved, opts } = scope;
  const ledger = openInstallLedger(target.claudeDir);
  const writeOpts = { ledger, force: opts.force };
  const out: WriteOutcome = {
    created: 0,
    updated: 0,
    skipped: 0,
    preservedPaths: [],
    removedPaths: [],
    keptDroppedPaths: [],
    claudeMdStatus: null,
    settingsStatus: null
  };

  for (const skill of plan.skillInstallables) {
    const targetDir = path.join(target.skillsDir, skill.slug);
    const result = writeSkillFiles(targetDir, skill.files, writeOpts);
    out.created += result.created.length;
    out.updated += result.updated.length;
    out.skipped += result.skipped.length;
    out.preservedPaths.push(...result.preserved.map((p) => path.join(targetDir, p)));
  }

  if (plan.installClaudeMd) {
    out.claudeMdStatus = writeRootClaudeMd(target.claudeMdPath, plan.claudeMdContent, opts);
    if (out.claudeMdStatus === "created") out.created += 1;
    else if (out.claudeMdStatus === "updated") out.updated += 1;
    else if (out.claudeMdStatus === "skipped") out.skipped += 1;
  }

  // Hooks first (Nexus-owned, refreshed in place like skills), then
  // settings.json (preserve-unless-force, since the user may have customised
  // it). Ordering matters: settings.json references the hooks, so the hooks
  // should exist by the time it lands.
  if (plan.installSettings) {
    const hooksResult = writeSkillFiles(target.hooksDir, plan.hooks.files, writeOpts);
    out.created += hooksResult.created.length;
    out.updated += hooksResult.updated.length;
    out.skipped += hooksResult.skipped.length;
    out.preservedPaths.push(...hooksResult.preserved.map((p) => path.join(target.hooksDir, p)));

    out.settingsStatus = writeRootSettingsJson(target.settingsJsonPath, plan.settingsContent, opts);
    if (out.settingsStatus === "created") out.created += 1;
    else if (out.settingsStatus === "updated") out.updated += 1;
    else if (out.settingsStatus === "skipped") out.skipped += 1;
  }

  // Agents (Nexus-owned, refreshed in place like skills/hooks). Written
  // directly into .claude/agents — the flat .md files Claude Code discovers.
  if (plan.installAgents) {
    const agentsResult = writeSkillFiles(target.agentsDir, plan.agents.files, writeOpts);
    out.created += agentsResult.created.length;
    out.updated += agentsResult.updated.length;
    out.skipped += agentsResult.skipped.length;
    out.preservedPaths.push(...agentsResult.preserved.map((p) => path.join(target.agentsDir, p)));
  }

  const dropped = droppedFilesFor(scope, ledger);
  const removal = removeDroppedFiles(dropped);
  out.removedPaths.push(...removal.removed.map((file) => file.fullPath));
  out.keptDroppedPaths.push(...dropped.kept.map((file) => file.fullPath));
  carryOverUnsettledEntries(ledger, removal.settledKeys);

  commitInstallLedger(ledger, {
    commitSha: resolved.corpus.commitSha,
    source: resolved.source,
    cliVersion: io.cliVersion,
    installedAt: new Date().toISOString()
  });
  if (removal.firstError !== null) throw removal.firstError;

  return out;
}
