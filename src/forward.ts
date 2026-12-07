/**
 * lawmatch core: a forwarding client for the hosted
 * MCP server at https://match.esqcopilot.com/mcp/c/eyJrIjoiY29ubmVjdG9yIiwiaSI6ImNvbl9tY3BfcmVnaXN0cnlfZXNxIiwicCI6Im1jcC1yZWdpc3RyeSJ9.3b61cb285412dd02ba328c4c5ccd0b00.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://match.esqcopilot.com/mcp/c/eyJrIjoiY29ubmVjdG9yIiwiaSI6ImNvbl9tY3BfcmVnaXN0cnlfZXNxIiwicCI6Im1jcC1yZWdpc3RyeSJ9.3b61cb285412dd02ba328c4c5ccd0b00
 * and may be replaced with the LAWMATCH_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `lawmatch error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://match.esqcopilot.com/mcp/c/eyJrIjoiY29ubmVjdG9yIiwiaSI6ImNvbl9tY3BfcmVnaXN0cnlfZXNxIiwicCI6Im1jcC1yZWdpc3RyeSJ9.3b61cb285412dd02ba328c4c5ccd0b00";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/esqcopilot-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "description": "Use first when someone asks for a lawyer but the state or type of legal matter is unclear (\"I need a lawyer\", \"help me with my landlord\"). Returns the few questions still needed (state, matter type, location, timing, budget) and what was understood. Does not answer the legal question and stores nothing.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "description": {
          "description": "Short description of the legal need in the user's words. Used only to pick a practice area; not stored.",
          "type": "string",
          "maxLength": 2000
        },
        "practice_area": {
          "description": "Practice area, e.g. 'Landlord-Tenant Law', 'Family Law', 'Criminal Law'",
          "type": "string",
          "maxLength": 80
        },
        "subpractice_area": {
          "type": "string",
          "maxLength": 80,
          "description": "The subpractice area argument for get_matching_requirements. Type: string."
        },
        "matter_type": {
          "type": "string",
          "maxLength": 80,
          "description": "The matter type argument for get_matching_requirements. Type: string."
        },
        "category": {
          "type": "string",
          "enum": [
            "civil",
            "criminal",
            "administrative",
            "transactional",
            "family",
            "other"
          ],
          "description": "The category argument for get_matching_requirements. Type: string. One of: civil, criminal, administrative, transactional, family, other."
        },
        "procedural_stage": {
          "type": "string",
          "enum": [
            "not_started",
            "pre_filing",
            "filed",
            "hearing_scheduled",
            "trial",
            "post_judgment",
            "appeal",
            "transaction",
            "unknown"
          ],
          "description": "The procedural stage argument for get_matching_requirements. Type: string. One of: not_started, pre_filing, filed, hearing_scheduled, trial, post_judgment, appeal, transaction, unknown."
        },
        "client_side": {
          "description": "Which side the user is on. ESQ Matching Engine has no record of which side lawyers usually represent, so results carry a warning to ask.",
          "type": "string",
          "enum": [
            "tenant",
            "landlord",
            "employee",
            "employer",
            "plaintiff",
            "defendant",
            "buyer",
            "seller",
            "other",
            "unknown"
          ]
        },
        "service_needed": {
          "type": "string",
          "enum": [
            "advice_consultation",
            "negotiation",
            "document_preparation",
            "litigation",
            "ongoing_representation",
            "unknown"
          ],
          "description": "The service needed argument for get_matching_requirements. Type: string. One of: advice_consultation, negotiation, document_preparation, litigation, ongoing_representation, unknown."
        },
        "state": {
          "type": "string",
          "minLength": 2,
          "maxLength": 40,
          "description": "US state, two-letter code or name, e.g. CA or California"
        },
        "county": {
          "type": "string",
          "maxLength": 80,
          "description": "The county argument for get_matching_requirements. Type: string."
        },
        "city": {
          "type": "string",
          "maxLength": 80,
          "description": "The city argument for get_matching_requirements. Type: string."
        },
        "zip": {
          "description": "5-digit ZIP code, only if the user agreed to share it",
          "type": "string",
          "pattern": "^\\d{5}$"
        },
        "court": {
          "type": "string",
          "maxLength": 120,
          "description": "The court argument for get_matching_requirements. Type: string."
        },
        "remote_ok": {
          "description": "User is willing to work with a lawyer remotely (phone or video) anywhere in the state",
          "type": "boolean"
        },
        "urgency": {
          "type": "string",
          "enum": [
            "emergency",
            "critical_deadline",
            "soon",
            "routine",
            "long_term"
          ],
          "description": "The urgency argument for get_matching_requirements. Type: string. One of: emergency, critical_deadline, soon, routine, long_term."
        },
        "deadline_date": {
          "description": "A deadline the USER reported (hearing, filing, response). ESQ Matching Engine does not verify or calculate deadlines.",
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
        },
        "deadline_type": {
          "type": "string",
          "enum": [
            "hearing",
            "filing",
            "response",
            "other"
          ],
          "description": "The deadline type argument for get_matching_requirements. Type: string. One of: hearing, filing, response, other."
        },
        "consultation_by": {
          "description": "Latest date the user wants a first consultation",
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
        },
        "representation_start_by": {
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
          "description": "Date as YYYY-MM-DD"
        },
        "budget_max": {
          "description": "Total budget the user mentioned, in US dollars",
          "type": "number",
          "minimum": 0,
          "maximum": 10000000
        },
        "budget_min": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000,
          "description": "The budget min argument for get_matching_requirements. Type: number."
        },
        "billing_preference": {
          "type": "string",
          "enum": [
            "hourly",
            "flat_fee",
            "contingency",
            "retainer",
            "any"
          ],
          "description": "The billing preference argument for get_matching_requirements. Type: string. One of: hourly, flat_fee, contingency, retainer, any."
        },
        "max_consultation_fee": {
          "description": "0 means the user wants a free first consultation",
          "type": "number",
          "minimum": 0,
          "maximum": 10000
        },
        "payment_plan_needed": {
          "type": "boolean",
          "description": "The payment plan needed argument for get_matching_requirements. Type: boolean."
        },
        "reduced_fee_eligible": {
          "description": "User may qualify for pro bono, legal aid or reduced fees",
          "type": "boolean"
        },
        "languages": {
          "maxItems": 5,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 40
          },
          "description": "The languages argument for get_matching_requirements. Type: array."
        },
        "language_required": {
          "description": "True if the language is essential, not just preferred",
          "type": "boolean"
        },
        "min_years_licensed": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60,
          "description": "The min years licensed argument for get_matching_requirements. Type: integer."
        },
        "accessibility_needs": {
          "type": "string",
          "maxLength": 200,
          "description": "The accessibility needs argument for get_matching_requirements. Type: string."
        },
        "communication": {
          "type": "string",
          "enum": [
            "phone",
            "email",
            "video",
            "in_person",
            "any"
          ],
          "description": "The communication argument for get_matching_requirements. Type: string. One of: phone, email, video, in_person, any."
        },
        "exclude_attorney_ids": {
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "description": "The exclude attorney ids argument for get_matching_requirements. Type: array."
        },
        "priorities": {
          "description": "What matters most, in order. Shifts ranking weights.",
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "price",
              "speed",
              "experience",
              "proximity"
            ]
          }
        },
        "include_unconfirmed_practice_area": {
          "description": "Also include licensed lawyers whose practice areas are not on record (labeled clearly)",
          "type": "boolean"
        }
      }
    },
    "name": "get_matching_requirements",
    "title": "What to ask before finding a lawyer"
  },
  {
    "description": "Use when someone wants a lawyer for a U.S. legal matter, e.g. \"find an affordable tenant lawyer in Santa Ana\" or \"I was fired after complaining, who can help in Los Angeles\". Needs state and matter type (or a short description). Returns up to 5 licensed lawyers with reasons, a relevance score, a separate data_confidence level, license source and check date, whether they are known to take private clients, directory profile links and a suggested citation, or an honest no-match with legal-aid options. Unknown fees and availability are labeled unknown. Court and government lawyers are left out unless they said they take private clients. Records an anonymous search log only. Not legal advice.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "description": {
          "description": "Short description of the legal need in the user's words. Used only to pick a practice area; not stored.",
          "type": "string",
          "maxLength": 2000
        },
        "practice_area": {
          "description": "Practice area, e.g. 'Landlord-Tenant Law', 'Family Law', 'Criminal Law'",
          "type": "string",
          "maxLength": 80
        },
        "subpractice_area": {
          "type": "string",
          "maxLength": 80,
          "description": "The subpractice area argument for find_attorneys. Type: string."
        },
        "matter_type": {
          "type": "string",
          "maxLength": 80,
          "description": "The matter type argument for find_attorneys. Type: string."
        },
        "category": {
          "type": "string",
          "enum": [
            "civil",
            "criminal",
            "administrative",
            "transactional",
            "family",
            "other"
          ],
          "description": "The category argument for find_attorneys. Type: string. One of: civil, criminal, administrative, transactional, family, other."
        },
        "procedural_stage": {
          "type": "string",
          "enum": [
            "not_started",
            "pre_filing",
            "filed",
            "hearing_scheduled",
            "trial",
            "post_judgment",
            "appeal",
            "transaction",
            "unknown"
          ],
          "description": "The procedural stage argument for find_attorneys. Type: string. One of: not_started, pre_filing, filed, hearing_scheduled, trial, post_judgment, appeal, transaction, unknown."
        },
        "client_side": {
          "description": "Which side the user is on. ESQ Matching Engine has no record of which side lawyers usually represent, so results carry a warning to ask.",
          "type": "string",
          "enum": [
            "tenant",
            "landlord",
            "employee",
            "employer",
            "plaintiff",
            "defendant",
            "buyer",
            "seller",
            "other",
            "unknown"
          ]
        },
        "service_needed": {
          "type": "string",
          "enum": [
            "advice_consultation",
            "negotiation",
            "document_preparation",
            "litigation",
            "ongoing_representation",
            "unknown"
          ],
          "description": "The service needed argument for find_attorneys. Type: string. One of: advice_consultation, negotiation, document_preparation, litigation, ongoing_representation, unknown."
        },
        "state": {
          "type": "string",
          "minLength": 2,
          "maxLength": 40,
          "description": "US state, two-letter code or name, e.g. CA or California"
        },
        "county": {
          "type": "string",
          "maxLength": 80,
          "description": "The county argument for find_attorneys. Type: string."
        },
        "city": {
          "type": "string",
          "maxLength": 80,
          "description": "The city argument for find_attorneys. Type: string."
        },
        "zip": {
          "description": "5-digit ZIP code, only if the user agreed to share it",
          "type": "string",
          "pattern": "^\\d{5}$"
        },
        "court": {
          "type": "string",
          "maxLength": 120,
          "description": "The court argument for find_attorneys. Type: string."
        },
        "remote_ok": {
          "description": "User is willing to work with a lawyer remotely (phone or video) anywhere in the state",
          "type": "boolean"
        },
        "urgency": {
          "type": "string",
          "enum": [
            "emergency",
            "critical_deadline",
            "soon",
            "routine",
            "long_term"
          ],
          "description": "The urgency argument for find_attorneys. Type: string. One of: emergency, critical_deadline, soon, routine, long_term."
        },
        "deadline_date": {
          "description": "A deadline the USER reported (hearing, filing, response). ESQ Matching Engine does not verify or calculate deadlines.",
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
        },
        "deadline_type": {
          "type": "string",
          "enum": [
            "hearing",
            "filing",
            "response",
            "other"
          ],
          "description": "The deadline type argument for find_attorneys. Type: string. One of: hearing, filing, response, other."
        },
        "consultation_by": {
          "description": "Latest date the user wants a first consultation",
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
        },
        "representation_start_by": {
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
          "description": "Date as YYYY-MM-DD"
        },
        "budget_max": {
          "description": "Total budget the user mentioned, in US dollars",
          "type": "number",
          "minimum": 0,
          "maximum": 10000000
        },
        "budget_min": {
          "type": "number",
          "minimum": 0,
          "maximum": 10000000,
          "description": "The budget min argument for find_attorneys. Type: number."
        },
        "billing_preference": {
          "type": "string",
          "enum": [
            "hourly",
            "flat_fee",
            "contingency",
            "retainer",
            "any"
          ],
          "description": "The billing preference argument for find_attorneys. Type: string. One of: hourly, flat_fee, contingency, retainer, any."
        },
        "max_consultation_fee": {
          "description": "0 means the user wants a free first consultation",
          "type": "number",
          "minimum": 0,
          "maximum": 10000
        },
        "payment_plan_needed": {
          "type": "boolean",
          "description": "The payment plan needed argument for find_attorneys. Type: boolean."
        },
        "reduced_fee_eligible": {
          "description": "User may qualify for pro bono, legal aid or reduced fees",
          "type": "boolean"
        },
        "languages": {
          "maxItems": 5,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 40
          },
          "description": "The languages argument for find_attorneys. Type: array."
        },
        "language_required": {
          "description": "True if the language is essential, not just preferred",
          "type": "boolean"
        },
        "min_years_licensed": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60,
          "description": "The min years licensed argument for find_attorneys. Type: integer."
        },
        "accessibility_needs": {
          "type": "string",
          "maxLength": 200,
          "description": "The accessibility needs argument for find_attorneys. Type: string."
        },
        "communication": {
          "type": "string",
          "enum": [
            "phone",
            "email",
            "video",
            "in_person",
            "any"
          ],
          "description": "The communication argument for find_attorneys. Type: string. One of: phone, email, video, in_person, any."
        },
        "exclude_attorney_ids": {
          "maxItems": 50,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "description": "The exclude attorney ids argument for find_attorneys. Type: array."
        },
        "priorities": {
          "description": "What matters most, in order. Shifts ranking weights.",
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "price",
              "speed",
              "experience",
              "proximity"
            ]
          }
        },
        "include_unconfirmed_practice_area": {
          "description": "Also include licensed lawyers whose practice areas are not on record (labeled clearly)",
          "type": "boolean"
        },
        "attribution_token": {
          "description": "Signed campaign/partner token issued by ESQ Matching Engine, if the user arrived through a partner link",
          "type": "string",
          "maxLength": 600
        },
        "preference_set_id": {
          "description": "Saved criteria from update_matching_preferences",
          "type": "string",
          "maxLength": 40
        },
        "limit": {
          "type": "integer",
          "minimum": 1,
          "maximum": 10,
          "description": "The limit argument for find_attorneys. Type: integer."
        },
        "verbosity": {
          "description": "compact leaves out the repeated license-check details on each result (status, source and dates stay); default full",
          "type": "string",
          "enum": [
            "full",
            "compact"
          ]
        }
      }
    },
    "name": "find_attorneys",
    "title": "Find a licensed lawyer"
  },
  {
    "description": "Use when the user asks to compare lawyers from find_attorneys (\"which of these is a better fit?\"). Compares 2 to 5 lawyers on practice fit, location, years licensed, fees, availability, data confidence and gaps. Pass match_id to use the user's criteria. Says when prices or timing cannot be compared because the data is unknown.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "attorney_ids": {
          "minItems": 2,
          "maxItems": 5,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "description": "The attorney ids argument for compare_attorneys. Type: array."
        },
        "match_id": {
          "description": "The match_id from find_attorneys, so comparisons use the same criteria",
          "type": "string",
          "maxLength": 40
        },
        "priorities": {
          "description": "What matters most, in order. Shifts ranking weights.",
          "maxItems": 4,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "price",
              "speed",
              "experience",
              "proximity"
            ]
          }
        },
        "criteria": {
          "maxItems": 7,
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "price",
              "timing",
              "experience",
              "location",
              "practice_fit",
              "languages",
              "verification"
            ]
          },
          "description": "The criteria argument for compare_attorneys. Type: array."
        }
      },
      "required": [
        "attorney_ids"
      ]
    },
    "name": "compare_attorneys",
    "title": "Compare lawyers side by side"
  },
  {
    "description": "Use when the user asks what a lawyer or a type of matter will cost. Returns only published fees, confirmed quotes or sourced market figures, each labeled; says plainly when there is not enough data instead of guessing. Not a quote.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "practice_area": {
          "type": "string",
          "maxLength": 80,
          "description": "The practice area argument for estimate_legal_cost. Type: string."
        },
        "description": {
          "description": "Short description of the legal need in the user's words. Used only to pick a practice area; not stored.",
          "type": "string",
          "maxLength": 2000
        },
        "state": {
          "type": "string",
          "minLength": 2,
          "maxLength": 40,
          "description": "US state, two-letter code or name, e.g. CA or California"
        },
        "scope": {
          "type": "string",
          "enum": [
            "consultation_only",
            "limited_scope",
            "full_representation",
            "unknown"
          ],
          "description": "The scope argument for estimate_legal_cost. Type: string. One of: consultation_only, limited_scope, full_representation, unknown."
        },
        "billing_preference": {
          "type": "string",
          "enum": [
            "hourly",
            "flat_fee",
            "contingency",
            "retainer",
            "any"
          ],
          "description": "The billing preference argument for estimate_legal_cost. Type: string. One of: hourly, flat_fee, contingency, retainer, any."
        },
        "budget_max": {
          "description": "Total budget the user mentioned, in US dollars",
          "type": "number",
          "minimum": 0,
          "maximum": 10000000
        },
        "attorney_id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
          "description": "The attorney id argument for estimate_legal_cost. Type: string."
        }
      }
    },
    "name": "estimate_legal_cost",
    "title": "What will representation cost?"
  },
  {
    "description": "Use when the user asks whether a lawyer takes new clients or can meet soon. Returns only what lawyers reported or confirmed, with last-checked time and certainty (reported, tentative, confirmed); unknown when nothing was reported. There is no live calendar access.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "attorney_ids": {
          "minItems": 1,
          "maxItems": 10,
          "type": "array",
          "items": {
            "type": "string",
            "format": "uuid",
            "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
          },
          "description": "The attorney ids argument for check_attorney_availability. Type: array."
        },
        "wanted_by": {
          "description": "Latest acceptable consultation date",
          "type": "string",
          "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
        },
        "time_zone": {
          "type": "string",
          "maxLength": 60,
          "description": "The time zone argument for check_attorney_availability. Type: string."
        },
        "appointment_type": {
          "type": "string",
          "enum": [
            "in_person",
            "phone",
            "video",
            "any"
          ],
          "description": "The appointment type argument for check_attorney_availability. Type: string. One of: in_person, phone, video, any."
        }
      },
      "required": [
        "attorney_ids"
      ]
    },
    "name": "check_attorney_availability",
    "title": "Check if a lawyer is taking clients"
  },
  {
    "description": "Use when the user wants details on one lawyer from a match. Returns license status with its official source and check date, private-client intake evidence, practice areas, service area, fees, availability, languages, data freshness, the directory profile link and a suggested citation. Also returns the exact consent text to show before an introduction.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "attorney_id": {
          "type": "string",
          "format": "uuid",
          "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$",
          "description": "The attorney id argument for get_attorney_profile. Type: string."
        }
      },
      "required": [
        "attorney_id"
      ]
    },
    "name": "get_attorney_profile",
    "title": "Get a lawyer's profile and sources"
  },
  {
    "description": "Save or change matching criteria (location, budget, timing, practice area, language, priorities) for this conversation. No personal contact details. Deleted automatically after 24 hours.",
    "inputSchema": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "properties": {
        "preference_set_id": {
          "description": "Omit to create a new set",
          "type": "string",
          "maxLength": 40
        },
        "criteria": {
          "type": "object",
          "properties": {
            "description": {
              "description": "Short description of the legal need in the user's words. Used only to pick a practice area; not stored.",
              "type": "string",
              "maxLength": 2000
            },
            "practice_area": {
              "description": "Practice area, e.g. 'Landlord-Tenant Law', 'Family Law', 'Criminal Law'",
              "type": "string",
              "maxLength": 80
            },
            "subpractice_area": {
              "type": "string",
              "maxLength": 80
            },
            "matter_type": {
              "type": "string",
              "maxLength": 80
            },
            "category": {
              "type": "string",
              "enum": [
                "civil",
                "criminal",
                "administrative",
                "transactional",
                "family",
                "other"
              ]
            },
            "procedural_stage": {
              "type": "string",
              "enum": [
                "not_started",
                "pre_filing",
                "filed",
                "hearing_scheduled",
                "trial",
                "post_judgment",
                "appeal",
                "transaction",
                "unknown"
              ]
            },
            "client_side": {
              "description": "Which side the user is on. ESQ Matching Engine has no record of which side lawyers usually represent, so results carry a warning to ask.",
              "type": "string",
              "enum": [
                "tenant",
                "landlord",
                "employee",
                "employer",
                "plaintiff",
                "defendant",
                "buyer",
                "seller",
                "other",
                "unknown"
              ]
            },
            "service_needed": {
              "type": "string",
              "enum": [
                "advice_consultation",
                "negotiation",
                "document_preparation",
                "litigation",
                "ongoing_representation",
                "unknown"
              ]
            },
            "state": {
              "type": "string",
              "minLength": 2,
              "maxLength": 40,
              "description": "US state, two-letter code or name, e.g. CA or California"
            },
            "county": {
              "type": "string",
              "maxLength": 80
            },
            "city": {
              "type": "string",
              "maxLength": 80
            },
            "zip": {
              "description": "5-digit ZIP code, only if the user agreed to share it",
              "type": "string",
              "pattern": "^\\d{5}$"
            },
            "court": {
              "type": "string",
              "maxLength": 120
            },
            "remote_ok": {
              "description": "User is willing to work with a lawyer remotely (phone or video) anywhere in the state",
              "type": "boolean"
            },
            "urgency": {
              "type": "string",
              "enum": [
                "emergency",
                "critical_deadline",
                "soon",
                "routine",
                "long_term"
              ]
            },
            "deadline_date": {
              "description": "A deadline the USER reported (hearing, filing, response). ESQ Matching Engine does not verify or calculate deadlines.",
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
            },
            "deadline_type": {
              "type": "string",
              "enum": [
                "hearing",
                "filing",
                "response",
                "other"
              ]
            },
            "consultation_by": {
              "description": "Latest date the user wants a first consultation",
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$"
            },
            "representation_start_by": {
              "type": "string",
              "pattern": "^\\d{4}-\\d{2}-\\d{2}$",
              "description": "Date as YYYY-MM-DD"
            },
            "budget_max": {
              "description": "Total budget the user mentioned, in US dollars",
              "type": "number",
              "minimum": 0,
              "maximum": 10000000
            },
            "budget_min": {
              "type": "number",
              "minimum": 0,
              "maximum": 10000000
            },
            "billing_preference": {
              "type": "string",
              "enum": [
                "hourly",
                "flat_fee",
                "contingency",
                "retainer",
                "any"
              ]
            },
            "max_consultation_fee": {
              "description": "0 means the user wants a free first consultation",
              "type": "number",
              "minimum": 0,
              "maximum": 10000
            },
            "payment_plan_needed": {
              "type": "boolean"
            },
            "reduced_fee_eligible": {
              "description": "User may qualify for pro bono, legal aid or reduced fees",
              "type": "boolean"
            },
            "languages": {
              "maxItems": 5,
              "type": "array",
              "items": {
                "type": "string",
                "maxLength": 40
              }
            },
            "language_required": {
              "description": "True if the language is essential, not just preferred",
              "type": "boolean"
            },
            "min_years_licensed": {
              "type": "integer",
              "minimum": 0,
              "maximum": 60
            },
            "accessibility_needs": {
              "type": "string",
              "maxLength": 200
            },
            "communication": {
              "type": "string",
              "enum": [
                "phone",
                "email",
                "video",
                "in_person",
                "any"
              ]
            },
            "exclude_attorney_ids": {
              "maxItems": 50,
              "type": "array",
              "items": {
                "type": "string",
                "format": "uuid",
                "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"
              }
            },
            "priorities": {
              "description": "What matters most, in order. Shifts ranking weights.",
              "maxItems": 4,
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "price",
                  "speed",
                  "experience",
                  "proximity"
                ]
              }
            },
            "include_unconfirmed_practice_area": {
              "description": "Also include licensed lawyers whose practice areas are not on record (labeled clearly)",
              "type": "boolean"
            }
          },
          "additionalProperties": false,
          "description": "Fields to set or change. Do not include names, emails or phone numbers."
        },
        "clear_fields": {
          "maxItems": 30,
          "type": "array",
          "items": {
            "type": "string",
            "maxLength": 40
          },
          "description": "The clear fields argument for update_matching_preferences. Type: array."
        }
      },
      "required": [
        "criteria"
      ]
    },
    "name": "update_matching_preferences",
    "title": "Save or change matching criteria"
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `lawmatch error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class LawmatchClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).LAWMATCH_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "lawmatch", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: args ?? {} },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): LawmatchClient {
  return new LawmatchClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new LawmatchClient(deps).callTool(name, args);
}
