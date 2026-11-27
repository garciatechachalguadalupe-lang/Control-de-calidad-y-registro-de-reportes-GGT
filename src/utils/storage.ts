import {
  createEmptyDefectRows,
  createEmptyVerificationRows,
  DraftState,
  INITIAL_METADATA,
  SavedSheetRecord,
} from '../types/verification';

const DRAFT_STORAGE_KEY = 'qc_verification_draft_v1';
const RECORDS_STORAGE_KEY = 'qc_verification_records_v1';

export function loadDraft(): DraftState {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return {
        activeRecordId: null,
        metadata: INITIAL_METADATA,
        verificationRows: createEmptyVerificationRows(5),
        defectRows: createEmptyDefectRows(5),
        lastSavedAt: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DraftState>;
    return {
      activeRecordId: parsed.activeRecordId ?? null,
      metadata: { ...INITIAL_METADATA, ...(parsed.metadata ?? {}) },
      verificationRows:
        Array.isArray(parsed.verificationRows) && parsed.verificationRows.length > 0
          ? parsed.verificationRows
          : createEmptyVerificationRows(5),
      defectRows:
        Array.isArray(parsed.defectRows) && parsed.defectRows.length > 0
          ? parsed.defectRows
          : createEmptyDefectRows(5),
      lastSavedAt: parsed.lastSavedAt ?? null,
    };
  } catch {
    return {
      activeRecordId: null,
      metadata: INITIAL_METADATA,
      verificationRows: createEmptyVerificationRows(5),
      defectRows: createEmptyDefectRows(5),
      lastSavedAt: null,
    };
  }
}

export function saveDraft(draft: DraftState): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore quota/storage errors silently
  }
}

export function loadSavedRecords(): SavedSheetRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedRecords(records: SavedSheetRecord[]): void {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota/storage errors silently
  }
}
