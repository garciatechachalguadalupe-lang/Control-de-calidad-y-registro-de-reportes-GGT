import React, { useRef, useState } from 'react';
import {
  Download,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { SavedSheetRecord } from '../types/verification';

interface SavedRecordsPanelProps {
  records: SavedSheetRecord[];
  activeRecordId: string | null;
  onOpenRecord: (record: SavedSheetRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onSaveCurrentAsNew: () => void;
  onImportRecords: (imported: SavedSheetRecord[]) => void;
  onGoToForm: () => void;
}

export const SavedRecordsPanel: React.FC<SavedRecordsPanelProps> = ({
  records,
  activeRecordId,
  onOpenRecord,
  onDeleteRecord,
  onSaveCurrentAsNew,
  onImportRecords,
  onGoToForm,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredRecords = records.filter((record) => {
    if (!normalizedQuery) return true;
    const { folio, proceso, lote, inspectorResponsable, resultado } =
      record.metadata;
    return [folio, proceso, lote, inspectorResponsable, resultado]
      .join(' ')
      .toLowerCase()
      .includes(normalizedQuery);
  });

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(records, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registros-verificacion-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          setImportError('El archivo JSON debe contener un arreglo de registros.');
          return;
        }
        const valid = parsed.filter(
          (item): item is SavedSheetRecord =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.recordId === 'string' &&
            typeof item.metadata === 'object' &&
            Array.isArray(item.verificationRows) &&
            Array.isArray(item.defectRows)
        );
        if (valid.length === 0) {
          setImportError('No se encontraron registros válidos en el archivo.');
          return;
        }
        onImportRecords(valid);
      } catch {
        setImportError('No se pudo leer el archivo JSON seleccionado.');
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Registros guardados
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Historial almacenado localmente en este navegador. Tus avances actuales también se guardan automáticamente mientras escribes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar JSON
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              disabled={records.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar JSON
            </button>
            <button
              type="button"
              onClick={onSaveCurrentAsNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Guardar hoja actual
            </button>
          </div>
        </div>

        {importError && (
          <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
            {importError}
          </div>
        )}

        {records.length > 0 && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por folio, proceso, lote o inspector..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
            />
          </div>
        )}

        {records.length === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-md py-12 px-6 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              Aún no hay hojas guardadas en el historial
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Completa el formulario de verificación y presiona &ldquo;Guardar registro&rdquo; para almacenar una copia aquí y consultarla cuando la necesites.
            </p>
            <div className="pt-1 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onGoToForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Ir al formulario
              </button>
            </div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="border border-slate-200 rounded-md py-8 px-6 text-center text-sm text-slate-500">
            No se encontraron registros que coincidan con &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead className="bg-slate-50 text-slate-700 text-xs">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-left font-semibold">
                    Folio / Lote
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-left font-semibold">
                    Proceso e inspector
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-left font-semibold">
                    Resultado
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-right font-semibold">
                    Resumen
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-left font-semibold">
                    Guardado
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2.5 text-right font-semibold">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRecords.map((record) => {
                  const cumple = record.verificationRows.filter(
                    (r) => r.estado === 'cumple'
                  ).length;
                  const noCumple = record.verificationRows.filter(
                    (r) => r.estado === 'no_cumple'
                  ).length;
                  const defectsCount = record.defectRows.filter(
                    (d) => d.descripcion.trim() !== ''
                  ).length;
                  const isCurrent = record.recordId === activeRecordId;

                  return (
                    <tr
                      key={record.recordId}
                      className={`transition-colors ${
                        isCurrent ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="px-3 py-2.5 align-top">
                        <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {record.metadata.folio || 'Sin folio'}
                          {isCurrent && (
                            <span className="ml-2 font-sans font-normal text-slate-500">
                              · En edición
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          Lote: {record.metadata.lote || '—'}
                        </div>
                      </td>

                      <td className="px-3 py-2.5 align-top">
                        <div className="text-sm text-slate-900 font-medium">
                          {record.metadata.proceso || 'Sin proceso especificado'}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {record.metadata.inspectorResponsable || 'Sin inspector'}
                          {record.metadata.fechaHora
                            ? ` · ${record.metadata.fechaHora}`
                            : ''}
                        </div>
                      </td>

                      <td className="px-3 py-2.5 align-top text-sm text-slate-800">
                        {record.metadata.resultado || 'Pendiente'}
                      </td>

                      <td className="px-3 py-2.5 align-top text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        <div>
                          {cumple} cumple · {noCumple} no cumple
                        </div>
                        <div className="text-slate-500 mt-0.5">
                          {defectsCount} defectos
                        </div>
                      </td>

                      <td className="px-3 py-2.5 align-top text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                        {formatTimestamp(record.updatedAt)}
                      </td>

                      <td className="px-3 py-2.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenRecord(record)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded transition-colors"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            Abrir
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(record.recordId)}
                            title="Eliminar registro"
                            aria-label={`Eliminar registro ${record.metadata.folio || record.recordId}`}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
