/**
 * Key lifecycle status by LOG ORDER (matches core/keys.py).
 */

export const STATUS_ACTIVE = "active_at_log_index" as const;
export const STATUS_SUSPECT_WINDOW = "suspect_window" as const;
export const STATUS_REVOKED_BEFORE_ENTRY = "revoked_before_entry" as const;
export const STATUS_NOT_YET_ENROLLED = "not_yet_enrolled" as const;
export const STATUS_UNKNOWN = "unknown" as const;

export type KeyStatus =
  | typeof STATUS_ACTIVE
  | typeof STATUS_SUSPECT_WINDOW
  | typeof STATUS_REVOKED_BEFORE_ENTRY
  | typeof STATUS_NOT_YET_ENROLLED
  | typeof STATUS_UNKNOWN;

export interface IssuerKeyInfo {
  public_key_hex: string;
  enrolled_index: number;
  revoked_index: number | null;
  compromised_from_index: number | null;
}

export function keyStatus(
  keys: Record<string, IssuerKeyInfo>,
  keyId: string,
  entryIndex: number,
): KeyStatus {
  const rec = keys[keyId];
  if (!rec) return STATUS_UNKNOWN;
  if (!Number.isInteger(rec.enrolled_index) || !Number.isInteger(entryIndex)) {
    return STATUS_UNKNOWN;
  }
  if (rec.enrolled_index >= entryIndex) {
    return STATUS_NOT_YET_ENROLLED;
  }
  if (rec.revoked_index !== null && Number.isInteger(rec.revoked_index) && rec.revoked_index <= entryIndex) {
    return STATUS_REVOKED_BEFORE_ENTRY;
  }
  if (
    rec.compromised_from_index !== null &&
    Number.isInteger(rec.compromised_from_index) &&
    rec.compromised_from_index <= entryIndex
  ) {
    return STATUS_SUSPECT_WINDOW;
  }
  return STATUS_ACTIVE;
}
