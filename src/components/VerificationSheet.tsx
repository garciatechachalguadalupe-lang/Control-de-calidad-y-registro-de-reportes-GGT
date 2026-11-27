import React from 'react';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import {
  DefectRow,
  SheetMetadata,
  VerificationRow,
  VerificationStatus,
} from '../types/verification';

interface VerificationSheetProps {
  metadata: SheetMetadata;
  onMetadataChange: (field: keyof SheetMetadata, value: string) => void;
  verificationRows: VerificationRow[];
  onVerificationChange: (
    index: number,
    field: keyof VerificationRow,
    value: string
  ) => void;
  onAddVerificationRow: () => void;
  onRemoveVerificationRow: (index: number) => void;
  defectRows: DefectRow[];
  onDefectChange: (
    index: number,
    field: keyof DefectRow,
    value: string
  ) => void;
  onAddDefectRow: () => void;
  onRemoveDefectRow: (index: number) => void;
}

export const VerificationSheet: React.FC<VerificationSheetProps> = ({
  metadata,
  onMetadataChange,
  verificationRows,
  onVerificationChange,
  onAddVerificationRow,
  onRemoveVerificationRow,
  defectRows,
  onDefectChange,
  onAddDefectRow,
  onRemoveDefectRow,
}) => {
  const cumpleCount = verificationRows.filter((r) => r.estado === 'cumple').length;
  const noCumpleCount = verificationRows.filter(
    (r) => r.estado === 'no_cumple'
  ).length;
  const naCount = verificationRows.filter((r) => r.estado === 'na').length;

  const totalAffected = defectRows.reduce((sum, row) => {
    const parsed = parseInt(row.cantidadAfectada, 10);
    return sum + (Number.isNaN(parsed) ? 0 : parsed);
  }, 0);

  const toggleStatus = (index: number, status: VerificationStatus) => {
    const current = verificationRows[index].estado;
    onVerificationChange(index, 'estado', current === status ? '' : status);
  };

  return (
    <article className="bg-white border border-slate-300 shadow-sm rounded-lg overflow-hidden print:border-slate-400 print:shadow-none print:rounded-none">
      {/* Encabezado estructural: Icono izquierdo | Título centrado | Bloque sombreado derecho */}
      <header className="grid grid-cols-1 md:grid-cols-12 border-b border-slate-300">
        <div className="md:col-span-2 flex items-center justify-center p-4 border-b md:border-b-0 md:border-r border-slate-300 bg-slate-50/80">
          <div
            className="w-12 h-12 rounded-2xl border-2 border-slate-400/80 bg-white flex items-center justify-center text-slate-600"
            aria-hidden="true"
          >
            <CheckCircle2 className="w-6 h-6 stroke-[1.75]" />
          </div>
        </div>

        <div className="md:col-span-7 flex flex-col items-center justify-center px-6 py-4 border-b md:border-b-0 md:border-r border-slate-300">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-center text-balance">
            Hoja de Verificación
          </h1>
        </div>

        <div className="md:col-span-3 flex flex-col justify-center px-5 py-3.5 bg-slate-100/90">
          <label
            htmlFor="sheet-folio"
            className="text-xs font-medium text-slate-600"
          >
            Código / Folio
          </label>
          <input
            id="sheet-folio"
            type="text"
            value={metadata.folio}
            onChange={(e) => onMetadataChange('folio', e.target.value)}
            placeholder="QC-2026-001"
            className="mt-1 w-full bg-transparent border-b border-slate-400 text-sm font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5 tabular-nums"
          />
        </div>
      </header>

      {/* Sección 1: Control de calidad */}
      <section className="p-5 sm:p-8 space-y-6">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-rose-700 tracking-tight">
              Control de calidad
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
              <span>Cumple: {cumpleCount}</span>
              <span aria-hidden="true">·</span>
              <span>No cumple: {noCumpleCount}</span>
              <span aria-hidden="true">·</span>
              <span>N/A: {naCount}</span>
            </div>
          </div>

          {/* Metadatos en 2 columnas (3 campos izquierda, 3 campos derecha) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3.5">
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-fecha"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Fecha y hora:
                </label>
                <input
                  id="meta-fecha"
                  type="text"
                  value={metadata.fechaHora}
                  onChange={(e) => onMetadataChange('fechaHora', e.target.value)}
                  placeholder="DD/MM/AAAA HH:MM"
                  className="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-proceso"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Proceso:
                </label>
                <input
                  id="meta-proceso"
                  type="text"
                  value={metadata.proceso}
                  onChange={(e) => onMetadataChange('proceso', e.target.value)}
                  placeholder="Línea o estación de trabajo"
                  className="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-lote"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Lote:
                </label>
                <input
                  id="meta-lote"
                  type="text"
                  value={metadata.lote}
                  onChange={(e) => onMetadataChange('lote', e.target.value)}
                  placeholder="Número de lote"
                  className="w-full border-b border-slate-400 bg-transparent text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5 tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-muestra"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Tamaño de muestra:
                </label>
                <input
                  id="meta-muestra"
                  type="text"
                  value={metadata.tamanoMuestra}
                  onChange={(e) =>
                    onMetadataChange('tamanoMuestra', e.target.value)
                  }
                  placeholder="Cantidad inspeccionada"
                  className="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-inspector"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Inspector responsable:
                </label>
                <input
                  id="meta-inspector"
                  type="text"
                  value={metadata.inspectorResponsable}
                  onChange={(e) =>
                    onMetadataChange('inspectorResponsable', e.target.value)
                  }
                  placeholder="Nombre del responsable"
                  className="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2.5">
                <label
                  htmlFor="meta-resultado"
                  className="text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0"
                >
                  Resultado:
                </label>
                <input
                  id="meta-resultado"
                  type="text"
                  value={metadata.resultado}
                  onChange={(e) => onMetadataChange('resultado', e.target.value)}
                  placeholder="Aprobado / Rechazado / Retenido"
                  className="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 pb-0.5"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Tabla 1: Criterios de verificación */}
        <div className="space-y-2.5">
          <div className="overflow-x-auto border border-slate-300 rounded-md">
            <table className="w-full min-w-[780px] border-collapse text-sm">
              <thead className="bg-slate-100 text-slate-800">
                <tr>
                  <th
                    rowSpan={2}
                    className="border-b border-r border-slate-300 px-3 py-2 text-center font-semibold w-20"
                  >
                    ID
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-r border-slate-300 px-3 py-2 text-left font-semibold w-56"
                  >
                    Criterio o punto de control
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-r border-slate-300 px-3 py-2 text-left font-semibold w-48"
                  >
                    Estándar esperado
                  </th>
                  <th
                    colSpan={3}
                    className="border-b border-r border-slate-300 px-3 py-1.5 text-center font-semibold"
                  >
                    Estado
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-slate-300 px-3 py-2 text-left font-semibold"
                  >
                    Observaciones
                  </th>
                  <th
                    rowSpan={2}
                    className="border-b border-l border-slate-300 px-2 py-2 w-10 print:hidden"
                    aria-label="Acciones"
                  />
                </tr>
                <tr className="bg-slate-50 text-xs text-slate-700">
                  <th className="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-20">
                    Cumple
                  </th>
                  <th className="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-24">
                    No cumple
                  </th>
                  <th className="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-16">
                    N/A
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {verificationRows.map((row, index) => (
                  <tr
                    key={`vc-${index}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`ID fila ${index + 1}`}
                        value={row.id}
                        onChange={(e) =>
                          onVerificationChange(index, 'id', e.target.value)
                        }
                        className="w-full text-center font-mono text-xs tabular-nums bg-transparent focus:outline-none focus:bg-slate-50 rounded px-1 py-1.5 text-slate-800"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`Criterio fila ${index + 1}`}
                        value={row.criterio}
                        onChange={(e) =>
                          onVerificationChange(index, 'criterio', e.target.value)
                        }
                        placeholder="Punto de control..."
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`Estándar esperado fila ${index + 1}`}
                        value={row.estandarEsperado}
                        onChange={(e) =>
                          onVerificationChange(
                            index,
                            'estandarEsperado',
                            e.target.value
                          )
                        }
                        placeholder="Especificación..."
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-r border-slate-300 text-center p-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(index, 'cumple')}
                        aria-label={`Cumple fila ${index + 1}`}
                        aria-pressed={row.estado === 'cumple'}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                          row.estado === 'cumple'
                            ? 'bg-emerald-600 border-emerald-700 text-white font-semibold'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        ✓
                      </button>
                    </td>
                    <td className="border-r border-slate-300 text-center p-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(index, 'no_cumple')}
                        aria-label={`No cumple fila ${index + 1}`}
                        aria-pressed={row.estado === 'no_cumple'}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                          row.estado === 'no_cumple'
                            ? 'bg-rose-600 border-rose-700 text-white font-semibold'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        ✕
                      </button>
                    </td>
                    <td className="border-r border-slate-300 text-center p-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(index, 'na')}
                        aria-label={`N/A fila ${index + 1}`}
                        aria-pressed={row.estado === 'na'}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded border text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                          row.estado === 'na'
                            ? 'bg-slate-700 border-slate-800 text-white font-semibold'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        —
                      </button>
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        aria-label={`Observaciones fila ${index + 1}`}
                        value={row.observaciones}
                        onChange={(e) =>
                          onVerificationChange(
                            index,
                            'observaciones',
                            e.target.value
                          )
                        }
                        placeholder="Notas..."
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-l border-slate-200 text-center p-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => onRemoveVerificationRow(index)}
                        disabled={verificationRows.length <= 1}
                        title="Eliminar fila"
                        aria-label={`Eliminar fila de verificación ${index + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end print:hidden">
            <button
              type="button"
              onClick={onAddVerificationRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar criterio
            </button>
          </div>
        </div>
      </section>

      <hr className="border-slate-200 mx-5 sm:mx-8" />

      {/* Sección 2: Reporte y registro de defectos */}
      <section className="p-5 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold text-rose-700 tracking-tight">
            Reporte y registro de defectos
          </h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
            <span>
              Registros activos:{' '}
              {defectRows.filter((d) => d.descripcion.trim() !== '').length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Unidades afectadas: {totalAffected}</span>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="overflow-x-auto border border-slate-300 rounded-md">
            <table className="w-full min-w-[780px] border-collapse text-sm">
              <thead className="bg-slate-100 text-slate-800">
                <tr>
                  <th className="border-b border-r border-slate-300 px-3 py-2.5 text-center font-semibold w-28">
                    ID Defecto
                  </th>
                  <th className="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold">
                    Descripción del defecto
                  </th>
                  <th className="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold w-32">
                    Severidad
                  </th>
                  <th className="border-b border-r border-slate-300 px-3 py-2.5 text-center font-semibold w-36">
                    Cantidad afectada
                  </th>
                  <th className="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold w-48">
                    Causa raíz probable
                  </th>
                  <th className="border-b border-slate-300 px-3 py-2.5 text-left font-semibold w-32">
                    Estado
                  </th>
                  <th
                    className="border-b border-l border-slate-300 px-2 py-2.5 w-10 print:hidden"
                    aria-label="Acciones"
                  />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {defectRows.map((row, index) => (
                  <tr
                    key={`df-${index}`}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`ID Defecto fila ${index + 1}`}
                        value={row.idDefecto}
                        onChange={(e) =>
                          onDefectChange(index, 'idDefecto', e.target.value)
                        }
                        className="w-full text-center font-mono text-xs tabular-nums bg-transparent focus:outline-none focus:bg-slate-50 rounded px-1 py-1.5 text-slate-800"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`Descripción del defecto fila ${index + 1}`}
                        value={row.descripcion}
                        onChange={(e) =>
                          onDefectChange(index, 'descripcion', e.target.value)
                        }
                        placeholder="Detalle del hallazgo..."
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        list="severidad-options"
                        aria-label={`Severidad fila ${index + 1}`}
                        value={row.severidad}
                        onChange={(e) =>
                          onDefectChange(index, 'severidad', e.target.value)
                        }
                        placeholder="Menor / Mayor"
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="number"
                        min="0"
                        aria-label={`Cantidad afectada fila ${index + 1}`}
                        value={row.cantidadAfectada}
                        onChange={(e) =>
                          onDefectChange(
                            index,
                            'cantidadAfectada',
                            e.target.value
                          )
                        }
                        placeholder="0"
                        className="w-full text-center font-mono tabular-nums bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-1.5">
                      <input
                        type="text"
                        aria-label={`Causa raíz probable fila ${index + 1}`}
                        value={row.causaRaiz}
                        onChange={(e) =>
                          onDefectChange(index, 'causaRaiz', e.target.value)
                        }
                        placeholder="Origen probable..."
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        list="estado-defecto-options"
                        aria-label={`Estado defecto fila ${index + 1}`}
                        value={row.estado}
                        onChange={(e) =>
                          onDefectChange(index, 'estado', e.target.value)
                        }
                        placeholder="Abierto / Cerrado"
                        className="w-full bg-transparent focus:outline-none focus:bg-slate-50 rounded px-2 py-1.5 text-slate-900 placeholder:text-slate-400"
                      />
                    </td>
                    <td className="border-l border-slate-200 text-center p-1 print:hidden">
                      <button
                        type="button"
                        onClick={() => onRemoveDefectRow(index)}
                        disabled={defectRows.length <= 1}
                        title="Eliminar fila"
                        aria-label={`Eliminar fila de defecto ${index + 1}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end print:hidden">
            <button
              type="button"
              onClick={onAddDefectRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar defecto
            </button>
          </div>
        </div>

        <datalist id="severidad-options">
          <option value="Menor" />
          <option value="Moderada" />
          <option value="Mayor" />
          <option value="Crítica" />
        </datalist>
        <datalist id="estado-defecto-options">
          <option value="Abierto" />
          <option value="Contención" />
          <option value="Reproceso" />
          <option value="Cerrado" />
        </datalist>
      </section>
    </article>
  );
};
