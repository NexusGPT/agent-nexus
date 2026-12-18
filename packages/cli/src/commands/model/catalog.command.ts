import type { Command } from "commander";

import { createClient } from "../../client";
import { bindCommand, enumOption } from "../../contract-binding";
import { handleError } from "../../errors";
import { printList, printRecord } from "../../output";
import {
  CATALOG_MODEL_LIST__PARAMS_MODALITY,
  CATALOG_MODEL_LIST_CONTRACT
} from "../model.contract.generated";
import { catalogColumns, catalogFields } from "./catalog-fields";

const MODEL_CATALOG_HELP = `
Examples:
  $ nexus model catalog
  $ nexus model catalog --json
  $ nexus model catalog --modality REALTIME_AUDIO
  $ nexus model catalog gpt-4.1
  $ nexus model catalog gpt-4.1 --json

Notes:
  THE CATALOG IS EVERY MODALITY, AND "model list" IS NOT. "model list" is the
  TEXT models an agent may run on, plus your organization's custom endpoints.
  This is the platform catalog as a catalog: text, realtime audio,
  transcription and speech, each with its protocol, capability block, billing
  unit and rates, and lifecycle dates. It holds platform rows only — your own
  endpoints are "nexus custom-model list".

  WITH NO MODEL ID it lists every approved, enabled, non-deprecated model; a
  text model is listed only when it is priced and its provider is offered on
  this deployment. Under --json the rows arrive as {"data":[…]}.

  WITH A MODEL ID it shows that one model. The id is the catalog's own modelId
  ("gpt-4.1"), never a row UUID. A RETIRED model still resolves here, because
  a stored deployment may name it — its lifecycle names the replacement its
  calls run on. A DISABLED model does not resolve, and the read is a 404.
  Under --json the model prints as one object, every field included.

  PRICING IS IN THE MODEL'S OWN BILLING UNIT: USD per million tokens, per
  minute of audio, or per thousand characters. --json carries every rate,
  including the cache and audio token rates the table folds away.

  THE MODELS A VOICE CALL RUNS ON are --modality REALTIME_AUDIO. Each carries
  a "voice" block: its provider, whether a web voice deployment and a phone
  deployment may run it, and the route listing its voices. Its voices are
  "nexus deployment voices --provider <voice.provider> --model <modelId>"; every
  other modality's "voice" is null.
    $ nexus model catalog --modality REALTIME_AUDIO --json | jq -r '.data[] | select(.voice.phone) | .modelId'

  THERE IS NO PAGINATION, AND --modality IS THE ONLY FILTER. It is ignored
  with a model id. Anything finer is client-side —
    $ nexus model catalog --json | jq -r '.data[] | select(.provider == "OPEN_AI") | .modelId'`;

/** `nexus model catalog [model-id]` — the platform catalog, or one model of it. */
export function registerModelCatalogCommand(model: Command, program: Command): Command {
  const catalog = model
    .command("catalog")
    .description("List the platform model catalog, every modality, or show one model")
    .argument("[model-id]", "A catalog modelId (e.g. gpt-4.1); omit to list the whole catalog")
    .addOption(
      enumOption(
        "--modality <modality>",
        "Only models of this modality",
        CATALOG_MODEL_LIST__PARAMS_MODALITY
      )
    )
    .addHelpText("after", MODEL_CATALOG_HELP)
    .action(async (modelId: string | undefined, opts) => {
      try {
        const client = createClient(program.optsWithGlobals());
        if (modelId === undefined) {
          const models = await client.v1.models.catalogModelList({ modality: opts.modality });
          printList(models, undefined, catalogColumns());
          return;
        }
        const catalogModel = await client.v1.models.catalogModelGet(modelId);
        printRecord(catalogModel, catalogFields(catalogModel));
      } catch (err) {
        process.exitCode = handleError(err);
      }
    });

  // Bound LAST, after every option exists and after the hand-written prose.
  bindCommand(catalog, CATALOG_MODEL_LIST_CONTRACT);
  return catalog;
}
