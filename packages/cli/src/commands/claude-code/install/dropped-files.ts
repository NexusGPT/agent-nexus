import fs from "node:fs";
import path from "node:path";

import type { ResolvedCorpus } from "../../../skills-corpus/resolve";
import type { ClaudeTarget } from "../../../util/claude-target";
import {
  type DroppedFiles,
  findDroppedFiles,
  lstatIfPresent
} from "../../../util/skills-install.find-dropped-files";
import type { InstallLedger } from "../../../util/skills-install.ledger";
import type { SkillsInstallOpts } from "../_shared/skills-install.types";
import type { InstallPlan } from "./build-plan";

export interface DroppedFilesScope {
  readonly plan: InstallPlan;
  readonly target: ClaudeTarget;
  readonly resolved: ResolvedCorpus;
  readonly opts: SkillsInstallOpts;
  readonly isFullInstall: boolean;
}

const NOTHING_DROPPED: DroppedFiles = { toRemove: [], alreadyGone: [], kept: [], notOurs: [] };

function settingsWillMatchShippedHooks({ plan, target, opts }: DroppedFilesScope): boolean {
  if (!plan.installSettings) return false;
  if (opts.force) return true;
  const stat = lstatIfPresent(target.settingsJsonPath);
  if (stat === null) return true;
  return stat.isFile() && fs.readFileSync(target.settingsJsonPath).equals(plan.settingsContent);
}

function shippedPaths({ plan, target }: DroppedFilesScope): string[] {
  const under = (dir: string, files: readonly { path: string }[]) =>
    files.map((file) => path.join(dir, file.path));
  return [
    ...plan.skillInstallables.flatMap((s) => under(path.join(target.skillsDir, s.slug), s.files)),
    ...under(target.hooksDir, plan.hooks.files),
    ...under(target.agentsDir, plan.agents.files)
  ];
}

export function droppedFilesFor(scope: DroppedFilesScope, ledger: InstallLedger): DroppedFiles {
  if (!scope.isFullInstall || scope.resolved.fallbackReason !== null) return NOTHING_DROPPED;
  const { target } = scope;
  return findDroppedFiles({
    ledger,
    shippedPaths: shippedPaths(scope),
    ownedDirs: [target.hooksDir, target.agentsDir, target.skillsDir],
    keepDir: settingsWillMatchShippedHooks(scope) ? null : target.hooksDir,
    force: scope.opts.force === true
  });
}
