export type VerificationStatus = 'cumple' | 'no_cumple' | 'na' | '';

export interface SheetMetadata {
  folio: string;
  fechaHora: string;
  proceso: string;
  lote: string;
  tamanoMuestra: string;
  inspectorResponsable: string;
  resultado: string;
}

export interface VerificationRow {
  id: string;
  criterio: string;
  estandarEsperado: string;
  estado: VerificationStatus;
  observaciones: string;
}

export interface DefectRow {
  idDefecto: string;
  descripcion: string;
  severidad: string;
  cantidadAfectada: string;
  causaRaiz: string;
  estado: string;
}

export interface SavedSheetRecord {
  recordId: string;
  updatedAt: string;
  metadata: SheetMetadata;
  verificationRows: VerificationRow[];
  defectRows: DefectRow[];
}

export interface DraftState {
  activeRecordId: string | null;
  metadata: SheetMetadata;
  verificationRows: VerificationRow[];
  defectRows: DefectRow[];
  lastSavedAt: string | null;
}

export const INITIAL_METADATA: SheetMetadata = {
  folio: '',
  fechaHora: '',
  proceso: '',
  lote: '',
  tamanoMuestra: '',
  inspectorResponsable: '',
  resultado: '',
};

export const createEmptyVerificationRows = (count = 5): VerificationRow[] =>
  Array.from({ length: count }, (_, idx) => ({
    id: `VC-0${idx + 1}`,
    criterio: '',
    estandarEsperado: '',
    estado: '',
    observaciones: '',
  }));

export const createEmptyDefectRows = (count = 5): DefectRow[] =>
  Array.from({ length: count }, (_, idx) => ({
    idDefecto: `DF-0${idx + 1}`,
    descripcion: '',
    severidad: '',
    cantidadAfectada: '',
    causaRaiz: '',
    estado: '',
  }));

export const SAMPLE_METADATA: SheetMetadata = {
  folio: 'QC-2026-0418',
  fechaHora: '2026-11-19 09:30',
  proceso: 'Ensamble de carcasa superior',
  lote: 'L-2026-884A',
  tamanoMuestra: '25 unidades',
  inspectorResponsable: 'G. García',
  resultado: 'Aprobado con observaciones',
};

export const SAMPLE_VERIFICATION_ROWS: VerificationRow[] = [
  {
    id: 'VC-01',
    criterio: 'Integridad dimensional de carcasa',
    estandarEsperado: '120.0 mm ± 0.5 mm',
    estado: 'cumple',
    observaciones: 'Dentro de tolerancia en las 25 piezas',
  },
  {
    id: 'VC-02',
    criterio: 'Alineación de sellado perimetral',
    estandarEsperado: 'Sin holgura visible (> 0.2 mm)',
    estado: 'cumple',
    observaciones: 'Ajuste uniforme',
  },
  {
    id: 'VC-03',
    criterio: 'Acabado superficial sin rayaduras',
    estandarEsperado: '0 defectos cosméticos en cara A',
    estado: 'no_cumple',
    observaciones: '2 piezas con marcas leves en borde',
  },
  {
    id: 'VC-04',
    criterio: 'Torque de tornillería de fijación',
    estandarEsperado: '2.4 N·m ± 0.1 N·m',
    estado: 'cumple',
    observaciones: 'Verificado con torquímetro calibrado',
  },
  {
    id: 'VC-05',
    criterio: 'Etiquetado de trazabilidad y código',
    estandarEsperado: 'Lectura óptica legible al 100%',
    estado: 'na',
    observaciones: 'Se aplica en estación posterior',
  },
];

export const SAMPLE_DEFECT_ROWS: DefectRow[] = [
  {
    idDefecto: 'DF-01',
    descripcion: 'Rayadura superficial en borde lateral derecho',
    severidad: 'Menor',
    cantidadAfectada: '2',
    causaRaiz: 'Fricción en bandeja de traslado',
    estado: 'Reproceso',
  },
  {
    idDefecto: 'DF-02',
    descripcion: 'Rebaba plástica en orificio de montaje',
    severidad: 'Moderada',
    cantidadAfectada: '1',
    causaRaiz: 'Desgaste parcial en molde #4',
    estado: 'Contención',
  },
  {
    idDefecto: 'DF-03',
    descripcion: '',
    severidad: '',
    cantidadAfectada: '',
    causaRaiz: '',
    estado: '',
  },
  {
    idDefecto: 'DF-04',
    descripcion: '',
    severidad: '',
    cantidadAfectada: '',
    causaRaiz: '',
    estado: '',
  },
  {
    idDefecto: 'DF-05',
    descripcion: '',
    severidad: '',
    cantidadAfectada: '',
    causaRaiz: '',
    estado: '',
  },
];

export const SAMPLE_HISTORY_RECORDS: SavedSheetRecord[] = [
  {
    recordId: 'sample_hist_1',
    updatedAt: '2026-11-12T10:15:00.000Z',
    metadata: {
      folio: 'QC-2026-0401',
      fechaHora: '2026-11-12 10:15',
      proceso: 'Ensamble de carcasa superior',
      lote: 'L-2026-850A',
      tamanoMuestra: '25 unidades',
      inspectorResponsable: 'G. García',
      resultado: 'Aprobado',
    },
    verificationRows: [
      { id: 'VC-01', criterio: 'Integridad dimensional', estandarEsperado: '120.0 ± 0.5 mm', estado: 'cumple', observaciones: 'OK' },
      { id: 'VC-02', criterio: 'Sellado perimetral', estandarEsperado: 'Sin holgura', estado: 'cumple', observaciones: 'OK' },
      { id: 'VC-03', criterio: 'Acabado superficial', estandarEsperado: '0 defectos cara A', estado: 'cumple', observaciones: 'Limpio' },
      { id: 'VC-04', criterio: 'Torque de tornillería', estandarEsperado: '2.4 ± 0.1 N·m', estado: 'cumple', observaciones: 'Calibrado' },
      { id: 'VC-05', criterio: 'Etiquetado trazabilidad', estandarEsperado: '100% legible', estado: 'cumple', observaciones: 'OK' },
    ],
    defectRows: [
      { idDefecto: 'DF-01', descripcion: '', severidad: '', cantidadAfectada: '', causaRaiz: '', estado: '' },
    ],
  },
  {
    recordId: 'sample_hist_2',
    updatedAt: '2026-11-15T14:40:00.000Z',
    metadata: {
      folio: 'QC-2026-0409',
      fechaHora: '2026-11-15 14:40',
      proceso: 'Ensamble de carcasa superior',
      lote: 'L-2026-862B',
      tamanoMuestra: '25 unidades',
      inspectorResponsable: 'M. Torres',
      resultado: 'Rechazado',
    },
    verificationRows: [
      { id: 'VC-01', criterio: 'Integridad dimensional', estandarEsperado: '120.0 ± 0.5 mm', estado: 'no_cumple', observaciones: 'Desviación +0.8 mm en 4 piezas' },
      { id: 'VC-02', criterio: 'Sellado perimetral', estandarEsperado: 'Sin holgura', estado: 'no_cumple', observaciones: 'Falla de ajuste por deformación' },
      { id: 'VC-03', criterio: 'Acabado superficial', estandarEsperado: '0 defectos cara A', estado: 'no_cumple', observaciones: 'Rayaduras por bandeja' },
      { id: 'VC-04', criterio: 'Torque de tornillería', estandarEsperado: '2.4 ± 0.1 N·m', estado: 'cumple', observaciones: 'Dentro de rango' },
      { id: 'VC-05', criterio: 'Etiquetado trazabilidad', estandarEsperado: '100% legible', estado: 'cumple', observaciones: 'OK' },
    ],
    defectRows: [
      { idDefecto: 'DF-01', descripcion: 'Deformación en borde lateral', severidad: 'Crítica', cantidadAfectada: '4', causaRaiz: 'Temperatura elevada en inyección', estado: 'Contención' },
      { idDefecto: 'DF-02', descripcion: 'Rayadura cosmética en cara A', severidad: 'Moderada', cantidadAfectada: '3', causaRaiz: 'Bandeja sin separador', estado: 'Reproceso' },
    ],
  },
  {
    recordId: 'sample_hist_3',
    updatedAt: '2026-11-19T09:30:00.000Z',
    metadata: {
      folio: 'QC-2026-0418',
      fechaHora: '2026-11-19 09:30',
      proceso: 'Ensamble de carcasa superior',
      lote: 'L-2026-884A',
      tamanoMuestra: '25 unidades',
      inspectorResponsable: 'G. García',
      resultado: 'Aprobado con observaciones',
    },
    verificationRows: [
      { id: 'VC-01', criterio: 'Integridad dimensional', estandarEsperado: '120.0 ± 0.5 mm', estado: 'cumple', observaciones: 'Corregido parámetro térmico' },
      { id: 'VC-02', criterio: 'Sellado perimetral', estandarEsperado: 'Sin holgura', estado: 'cumple', observaciones: 'Ajuste uniforme' },
      { id: 'VC-03', criterio: 'Acabado superficial', estandarEsperado: '0 defectos cara A', estado: 'no_cumple', observaciones: '2 piezas con marcas leves' },
      { id: 'VC-04', criterio: 'Torque de tornillería', estandarEsperado: '2.4 ± 0.1 N·m', estado: 'cumple', observaciones: 'OK' },
      { id: 'VC-05', criterio: 'Etiquetado trazabilidad', estandarEsperado: '100% legible', estado: 'na', observaciones: 'Estación posterior' },
    ],
    defectRows: [
      { idDefecto: 'DF-01', descripcion: 'Rayadura superficial leve', severidad: 'Menor', cantidadAfectada: '2', causaRaiz: 'Fricción en traslado', estado: 'Reproceso' },
    ],
  },
  {
    recordId: 'sample_hist_4',
    updatedAt: '2026-11-24T11:20:00.000Z',
    metadata: {
      folio: 'QC-2026-0426',
      fechaHora: '2026-11-24 11:20',
      proceso: 'Ensamble de carcasa superior',
      lote: 'L-2026-901C',
      tamanoMuestra: '30 unidades',
      inspectorResponsable: 'G. García',
      resultado: 'Aprobado',
    },
    verificationRows: [
      { id: 'VC-01', criterio: 'Integridad dimensional', estandarEsperado: '120.0 ± 0.5 mm', estado: 'cumple', observaciones: 'Estable' },
      { id: 'VC-02', criterio: 'Sellado perimetral', estandarEsperado: 'Sin holgura', estado: 'cumple', observaciones: 'Estable' },
      { id: 'VC-03', criterio: 'Acabado superficial', estandarEsperado: '0 defectos cara A', estado: 'cumple', observaciones: 'Separadores instalados' },
      { id: 'VC-04', criterio: 'Torque de tornillería', estandarEsperado: '2.4 ± 0.1 N·m', estado: 'cumple', observaciones: 'OK' },
      { id: 'VC-05', criterio: 'Etiquetado trazabilidad', estandarEsperado: '100% legible', estado: 'cumple', observaciones: '100% lectura' },
    ],
    defectRows: [
      { idDefecto: 'DF-01', descripcion: 'Rebaba mínima en pestaña', severidad: 'Menor', cantidadAfectada: '1', causaRaiz: 'Desgaste menor de molde', estado: 'Cerrado' },
    ],
  },
];
