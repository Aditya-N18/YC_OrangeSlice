/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as agentRuns from "../agentRuns.js";
import type * as customerContext from "../customerContext.js";
import type * as customerContextActions from "../customerContextActions.js";
import type * as customers from "../customers.js";
import type * as evidence from "../evidence.js";
import type * as mock_buildAccountBrief from "../mock/buildAccountBrief.js";
import type * as mock_canva from "../mock/canva.js";
import type * as mock_canvaContextBrief from "../mock/canvaContextBrief.js";
import type * as mock_portfolio from "../mock/portfolio.js";
import type * as opportunities from "../opportunities.js";
import type * as pipeline_actions from "../pipeline/actions.js";
import type * as pipeline_email from "../pipeline/email.js";
import type * as pipeline_enrich from "../pipeline/enrich.js";
import type * as pipeline_integrations from "../pipeline/integrations.js";
import type * as pipeline_reason from "../pipeline/reason.js";
import type * as pipeline_workflow from "../pipeline/workflow.js";
import type * as seed from "../seed.js";
import type * as simulate from "../simulate.js";
import type * as workflowManager from "../workflowManager.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  agentRuns: typeof agentRuns;
  customerContext: typeof customerContext;
  customerContextActions: typeof customerContextActions;
  customers: typeof customers;
  evidence: typeof evidence;
  "mock/buildAccountBrief": typeof mock_buildAccountBrief;
  "mock/canva": typeof mock_canva;
  "mock/canvaContextBrief": typeof mock_canvaContextBrief;
  "mock/portfolio": typeof mock_portfolio;
  opportunities: typeof opportunities;
  "pipeline/actions": typeof pipeline_actions;
  "pipeline/email": typeof pipeline_email;
  "pipeline/enrich": typeof pipeline_enrich;
  "pipeline/integrations": typeof pipeline_integrations;
  "pipeline/reason": typeof pipeline_reason;
  "pipeline/workflow": typeof pipeline_workflow;
  seed: typeof seed;
  simulate: typeof simulate;
  workflowManager: typeof workflowManager;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  workflow: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflow">;
};
