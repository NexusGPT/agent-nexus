import type { DeploymentType, OAuthConnectionStatus } from "./deployments";

export interface ChannelSetupStep {
  step: number;
  name: string;
  label: string;
  status: "completed" | "action_needed" | "pending" | "error";
  description: string;
  resource?: { id: string; name: string };
  action?: { method: string; endpoint: string; hint?: string };
  error?: string;
}

export interface ChannelSetupResponse {
  /** The channel type asked about, echoed back. */
  type: DeploymentType;
  ready: boolean;
  steps: ChannelSetupStep[];
}

/** The checklist after auto-provisioning, and the connection this call created, if any. */
export interface ChannelAutoProvisionResponse extends ChannelSetupResponse {
  connectionId: string | null;
}

/** A messaging connection. Its auth token is never part of this payload. */
export interface Connection {
  id: string;
  name: string;
  description: string | null;
  accountSid: string;
  /** `null` only on a listed connection whose stored credentials name no region. */
  region: "us1" | "ie1" | null;
  status: OAuthConnectionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConnectionBody {
  region?: "us1" | "ie1";
}

/** The phone-number row a stored WhatsApp sender sends from. Timestamps are ISO-8601. */
export interface WhatsAppSenderPhoneNumber {
  id: string;
  number: string;
  friendlyName: string | null;
  current_price: string | null;
  startingPeriod: string;
  countryCode: string;
  sid: string;
  createdAt: string;
  updatedAt: string;
  apiKeyConnectionId: string | null;
  currentOrganizationId: string | null;
  region: string;
  status: "ACTIVE" | "PENDING_RELEASE" | "RELEASING" | "RELEASED" | "DELETED";
  releasedAt: string | null;
  releasedBy: string | null;
}

/**
 * A stored WhatsApp sender. `status` and `offline_reasons` are read live from
 * Twilio by `listWhatsAppSenders` and `getWhatsAppSender` alike, and are absent
 * when that read fails or answers a status this API does not name.
 *
 * `webhookState` says where Twilio sends the sender's messages: `set` to Nexus,
 * `missing` when Twilio holds no webhook for it, `elsewhere` when the webhook is
 * an address that is not this sender's own in Nexus. It is absent when that is
 * not known, and absent never means `missing`.
 */
export interface WhatsAppSender {
  id: string;
  senderId: string;
  name: string;
  wabaId: string;
  phoneNumberId: string;
  apiKeyConnectionId: string;
  phoneNumber?: WhatsAppSenderPhoneNumber;
  status?: "OFFLINE" | "ONLINE";
  offline_reasons?: Array<{ code: string; message: string; more_info: string }>;
  webhookState?: "set" | "missing" | "elsewhere";
}

/**
 * The sender `createWhatsAppSender` registered, with a summary of its number.
 *
 * `webhook` is there when Twilio registered the number and its webhook is not
 * known to be set: `refused` (Twilio refused it) and `not_sent` (it could not be
 * sent to Twilio) mean no message reaches the sender, `unconfirmed` that messages
 * may or may not arrive. Sending the same request again sets the webhook of the
 * same sender if it is missing.
 */
export interface CreatedWhatsAppSender {
  id: string;
  senderId: string;
  name: string;
  wabaId: string;
  phoneNumberId: string;
  phoneNumber?: {
    id: string;
    number: string;
    friendlyName: string | null;
    countryCode: string;
  };
  webhook?: { status: "refused" | "not_sent" | "unconfirmed"; message: string };
}

export interface CreateWhatsAppSenderBody {
  connectionId: string;
  phoneNumberId: string;
  senderName: string;
  wabaId?: string;
}

export interface AutoProvisionBody {
  type: DeploymentType;
  region?: "us1" | "ie1";
}

// ===========================================================================
// WhatsApp Templates
// ===========================================================================

/** A Twilio Content API template, as `listWhatsAppTemplates` returns each one. */
export interface WhatsAppTemplate {
  id: string;
  friendly_name: string | null;
  language: string;
  types: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

/** One template, as `getWhatsAppTemplate` returns it. */
export interface WhatsAppTemplateDetail {
  id: string;
  friendly_name: string | null;
  language: string;
  types: Record<string, unknown>;
  variables?: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

/** The template `createWhatsAppTemplate` just made — always named. */
export interface CreatedWhatsAppTemplate {
  id: string;
  friendly_name: string;
  language: string;
  types: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

/** `deleteWhatsAppTemplate`'s answer. A template that cannot be deleted is an error instead. */
export interface DeleteWhatsAppTemplateResponse {
  deleted: true;
}

export interface CreateWhatsAppTemplateBody {
  connectionId: string;
  friendlyName: string;
  language: string;
  types: Record<string, unknown>;
  variables?: Record<string, string>;
}

/**
 * One template's Meta approval state. `approvalRequests` is Twilio's own object,
 * passed through untouched; its keys typically include `name`, `category`,
 * `content_type`, `status`, `rejection_reason` and `allow_category_change`, and
 * the server guarantees none of them.
 */
export interface TemplateApproval {
  sid: string;
  approvalRequests: Record<string, unknown>;
}

export interface SubmitTemplateApprovalBody {
  connectionId: string;
  templateId: string;
  name: string;
  category: "UTILITY" | "MARKETING" | "AUTHENTICATION";
}

export interface SubmitTemplateApprovalResponse {
  sid: string;
  status: string;
  /** `true` when the template had already been submitted and `status` is the state it held. */
  alreadySubmitted: boolean;
}

// ===========================================================================
// Deployment WhatsApp Templates
// ===========================================================================

export interface DeploymentTemplateVariable {
  description: string;
  displayName?: string;
  isBodyVariable?: boolean;
  cardIndex?: number;
}

export interface DeploymentTemplateGroup {
  baseName: string;
  availableLanguages: Array<{ language: string; templateId: string }>;
  defaultLanguage?: string;
}

export interface DeploymentCarouselTemplateGroup {
  baseName: string;
  availableTemplates: Array<{ language: string; carouselSize: number; templateId: string }>;
  defaultLanguage?: string;
  minCarouselSize?: number;
  maxCarouselSize?: number;
}

export interface DeploymentSingleItemCardTemplateGroup {
  availableTemplates: Array<{ language: string; templateId: string }>;
}

/** A plain template attached to a deployment. `type` is absent on most. */
export interface DeploymentWhatsAppStandardTemplate {
  templateId: string;
  name: string;
  description: string;
  variables: Record<string, DeploymentTemplateVariable>;
  type?: "template";
  enableMultiLanguage?: boolean;
  templateGroup?: DeploymentTemplateGroup;
}

/**
 * A card attached to a deployment, as every template READ returns it: `type`
 * and `name` only. The server's settings parse drops a card's `templateId`,
 * `description` and `variables`, so a read never carries them.
 */
export interface DeploymentWhatsAppCardTemplate {
  type: "card";
  name: string;
}

/**
 * A carousel attached to a deployment. Its `templateGroup` is the CAROUSEL group —
 * the attach and update bodies take it as `carouselTemplateGroup`, and the server
 * stores and returns it under `templateGroup`.
 */
export interface DeploymentWhatsAppCarouselTemplate {
  type: "carousel";
  templateId: string;
  name: string;
  description: string;
  variables: Record<string, DeploymentTemplateVariable>;
  enableMultiLanguage?: boolean;
  enableDynamicSize?: boolean;
  templateGroup?: DeploymentCarouselTemplateGroup;
  singleItemCardTemplateId?: string;
  singleItemCardTemplateGroup?: DeploymentSingleItemCardTemplateGroup;
}

/**
 * One template attached to a deployment, from `listDeploymentTemplates()`.
 * Narrow on `type` — only the plain template and the carousel carry `templateId`.
 */
export type WhatsAppTemplateMessage =
  | DeploymentWhatsAppStandardTemplate
  | DeploymentWhatsAppCardTemplate
  | DeploymentWhatsAppCarouselTemplate;

/**
 * The card `attachDeploymentTemplate()` echoes: the entry built from the attach
 * body, so it still carries the identity fields a later read of it does not.
 */
export interface AttachedDeploymentWhatsAppCardTemplate {
  type: "card";
  name: string;
  templateId: string;
  description: string;
  variables: Record<string, DeploymentTemplateVariable>;
  enableMultiLanguage?: boolean;
  templateGroup?: DeploymentTemplateGroup;
}

/** The entry `attachDeploymentTemplate()` just attached. Every member carries `templateId`. */
export type AttachedWhatsAppTemplateMessage =
  | DeploymentWhatsAppStandardTemplate
  | AttachedDeploymentWhatsAppCardTemplate
  | DeploymentWhatsAppCarouselTemplate;

/**
 * The entry `updateDeploymentTemplate()` returns, as a later read returns it. A
 * card is found by the id it was attached under and comes back as every read
 * returns a card: `type` and `name` only.
 */
export type UpdatedWhatsAppTemplateMessage =
  | DeploymentWhatsAppStandardTemplate
  | DeploymentWhatsAppCardTemplate
  | DeploymentWhatsAppCarouselTemplate;

/** What `updateDeploymentTemplateSettings()` returns. */
export interface UpdateDeploymentTemplateSettingsResponse {
  updated: boolean;
}

/** What `detachDeploymentTemplate()` returns. */
export interface DetachDeploymentTemplateResponse {
  detached: boolean;
}

export interface AttachWhatsAppTemplateBody {
  templateId: string;
  name: string;
  description: string;
  variables?: Record<string, DeploymentTemplateVariable>;
  type?: "template" | "card" | "carousel";
  enableMultiLanguage?: boolean;
  templateGroup?: DeploymentTemplateGroup;
  // Carousel-specific fields (only valid when type = "carousel")
  enableDynamicSize?: boolean;
  carouselTemplateGroup?: DeploymentCarouselTemplateGroup;
  singleItemCardTemplateId?: string;
  singleItemCardTemplateGroup?: DeploymentSingleItemCardTemplateGroup;
}

// ===========================================================================
// WhatsApp Template Test-Send
// ===========================================================================

export interface TestSendWhatsAppTemplateBody {
  connectionId: string;
  to: string;
  variables?: Record<string, string>;
}

export interface TestSendWhatsAppTemplateResponse {
  messageSid: string;
  status: string;
  to: string;
  from: string;
  sentAt: string;
}

export interface GetTestSendStatusResponse {
  messageSid: string;
  status: string;
  errorCode?: number;
  errorMessage?: string;
}

export interface UpdateDeploymentTemplateBody {
  name?: string;
  description?: string;
  /** Merged by variable: one left out keeps its stored definition, `null` removes it. */
  variables?: Record<string, DeploymentTemplateVariable | null>;
  enableMultiLanguage?: boolean;
  templateGroup?: DeploymentTemplateGroup;
  // Carousel-specific fields
  enableDynamicSize?: boolean;
  carouselTemplateGroup?: DeploymentCarouselTemplateGroup;
  singleItemCardTemplateId?: string;
  singleItemCardTemplateGroup?: DeploymentSingleItemCardTemplateGroup;
}
