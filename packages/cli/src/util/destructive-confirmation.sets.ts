import { V1_ROUTE_COMMANDS } from "../commands/v1/generated/index.generated";
import { confirmsBeforeActing, v1LeafPath } from "../commands/v1/v1-route-confirms";

/**
 * THE OBLIGATION SET. Every entry is driven with no terminal and no `--yes`,
 * and must be OBSERVED calling `confirmDestructive` and then acting on nothing.
 *
 * A line is added here by making the command confirm, never the other way
 * round: the drive is the evidence, so an entry whose command does not ask reds
 * by name on the very next run.
 */
export const CONFIRMS_BEFORE_ACTING: readonly string[] = [
  "access-card delete",
  "agent delete",
  "agent workspace detach",
  "agent-skill delete",
  "agent-tool delete",
  "agent-tool delete-all",
  "analytics report delete",
  "apps delete",
  "apps deployments cancel",
  "apps domains remove",
  "apps git-project delete",
  "apps rotate-edge-token",
  "asset delete",
  "channel whatsapp-template delete",
  "claude-code install",
  "collection delete",
  "conversation call",
  "credential delete",
  "custom-model delete",
  "custom-model replace-and-delete",
  "customer delete",
  "deployment delete",
  "deployment folder delete",
  "deployment folder remove-icon",
  "deployment template detach",
  "document delete",
  "emulator scenario delete",
  "emulator session delete",
  "eval conv delete",
  "eval run abort",
  "folder delete",
  "folder remove-icon",
  "html-template delete",
  "permissions update-org-settings",
  "phone-number buy",
  "phone-number release",
  "prompt variant archive",
  "prompt-assistant delete-thread",
  "skill-folder delete",
  "skill-folder remove-icon",
  "skills update",
  "task collection detach",
  "task delete",
  "task-eval dataset upload",
  "task-eval session delete",
  "template delete",
  "template folder delete",
  "template folder remove-icon",
  "tool delete-credential",
  "tracks memory delete",
  "user-group delete",
  "vault delete",
  "version delete",
  "version restore",
  "workflow branch delete",
  "workflow delete",
  "workflow edge delete",
  "workflow node delete",
  "workspace delete",
  "workspace revert",
  // Every `nexus v1` leaf that asks — derived from the generated route tables with
  // the SAME predicate `registerV1Route` uses to make it ask, so this list cannot
  // claim a confirmation the leaf does not make. `v1-route-confirms.ts` owns why.
  ...V1_ROUTE_COMMANDS.filter(confirmsBeforeActing).map(v1LeafPath)
];

/**
 * A candidate that legitimately asks nothing, and WHY.
 *
 * The reason is required and is checked for length, so an entry cannot be added
 * without saying something. It cannot be checked for truth — a reader is the
 * only thing that does that, which is exactly why the list is short and each
 * line names the property that makes destruction impossible.
 */
export const NOT_DESTRUCTIVE: Readonly<Record<string, string>> = {
  "auth unpin":
    "Removes ./.nexusrc, a one-line POINTER at a profile. It holds no credential of its " +
    "own and `auth pin` writes it back, so nothing is lost that a second command cannot undo.",
  "execution cancel":
    "Stops a PENDING/RUNNING execution and its loop children. The execution records and " +
    "every node result already produced survive; nothing stored is removed.",
  "permissions revoke-impact":
    "A READ despite the word: it reports which grants `permissions revoke` WOULD remove, " +
    "for the same tuple, and removes nothing. The route is a POST only because it takes a body.",
  "workspace restore":
    "Recovers deleted files from the S3 backup. It only ever ADDS objects back — its own " +
    "help states live files are never overwritten — so there is nothing to lose by running it.",
  "workspace unmount":
    "A local mount-registry edit that makes no API call at all. The workspace and every " +
    "file in it are untouched, and `workspace mount` puts the mount point back. On a direct " +
    "row it also deletes the mount's session directory (a key `workspace mount --engine direct` " +
    "mints again) and its cache ONLY when that holds nothing: saves not yet uploaded stay " +
    "there, counted, and the next direct mount of the workspace under the same organization " +
    "uploads them."
};
