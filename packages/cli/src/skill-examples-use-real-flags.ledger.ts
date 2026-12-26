/**
 * The examples in the bundled skills that name a flag their command does not take, as
 * `<file> · <command> <flag>`, and how often the file shows it.
 *
 * They are fixed in `NexusGPT/claude-code-skills-nexus`, never here: the bundle is a build of
 * the commit in `skills-nexus.lock`. Issue 217 there gives the command that works for each one
 * its newest commit still shows. Delete a row when a newer pin no longer reports it.
 *
 * The `hooks/lib/hook_core.py` row stays: that line is an input the hook's own parser is
 * explained with, not a command anybody is told to run.
 */
export const EXAMPLES_WITH_AN_UNKNOWN_FLAG: Readonly<Record<string, number>> = {
  "hooks/lib/hook_core.py · ticket create --body": 1,
  "hooks/lib/process-steps.json · access-card list --credential": 2,
  "hooks/nexus-ladder-engine.py · conversation list --agent-id": 1,
  "nexus-agent-management/SKILL.md · conversation list --agent-id": 1,
  "nexus-deployments/channels/whatsapp.md · deployment template update --body": 1,
  "nexus-evaluations/SKILL.md · conversation list --agent-id": 1,
  "nexus-evaluations/evaluation-archetypes/evaluation-creation-mode.md · emulator send --debug": 1,
  "nexus-evaluations/evaluation-archetypes/evaluation-creation-mode.md · emulator session create --deployment-id": 1,
  "nexus-getting-started/NEEDS_ASSESSMENT_GUIDE.md · agent-tool create --workflow-id": 1,
  "nexus-getting-started/reference/cross-domain-recipes.md · emulator send --content": 1,
  "nexus-prompt-lifecycle/SKILL.md · conversation list --agent-id": 1,
  "nexus-prompt-lifecycle/reference/eval-first.md · conversation list --agent-id": 1,
  "nexus-prompt-lifecycle/reference/lifecycle-stages.md · conversation list --agent-id": 1,
  "nexus-tickets/reference/visual-bug-reporting.md · emulator send --message": 1,
  "nexus-tool-execute/SKILL.md · access-card list --credential": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · agent-tool create --action": 2,
  "nexus-tool-execute/reference/cross-skill-recipes.md · agent-tool create --agent-id": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · agent-tool create --credential": 2,
  "nexus-tool-execute/reference/cross-skill-recipes.md · agent-tool create --tool-id": 2,
  "nexus-tool-execute/reference/cross-skill-recipes.md · agent-tool list --agent-id": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · analytics export --format": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · analytics export --from": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · analytics export --out": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · analytics export --to": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · collection remove-document --document-id": 1,
  "nexus-tool-execute/reference/cross-skill-recipes.md · external-tool create --manifest": 1,
  "nexus-tool-execute/reference/endpoints.md · credential update --body": 1,
  "nexus-tool-execute/reference/endpoints.md · external-tool test --action": 1,
  "nexus-tool-execute/reference/gotchas.md · external-tool test --action": 1,
  "nexus-tool-execute/reference/patterns/patterns/02-seed-test-data.md · execution list --workflow": 1,
  "nexus-tool-execute/reference/patterns/patterns/03-pre-attachment-validation.md · agent-tool create --agent": 1,
  "nexus-tool-execute/reference/patterns/patterns/03-pre-attachment-validation.md · agent-tool create --credential": 1,
  "nexus-tool-execute/reference/patterns/patterns/03-pre-attachment-validation.md · agent-tool create --tool": 1,
  "nexus-tool-execute/reference/patterns/patterns/04-knowledge-fetch.md · collection attach-documents --collection": 1,
  "nexus-tool-execute/reference/patterns/patterns/04-knowledge-fetch.md · collection attach-documents --documents": 1,
  "nexus-workflow-builder/reference/gotchas.md · agent-tool create --workflow-id": 1,
  "nexus-workflow-builder/reference/gotchas.md · workflow node create --parent-id": 3,
  "nexus-workspaces/domains/tools/completeness-gates.md · tool credentials --tool": 1
};

/** The number of rows above. It follows them down and never goes up. */
export const EXAMPLES_WITH_AN_UNKNOWN_FLAG_CEILING = 38;
