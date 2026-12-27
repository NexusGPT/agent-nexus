// ============================================================================
// Access Card types
// ============================================================================

export interface AccessCardCreator {
  id: string;
  firstName: string | null;
  lastName: string | null;
}

export interface AccessCard {
  id: string;
  credentialId: string;
  name: string;
  description: string | null;
  isMaster: boolean;
  policies: Record<string, ActionPolicy>;
  variables: CardVariable[];
  color: string;
  createdBy: AccessCardCreator | null;
  createdAt: string;
  updatedAt: string;
}

/** The service of the credential an access card belongs to, as the organization-wide list names it. */
export interface AccessCardCredentialSummary {
  service: string;
  serviceName: string;
  serviceImageUrl: string | null;
  source: string;
  /** The third-party account (email, username, …) that tells two cards of one service apart. */
  accountIdentifier: string | null;
}

/** An access card as the organization-wide list returns it: the card plus its credential's service. */
export interface AccessCardWithCredential extends AccessCard {
  /** The ToolCredentials id a workflow node stores as its `toolCredentialId`. */
  toolCredentialsId: string | null;
  credential: AccessCardCredentialSummary;
}

export interface ListAccessCardsParams {
  /** Narrow to the cards usable by this external tool; its master cards are then listed too. */
  toolId?: string;
}

export interface ActionPolicy {
  parameters?: Record<string, ParameterPolicy>;
}

export interface ParameterPolicy {
  enabled: boolean;
  value?: string;
  /** What a consumer's value for this parameter is allowed to be. */
  constraint?: CardVariableConstraint;
}

/**
 * The bound an access card puts on a value a consumer supplies.
 *
 * This is a SECURITY CONTROL, not a hint: it is the card's statement of what a
 * caller may put in a variable or a policy parameter, and the server both stores
 * and returns it. It was absent from this package entirely — on `CardVariable`
 * AND on `ParameterPolicy` — so the constraint could be set through the CLI's
 * `--body` path and was unreadable from every typed consumer of the SDK, in both
 * directions (NEX-3867).
 */
export interface CardVariableConstraint {
  /** Regular expression the value must match. */
  pattern?: string;
  /** Closed set of permitted values. */
  enum?: string[];
  /** Maximum length of the value. */
  maxLength?: number;
  /** Named format the value must parse as. */
  format?: "uuid" | "email" | "uri" | "date-time" | "e164";
}

export interface CardVariable {
  name: string;
  title: string;
  type: "string" | "number" | "boolean" | "object" | "array";
  description?: string;
  required?: boolean;
  /** What a consumer's value for this variable is allowed to be. */
  constraint?: CardVariableConstraint;
}

// ============================================================================
// Request bodies
// ============================================================================

export interface CreateAccessCardBody {
  name: string;
  description?: string | null;
  policies: Record<string, ActionPolicy>;
  variables?: CardVariable[];
  color?: string;
}

/** The copy's name; omitted, the copy is named after its source, marked as a copy. */
export interface DuplicateAccessCardBody {
  name?: string;
}

export interface UpdateAccessCardBody {
  name?: string;
  description?: string | null;
  policies?: Record<string, ActionPolicy>;
  variables?: CardVariable[];
  color?: string;
}

// ============================================================================
// Delete response
// ============================================================================

export interface DeleteAccessCardResponse {
  deleted: true;
}

// ============================================================================
// Hold requests
// ============================================================================

/** Where a request to hold an access card stands. Only a `PENDING` one can be approved or declined. */
export type AccessCardRequestStatus = "PENDING" | "APPROVED" | "DECLINED" | "WITHDRAWN";

/** A member's request to hold an access card, as the card's owner reviews it. */
export interface AccessCardRequest {
  id: string;
  accessCardId: string;
  /** The member asking to hold the card. */
  requestedByUserId: string;
  status: AccessCardRequestStatus;
  /** What the requester wrote when asking; null when they wrote nothing. */
  note: string | null;
  /** Who approved or declined it; null until someone has. */
  reviewedByUserId: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface ListAccessCardRequestsParams {
  /** Narrow to the requests in this state; omitted, every request on the card is listed. */
  status?: AccessCardRequestStatus;
}

// ============================================================================
// Available Actions
// ============================================================================

export interface ParameterDefinition {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ActionDefinition {
  actionId: string;
  name: string;
  description: string;
  componentType?: "action" | "source";
  /** The provider's reference page for the action; absent where the source names none. */
  docsUrl?: string;
  /** What running the action does to the account: reads it, changes it, or destroys data in it. */
  effect?: "reads" | "changes" | "destroys";
  /** The consent the account must hold for the action to run, one entry per scope group. */
  scopeGroups?: ActionScopeGroup[];
  parameters: ParameterDefinition[];
}

/**
 * A scope group an action's runs need beyond its app's base grant. `whenGiven` names the inputs
 * whose non-default value makes it needed; null where every run needs it.
 */
export interface ActionScopeGroup {
  readonly scopeGroup: string;
  readonly whenGiven: readonly string[] | null;
}

export interface AvailableActionsResponse {
  actions: ActionDefinition[];
}
