import type { LeafResidueEntry } from "./id-graph.leaf-residue";

/**
 * THE ROWS of `id-graph.leaf-residue.ts` — that file owns the reasons, the
 * shape and every rule a row must meet; this one holds the rows and nothing
 * else, so the table can grow without the file that explains it growing past
 * the package's line cap.
 */
export const LEAF_RESIDUE: readonly LeafResidueEntry[] = [
  {
    leaf: "workspace search",
    reason: "undeclared-required-input",
    evidence: "Provide --query and/or at least one --frontmatter key=value filter to search.",
    because:
      "A search needs a search term, and no id graph can invent one. The requirement is an OR " +
      "across two flags, which commander cannot express as a `.requiredOption()`, so the " +
      "derivation reads zero mandatory options and admits the leaf. It also refuses with the " +
      "GENERIC failure code rather than `invalid-input`, so the runtime category rule does not " +
      "catch it either — this row is the only thing standing between it and a false FAILED."
  },
  {
    leaf: "chat status",
    reason: "undeclared-required-input",
    evidence: "This command needs the conversation it is about: pass --session-token or --chat-id.",
    because:
      "Needs a conversation, identified either way. An OR across two flags again, so nothing " +
      "static sees it. It DOES refuse with `invalid-input`, so the runtime rule would skip it " +
      "correctly — this row keeps it out of the population entirely, which costs one live call " +
      "less per run and states the reason where a reader will find it."
  },
  {
    leaf: "chat resume",
    reason: "undeclared-required-input",
    evidence: "This command needs the conversation it is about: pass --session-token or --chat-id.",
    because:
      "Same conversation requirement as `chat status`, and the same OR commander cannot express."
  },
  {
    leaf: "execution diagnose",
    reason: "exit-carries-resource-state",
    evidence: "Execution e530d967-0afc-4c32-82cc-db074e358e63 FAILED.",
    because:
      "It exits non-zero because the execution it diagnosed had FAILED, which is the command " +
      "doing its job. Threading it a discovered execution id means the verdict is decided by " +
      "whichever run the list happened to return first, so the same healthy route reds or greens " +
      "by luck. See the reason's docblock for why a zero here would be no better."
  },
  {
    leaf: "document preview",
    reason: "route-conditional-on-resource-shape",
    evidence: "This document does not have a downloadable file",
    because:
      "🚨 THE `evidence` ABOVE IS READ FROM THE HANDLER, NOT FROM A SWEEP RUN, which is a " +
      "deviation from this file's header and is stated rather than hidden. It is the verbatim " +
      "`NotFoundException` message in NexusGPT/nexus " +
      "`apps/backend/src/documents/application/use-cases/shared/resolve-document-signed-url.ts`, " +
      "which both `getPreviewUrl` and `getDownloadUrl` route through: `if (!document.storageUrl) " +
      "throw new NotFoundException(...)`. " +
      "`Document.storageUrl` is nullable in `schema.prisma`, and `DocumentsService.createFolder` " +
      "writes no `storageUrl` and then sets status READY — so a folder is listed, READY, and 404s " +
      "here. `add-website` and `create-google-sheet` both return folders too. The v1 `list` " +
      "`where` filters scope and `deletedAt` only, so nothing excludes them, and the sweep passes " +
      "no filters. This leaf's own `--help` already said it: \"A text document, a crawled page or " +
      'a folder has no file behind it and answers 404 here."'
  },
  {
    leaf: "document download",
    reason: "route-conditional-on-resource-shape",
    evidence: "This document does not have a downloadable file",
    because:
      "The same single function and the same branch as `document preview` — the two differ only " +
      "in `attachFileName`, so they are one hazard with two names and neither can be swept while " +
      "the other cannot."
  },
  {
    leaf: "analytics report slack-channels",
    reason: "route-conditional-on-resource-shape",
    evidence: "No usable Slack bot token for deployment 9b2cfccd-5d3a-4dad-8cb3-cb2481784ca1",
    because:
      "The route answers only for a SLACK deployment with a bot token, and its `:deploymentId` is " +
      "threaded from `deployment list`, which lists every channel and offers no filter the sweep " +
      "passes — so `usable[0]` is whichever deployment the list returned first. Measured on staging " +
      "in CLI: Sweep (job 151483782005) the moment the route deployed: the id was still listed and " +
      "the route 404ed with the evidence above, a FAILED on a healthy route."
  }
];
