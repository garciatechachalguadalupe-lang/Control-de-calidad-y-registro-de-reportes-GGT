import { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Code2,
  Database,
  Eye,
  FileSpreadsheet,
  Image as ImageIcon,
  Printer,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  createEmptyDefectRows,
  createEmptyVerificationRows,
  DefectRow,
  INITIAL_METADATA,
  SAMPLE_DEFECT_ROWS,
  SAMPLE_HISTORY_RECORDS,
  SAMPLE_METADATA,
  SAMPLE_VERIFICATION_ROWS,
  SavedSheetRecord,
  SheetMetadata,
  VerificationRow,
} from './types/verification';
import { VerificationSheet } from './components/VerificationSheet';
import { CodePreview } from './components/CodePreview';
import { SavedRecordsPanel } from './components/SavedRecordsPanel';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import {
  loadDraft,
  loadSavedRecords,
  persistSavedRecords,
  saveDraft,
} from './utils/storage';

type ActiveTab = 'preview' | 'records' | 'analytics' | 'code' | 'reference';

export default function App() {
  const [initialDraft] = useState(() => loadDraft());

  const [activeTab, setActiveTab] = useState<ActiveTab>('preview');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(
    initialDraft.activeRecordId
  );
  const [metadata, setMetadata] = useState<SheetMetadata>(initialDraft.metadata);
  const [verificationRows, setVerificationRows] = useState<VerificationRow[]>(
    initialDraft.verificationRows
  );
  const [defectRows, setDefectRows] = useState<DefectRow[]>(
    initialDraft.defectRows
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(
    initialDraft.lastSavedAt
  );
  const [savedRecords, setSavedRecords] = useState<SavedSheetRecord[]>(() =>
    loadSavedRecords()
  );
  const [justSavedRecord, setJustSavedRecord] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Guardado automático de avances locales ante cualquier cambio
  useEffect(() => {
    const now = new Date().toISOString();
    saveDraft({
      activeRecordId,
      metadata,
      verificationRows,
      defectRows,
      lastSavedAt: now,
    });
    setLastSavedAt(now);
  }, [activeRecordId, metadata, verificationRows, defectRows]);

  const handleMetadataChange = (field: keyof SheetMetadata, value: string) => {
    setMetadata((prev) => ({ ...prev, [field]: value }));
  };

  const handleVerificationChange = (
    index: number,
    field: keyof VerificationRow,
    value: string
  ) => {
    setVerificationRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleAddVerificationRow = () => {
    setVerificationRows((prev) => [
      ...prev,
      {
        id: `VC-${String(prev.length + 1).padStart(2, '0')}`,
        criterio: '',
        estandarEsperado: '',
        estado: '',
        observaciones: '',
      },
    ]);
  };

  const handleRemoveVerificationRow = (index: number) => {
    setVerificationRows((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const handleDefectChange = (
    index: number,
    field: keyof DefectRow,
    value: string
  ) => {
    setDefectRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const handleAddDefectRow = () => {
    setDefectRows((prev) => [
      ...prev,
      {
        idDefecto: `DF-${String(prev.length + 1).padStart(2, '0')}`,
        descripcion: '',
        severidad: '',
        cantidadAfectada: '',
        causaRaiz: '',
        estado: '',
      },
    ]);
  };

  const handleRemoveDefectRow = (index: number) => {
    setDefectRows((prev) =>
      prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev
    );
  };

  const handleSaveRecord = () => {
    const now = new Date().toISOString();
    const recordId = activeRecordId ?? `rec_${Date.now()}`;
    const newRecord: SavedSheetRecord = {
      recordId,
      updatedAt: now,
      metadata,
      verificationRows,
      defectRows,
    };

    setSavedRecords((prev) => {
      const exists = prev.some((r) => r.recordId === recordId);
      const updated = exists
        ? prev.map((r) => (r.recordId === recordId ? newRecord : r))
        : [newRecord, ...prev];
      persistSavedRecords(updated);
      return updated;
    });

    setActiveRecordId(recordId);
    setJustSavedRecord(true);
    setTimeout(() => setJustSavedRecord(false), 2000);
  };

  const handleOpenRecord = (record: SavedSheetRecord) => {
    setActiveRecordId(record.recordId);
    setMetadata(record.metadata);
    setVerificationRows(record.verificationRows);
    setDefectRows(record.defectRows);
    setActiveTab('preview');
  };

  const handleDeleteRecord = (recordId: string) => {
    setSavedRecords((prev) => {
      const updated = prev.filter((r) => r.recordId !== recordId);
      persistSavedRecords(updated);
      return updated;
    });
    if (activeRecordId === recordId) {
      setActiveRecordId(null);
    }
  };

  const handleImportRecords = (imported: SavedSheetRecord[]) => {
    setSavedRecords((prev) => {
      const existingIds = new Set(prev.map((r) => r.recordId));
      const merged = [
        ...imported.filter((item) => !existingIds.has(item.recordId)),
        ...prev,
      ];
      persistSavedRecords(merged);
      return merged;
    });
  };

  const handleLoadSampleHistory = () => {
    handleImportRecords(SAMPLE_HISTORY_RECORDS);
  };

  const handleLoadSample = () => {
    setActiveRecordId(null);
    setMetadata(SAMPLE_METADATA);
    setVerificationRows(SAMPLE_VERIFICATION_ROWS);
    setDefectRows(SAMPLE_DEFECT_ROWS);
    setActiveTab('preview');
  };

  const handleReset = () => {
    setActiveRecordId(null);
    setMetadata(INITIAL_METADATA);
    setVerificationRows(createEmptyVerificationRows(5));
    setDefectRows(createEmptyDefectRows(5));
  };

  const handlePrint = () => {
    if (activeTab !== 'preview') {
      setActiveTab('preview');
      setTimeout(() => window.print(), 100);
    } else {
      window.print();
    }
  };

  const formattedLastSaved = lastSavedAt
    ? new Intl.DateTimeFormat('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(lastSavedAt))
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Barra superior (oculta al imprimir) */}
      <header className="bg-white border-b border-slate-200 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('preview');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Hoja de Verificación
          </a>

          <nav
            aria-label="Vistas del documento"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'preview'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Vista previa
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'records'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Registros ({savedRecords.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'analytics'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Gráficas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'code'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Código HTML
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reference')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'reference'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Boceto original
            </button>
          </nav>

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Área principal */}
      <main
        id="top"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 print:p-0 print:max-w-none"
      >
        {activeTab === 'preview' && (
          <div className="space-y-4">
            {/* Barra contextual de formulario */}
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {activeRecordId
                    ? 'Editando registro guardado'
                    : 'Borrador en curso'}
                </span>
                {formattedLastSaved && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Avance guardado localmente ({formattedLastSaved})
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveRecord}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  {justSavedRecord ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Registro guardado
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      {activeRecordId ? 'Actualizar registro' : 'Guardar registro'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Cargar ejemplo
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Nueva hoja
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Imprimir
                </button>
              </div>
            </div>

            <VerificationSheet
              metadata={metadata}
              onMetadataChange={handleMetadataChange}
              verificationRows={verificationRows}
              onVerificationChange={handleVerificationChange}
              onAddVerificationRow={handleAddVerificationRow}
              onRemoveVerificationRow={handleRemoveVerificationRow}
              defectRows={defectRows}
              onDefectChange={handleDefectChange}
              onAddDefectRow={handleAddDefectRow}
              onRemoveDefectRow={handleRemoveDefectRow}
            />
          </div>
        )}

        {activeTab === 'records' && (
          <SavedRecordsPanel
            records={savedRecords}
            activeRecordId={activeRecordId}
            onOpenRecord={handleOpenRecord}
            onDeleteRecord={handleDeleteRecord}
            onSaveCurrentAsNew={() => {
              handleSaveRecord();
            }}
            onImportRecords={handleImportRecords}
            onGoToForm={() => setActiveTab('preview')}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            records={savedRecords}
            onOpenRecord={handleOpenRecord}
            onSaveCurrentAsNew={() => {
              handleSaveRecord();
            }}
            onLoadSampleHistory={handleLoadSampleHistory}
            onGoToForm={() => setActiveTab('preview')}
          />
        )}

        {activeTab === 'code' && <CodePreview />}

        {activeTab === 'reference' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Análisis del diseño manuscrito
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cada bloque de la libreta se tradujo a componentes HTML5 semánticos y utilidades
                responsivas de Tailwind CSS manteniendo la jerarquía visual exacta:
              </p>
              <ul className="space-y-2.5 text-sm text-slate-700 list-disc pl-5">
                <li>
                  <span className="font-semibold text-slate-900">Cabecera de formato:</span>{' '}
                  emblema izquierdo, título centrado y recuadro sombreado derecho para folio.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">Datos generales:</span>{' '}
                  dos columnas responsivas con Fecha y hora, Proceso, Lote, Tamaño de muestra,
                  Inspector responsable y Resultado.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">Tabla de verificación:</span>{' '}
                  columnas ID, Criterio o punto de control, Estándar esperado, grupo Estado
                  (Cumple, No cumple, N/A) y Observaciones.
                </li>
                <li>
                  <span className="font-semibold text-slate-900">Registro de defectos:</span>{' '}
                  ID Defecto, Descripción del defecto, Severidad, Cantidad afectada, Causa raíz
                  probable y Estado.
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-3 sm:p-4">
              {!imageError ? (
                <img
                  src="/assets/aistudio/image_58a45ebd.png"
                  alt="Boceto manuscrito original de Hoja de Verificación y Control de calidad"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-auto rounded border border-slate-200 object-contain max-h-[760px]"
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-100 rounded border border-slate-200 text-center">
                  <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                  <p className="text-sm font-medium text-slate-700">
                    Boceto de referencia no disponible
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
