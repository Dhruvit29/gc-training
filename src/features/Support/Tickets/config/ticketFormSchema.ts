// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type FieldInputType = 'text' | 'textarea' | 'select';

/**
 * Describes a single dynamic context field shown in the Create Ticket form
 * and rendered as a labelled row in the Ticket Details view.
 *
 * - `key`       — matches the JSON key in `TicketDetails.metadata`
 * - `label`     — human-readable label shown in the UI
 * - `inputType` — controls which input widget is rendered
 * - `required`  — whether the field must be filled before submitting
 * - `options`   — exhaustive list of allowed values for `select` inputs
 */
export interface FieldConfig {
  key: string;
  label: string;
  inputType: FieldInputType;
  required: boolean;
  options?: string[];
}

// ---------------------------------------------------------------------------
// Shared field definitions
// Centralised so each field's label/type is defined once and reused across
// the schema entries that reference it.
// ---------------------------------------------------------------------------

const LEVELS = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];

const FIELD_BKID: FieldConfig           = { key: 'bkId',             label: 'BKID',                inputType: 'text',     required: true };
const FIELD_BAPS_ID: FieldConfig        = { key: 'bapsId',           label: 'BAPS ID',              inputType: 'text',     required: true };
const FIELD_NAME: FieldConfig           = { key: 'name',             label: 'Name',                 inputType: 'text',     required: true };
const FIELD_CLASS_NAME: FieldConfig     = { key: 'className',        label: 'Class Name',           inputType: 'text',     required: true };
const FIELD_LEVEL: FieldConfig          = { key: 'level',            label: 'Level',                inputType: 'select',   required: true, options: LEVELS };
const FIELD_CENTER: FieldConfig         = { key: 'center',           label: 'Center',               inputType: 'text',     required: true };
const FIELD_ISSUE_DESC: FieldConfig     = { key: 'issueDescription', label: 'Issue Description',    inputType: 'textarea', required: true };
const FIELD_ACCESS_ROLE: FieldConfig    = { key: 'accessRole',       label: 'Access Role Needed',   inputType: 'text',     required: true };
const FIELD_CURRENT_LEVEL: FieldConfig  = { key: 'currentLevel',     label: 'Current Level',        inputType: 'select',   required: true, options: LEVELS };
const FIELD_REQ_LEVEL: FieldConfig      = { key: 'requestedLevel',   label: 'Requested Level',      inputType: 'select',   required: true, options: LEVELS };
const FIELD_CURRENT_CENTER: FieldConfig = { key: 'currentCenter',    label: 'Current Center',       inputType: 'text',     required: true };
const FIELD_REQ_CENTER: FieldConfig     = { key: 'requestedCenter',  label: 'Requested Center',     inputType: 'text',     required: true };
const FIELD_CURRENT_REGION: FieldConfig = { key: 'currentRegion',    label: 'Current Region',       inputType: 'text',     required: true };
const FIELD_REQ_REGION: FieldConfig     = { key: 'requestedRegion',  label: 'Requested Region',     inputType: 'text',     required: true };
const FIELD_ACTION_TYPE: FieldConfig    = { key: 'actionType',       label: 'Action Type',          inputType: 'select',   required: true, options: ['Update', 'Insert'] };
const FIELD_AGL_RECEIVED: FieldConfig   = { key: 'aglReceived',      label: 'AGL Received?',        inputType: 'select',   required: true, options: ['Yes', 'No'] };
const FIELD_ACCESS_ISSUE: FieldConfig   = { key: 'accessIssueType',  label: 'Access Issue Type',    inputType: 'select',   required: true, options: ['Not able to Edit', 'Not able to See'] };

// ---------------------------------------------------------------------------
// Schema map
//
// Keys are `{topicName}::{subTopicName}` — must match the `name` values
// returned by the backend topic / sub-topic lookup endpoints exactly.
//
// Returns [] (no extra fields) for "Others" and any unknown combination.
// ---------------------------------------------------------------------------

const SCHEMA: Record<string, FieldConfig[]> = {
  // ── Password Reset ────────────────────────────────────────────────────────
  'Password Reset::Karyakar Password': [
    FIELD_BAPS_ID,
  ],
  'Password Reset::Azure Profile Issue': [
    FIELD_BAPS_ID,
  ],

  // ── Resource Access Issues ────────────────────────────────────────────────
  'Resource Access Issues::SharePoint Files Access Issue': [
    FIELD_ACCESS_ROLE,
  ],
  'Resource Access Issues::Gujarati Admin Web Access Issue': [
    FIELD_ACCESS_ROLE,
  ],

  // ── Student Transfer ──────────────────────────────────────────────────────
  'Student Transfer::Level Transfer': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME,
    FIELD_CURRENT_LEVEL, FIELD_REQ_LEVEL, FIELD_CENTER,
  ],
  'Student Transfer::Center Transfer': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME,
    FIELD_LEVEL, FIELD_CURRENT_CENTER, FIELD_REQ_CENTER,
  ],
  'Student Transfer::Region Transfer': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME,
    FIELD_LEVEL, FIELD_CENTER, FIELD_CURRENT_REGION, FIELD_REQ_REGION,
  ],

  // ── Gujarati Admin Web App ────────────────────────────────────────────────
  'Gujarati Admin Web App::Attendance': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME, FIELD_LEVEL, FIELD_CENTER, FIELD_ISSUE_DESC,
  ],
  'Gujarati Admin Web App::Grades': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME, FIELD_LEVEL, FIELD_CENTER,
    FIELD_ISSUE_DESC, FIELD_ACTION_TYPE,
  ],
  'Gujarati Admin Web App::Registration': [
    FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME, FIELD_LEVEL, FIELD_CENTER, FIELD_ISSUE_DESC,
  ],
  'Gujarati Admin Web App::Book Distribution': [
    FIELD_BKID, FIELD_NAME, FIELD_LEVEL, FIELD_CENTER, FIELD_ISSUE_DESC, FIELD_AGL_RECEIVED,
  ],
  'Gujarati Admin Web App::Reports': [
    FIELD_BKID, FIELD_NAME, FIELD_ISSUE_DESC,
  ],
  'Gujarati Admin Web App::Support': [
    FIELD_BKID, FIELD_NAME, FIELD_ISSUE_DESC,
  ],
  'Gujarati Admin Web App::Training': [
    FIELD_BKID, FIELD_NAME, FIELD_ISSUE_DESC,
  ],
  'Gujarati Admin Web App::Role Based Access': [
    FIELD_BKID, FIELD_NAME, FIELD_ISSUE_DESC, FIELD_ACCESS_ISSUE,
  ],

  // ── Others ────────────────────────────────────────────────────────────────
  // No extra context fields — standard description only.
};

// ---------------------------------------------------------------------------
// Sub-topic defaults — type + priority codes auto-set on sub-topic selection
// ---------------------------------------------------------------------------

export interface SubTopicDefaults {
  /** Code value from gc_ticket_type (e.g. 'ISSUE', 'REQUEST') */
  defaultTypeCode: string;
  /** Code value from gc_ticket_priority (e.g. 'HIGH', 'MEDIUM') */
  defaultPriorityCode: string;
}

const DEFAULTS: Record<string, SubTopicDefaults> = {
  'Password Reset::Karyakar Password':                    { defaultTypeCode: 'SUPPORT', defaultPriorityCode: 'HIGH'   },
  'Password Reset::Azure Profile Issue':                  { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'HIGH'   },
  'Resource Access Issues::SharePoint Files Access Issue':   { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'MEDIUM' },
  'Resource Access Issues::Gujarati Admin Web Access Issue': { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'HIGH'   },
  'Student Transfer::Level Transfer':                     { defaultTypeCode: 'REQUEST', defaultPriorityCode: 'MEDIUM' },
  'Student Transfer::Center Transfer':                    { defaultTypeCode: 'REQUEST', defaultPriorityCode: 'MEDIUM' },
  'Student Transfer::Region Transfer':                    { defaultTypeCode: 'REQUEST', defaultPriorityCode: 'MEDIUM' },
  'Gujarati Admin Web App::Attendance':                   { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'MEDIUM' },
  'Gujarati Admin Web App::Grades':                       { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'HIGH'   },
  'Gujarati Admin Web App::Registration':                 { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'HIGH'   },
  'Gujarati Admin Web App::Book Distribution':            { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'MEDIUM' },
  'Gujarati Admin Web App::Reports':                      { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'LOW'    },
  'Gujarati Admin Web App::Support':                      { defaultTypeCode: 'SUPPORT', defaultPriorityCode: 'LOW'    },
  'Gujarati Admin Web App::Training':                     { defaultTypeCode: 'SUPPORT', defaultPriorityCode: 'LOW'    },
  'Gujarati Admin Web App::Role Based Access':            { defaultTypeCode: 'ISSUE',   defaultPriorityCode: 'HIGH'   },
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns the list of dynamic context fields for the given topic + sub-topic
 * combination.  Imported by `CreateTicketDialog` (form rendering) and
 * `TicketDetails` (read-back display and edit mode).
 *
 * Returns an empty array for "Others" or any topic/sub-topic pair that has
 * no extra context fields, so callers never need to null-check.
 *
 * @example
 *   const fields = getFieldSchema('Student Transfer', 'Level Transfer');
 *   // → [FIELD_BKID, FIELD_NAME, FIELD_CLASS_NAME, FIELD_CURRENT_LEVEL, ...]
 */
export const getFieldSchema = (
  topicName: string,
  subTopicName: string
): FieldConfig[] => SCHEMA[`${topicName}::${subTopicName}`] ?? [];

/**
 * Builds the values map used to display context fields in view mode.
 *
 * Several schema keys (bkId, name, className, level, center, requirements)
 * are stored as direct columns on the ticket rather than inside the metadata
 * JSON.  This helper merges both sources so schema-driven renderers always
 * find the value regardless of where it is stored.
 *
 * Direct-column values take precedence over any duplicate key in metadata.
 */
export const buildContextValues = (
  ticket: {
    bkId?: string | number | null;
    name?: string | null;
    className?: string | null;
    level?: string | null;
    center?: string | null;
    requirements?: string | null;
  },
  parsedMetadata: Record<string, string>
): Record<string, string> => {
  const direct: Record<string, string> = {};
  if (ticket.bkId != null)        direct['bkId']        = String(ticket.bkId);
  if (ticket.name)                direct['name']         = ticket.name;
  if (ticket.className)           direct['className']    = ticket.className;
  if (ticket.level)               direct['level']        = ticket.level;
  if (ticket.center)              direct['center']       = ticket.center;
  if (ticket.requirements)        direct['requirements'] = ticket.requirements;
  // metadata JSON values fill in the rest (issueDescription, accessRole, etc.)
  return { ...parsedMetadata, ...direct };
};

/**
 * Returns the default type and priority codes for the given topic + sub-topic,
 * or null for "Others" / unknown combinations.
 *
 * Callers should resolve the codes to numeric IDs against the runtime
 * lookup lists returned by useTypes() / usePriorities().
 */
export const getSubTopicDefaults = (
  topicName: string,
  subTopicName: string
): SubTopicDefaults | null => DEFAULTS[`${topicName}::${subTopicName}`] ?? null;
