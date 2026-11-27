import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  FolderOpen,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SavedSheetRecord } from '../types/verification';

interface AnalyticsDashboardProps {
  records: SavedSheetRecord[];
  onOpenRecord: (record: SavedSheetRecord) => void;
  onSaveCurrentAsNew: () => void;
  onLoadSampleHistory: () => void;
  onGoToForm: () => void;
}

interface RecordMetrics {
  record: SavedSheetRecord;
  label: string;
  subLabel: string;
  cumple: number;
  noCumple: number;
  na: number;
  applicable: number;
  complianceRate: number | null;
  defectCount: number;
  affectedUnits: number;
  hasHighSeverity: boolean;
  resultado: string;
}

interface SignificantChange {
  id: string;
  record: SavedSheetRecord;
  fromLabel: string;
  toLabel: string;
  kind: 'mejora' | 'alerta' | 'cambio';
  title: string;
  detail: string;
}

const isHighSeverity = (sev: string) =>
  /cr[ií]tic|mayor|alta/i.test(sev.trim());

const isNegativeOutcome = (res: string) =>
  /rechaz|reten|no\s*aprob|fall/i.test(res.trim());

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  records,
  onOpenRecord,
  onSaveCurrentAsNew,
  onLoadSampleHistory,
  onGoToForm,
}) => {
  const [selectedProcess, setSelectedProcess] = useState<string>('all');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const processes = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      const p = r.metadata.proceso.trim();
      if (p) set.add(p);
    });
    return Array.from(set);
  }, [records]);

  const metricsSeries: RecordMetrics[] = useMemo(() => {
    const filtered =
      selectedProcess === 'all'
        ? records
        : records.filter((r) => r.metadata.proceso.trim() === selectedProcess);

    const sorted = [...filtered].sort(
      (a, b) =>
        new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
    );

    return sorted.map((record, idx) => {
      const cumple = record.verificationRows.filter(
        (r) => r.estado === 'cumple'
      ).length;
      const noCumple = record.verificationRows.filter(
        (r) => r.estado === 'no_cumple'
      ).length;
      const na = record.verificationRows.filter((r) => r.estado === 'na').length;
      const applicable = cumple + noCumple;
      const complianceRate =
        applicable > 0 ? (cumple / applicable) * 100 : null;

      const activeDefects = record.defectRows.filter(
        (d) =>
          d.descripcion.trim() !== '' ||
          d.cantidadAfectada.trim() !== '' ||
          d.severidad.trim() !== ''
      );
      const affectedUnits = activeDefects.reduce((sum, d) => {
        const val = parseInt(d.cantidadAfectada, 10);
        return sum + (Number.isNaN(val) ? 0 : val);
      }, 0);

      const hasHighSeverity = activeDefects.some((d) =>
        isHighSeverity(d.severidad)
      );

      const label =
        record.metadata.folio.trim() ||
        record.metadata.lote.trim() ||
        `Reg. ${idx + 1}`;
      const subLabel =
        record.metadata.fechaHora.trim() ||
        new Intl.DateTimeFormat('es-MX', {
          month: 'short',
          day: 'numeric',
        }).format(new Date(record.updatedAt));

      return {
        record,
        label,
        subLabel,
        cumple,
        noCumple,
        na,
        applicable,
        complianceRate,
        defectCount: activeDefects.length,
        affectedUnits,
        hasHighSeverity,
        resultado: record.metadata.resultado.trim(),
      };
    });
  }, [records, selectedProcess]);

  const significantChanges: SignificantChange[] = useMemo(() => {
    const changes: SignificantChange[] = [];
    for (let i = 1; i < metricsSeries.length; i++) {
      const prev = metricsSeries[i - 1];
      const curr = metricsSeries[i];

      if (prev.complianceRate !== null && curr.complianceRate !== null) {
        const diff = curr.complianceRate - prev.complianceRate;
        if (diff <= -15) {
          changes.push({
            id: `${curr.record.recordId}-drop`,
            record: curr.record,
            fromLabel: prev.label,
            toLabel: curr.label,
            kind: 'alerta',
            title: 'Caída importante en cumplimiento',
            detail: `Bajó de ${prev.complianceRate.toFixed(0)}% a ${curr.complianceRate.toFixed(0)}% (${diff.toFixed(1)} pts)`,
          });
        } else if (diff >= 15) {
          changes.push({
            id: `${curr.record.recordId}-gain`,
            record: curr.record,
            fromLabel: prev.label,
            toLabel: curr.label,
            kind: 'mejora',
            title: 'Mejora notable en cumplimiento',
            detail: `Subió de ${prev.complianceRate.toFixed(0)}% a ${curr.complianceRate.toFixed(0)}% (+${diff.toFixed(1)} pts)`,
          });
        }
      }

      const unitDiff = curr.affectedUnits - prev.affectedUnits;
      if (unitDiff >= 2) {
        changes.push({
          id: `${curr.record.recordId}-units-up`,
          record: curr.record,
          fromLabel: prev.label,
          toLabel: curr.label,
          kind: 'alerta',
          title: 'Repunte de unidades afectadas',
          detail: `Aumentó de ${prev.affectedUnits} a ${curr.affectedUnits} unidades (+${unitDiff})`,
        });
      } else if (unitDiff <= -2) {
        changes.push({
          id: `${curr.record.recordId}-units-down`,
          record: curr.record,
          fromLabel: prev.label,
          toLabel: curr.label,
          kind: 'mejora',
          title: 'Reducción de unidades afectadas',
          detail: `Disminuyó de ${prev.affectedUnits} a ${curr.affectedUnits} unidades (${unitDiff})`,
        });
      }

      if (
        prev.resultado &&
        curr.resultado &&
        prev.resultado.toLowerCase() !== curr.resultado.toLowerCase()
      ) {
        changes.push({
          id: `${curr.record.recordId}-outcome`,
          record: curr.record,
          fromLabel: prev.label,
          toLabel: curr.label,
          kind: isNegativeOutcome(curr.resultado) ? 'alerta' : 'cambio',
          title: 'Cambio en resultado general',
          detail: `Pasó de "${prev.resultado}" a "${curr.resultado}"`,
        });
      }

      if (curr.hasHighSeverity && !prev.hasHighSeverity) {
        changes.push({
          id: `${curr.record.recordId}-sev`,
          record: curr.record,
          fromLabel: prev.label,
          toLabel: curr.label,
          kind: 'alerta',
          title: 'Aparición de defecto mayor o crítico',
          detail: `Se registraron hallazgos de alta severidad en ${curr.label}`,
        });
      }
    }
    return changes.reverse();
  }, [metricsSeries]);

  const severityBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      Crítica: 0,
      Mayor: 0,
      Moderada: 0,
      Menor: 0,
      'Sin especificar': 0,
    };
    metricsSeries.forEach((m) => {
      m.record.defectRows.forEach((d) => {
        const hasContent =
          d.descripcion.trim() !== '' ||
          d.cantidadAfectada.trim() !== '' ||
          d.severidad.trim() !== '';
        if (!hasContent) return;
        const raw = d.severidad.trim().toLowerCase();
        const qty = parseInt(d.cantidadAfectada, 10);
        const weight = Number.isNaN(qty) || qty <= 0 ? 1 : qty;

        if (/cr[ií]tic/.test(raw)) counts['Crítica'] += weight;
        else if (/mayor|alta/.test(raw)) counts['Mayor'] += weight;
        else if (/moderad|media/.test(raw)) counts['Moderada'] += weight;
        else if (/menor|baja/.test(raw)) counts['Menor'] += weight;
        else counts['Sin especificar'] += weight;
      });
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    return { counts, total };
  }, [metricsSeries]);

  if (records.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 sm:p-12 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600">
          <BarChart3 className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h2 className="text-lg font-bold text-slate-900">
            Sin datos suficientes para graficar
          </h2>
          <p className="text-sm text-slate-600">
            Guarda al menos un registro desde el formulario para visualizar la evolución del cumplimiento, las unidades afectadas y los cambios importantes entre inspecciones.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={onSaveCurrentAsNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Guardar hoja actual
          </button>
          <button
            type="button"
            onClick={onLoadSampleHistory}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Cargar historial de ejemplo (4 registros)
          </button>
          <button
            type="button"
            onClick={onGoToForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Volver al formulario
          </button>
        </div>
      </div>
    );
  }

  const validRates = metricsSeries.filter((m) => m.complianceRate !== null);
  const avgCompliance =
    validRates.length > 0
      ? validRates.reduce((sum, m) => sum + (m.complianceRate ?? 0), 0) /
        validRates.length
      : null;

  const latest = metricsSeries[metricsSeries.length - 1];
  const previous =
    metricsSeries.length > 1 ? metricsSeries[metricsSeries.length - 2] : null;

  const complianceDelta =
    latest?.complianceRate !== null &&
    previous?.complianceRate !== null &&
    previous !== null
      ? latest.complianceRate - previous.complianceRate
      : null;

  const totalAffectedAll = metricsSeries.reduce(
    (sum, m) => sum + m.affectedUnits,
    0
  );
  const affectedDelta =
    previous !== null ? latest.affectedUnits - previous.affectedUnits : null;

  // Coordenadas SVG para gráfica de línea de cumplimiento
  const svgW = 680;
  const svgH = 240;
  const padL = 44;
  const padR = 24;
  const padT = 20;
  const padB = 36;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const points = metricsSeries.map((m, idx) => {
    const x =
      metricsSeries.length === 1
        ? padL + plotW / 2
        : padL + (idx / (metricsSeries.length - 1)) * plotW;
    const rate = m.complianceRate ?? 0;
    const y = padT + plotH - (rate / 100) * plotH;
    return { x, y, rate, hasRate: m.complianceRate !== null, metrics: m };
  });

  const validLinePoints = points.filter((p) => p.hasRate);
  const polylinePath = validLinePoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    validLinePoints.length > 1
      ? `M ${validLinePoints[0].x},${padT + plotH} ` +
        validLinePoints.map((p) => `L ${p.x},${p.y}`).join(' ') +
        ` L ${validLinePoints[validLinePoints.length - 1].x},${padT + plotH} Z`
      : '';

  const maxAffected = Math.max(
    4,
    ...metricsSeries.map((m) => m.affectedUnits),
    ...metricsSeries.map((m) => m.noCumple)
  );

  const inspectedItem =
    hoveredIndex !== null && metricsSeries[hoveredIndex]
      ? metricsSeries[hoveredIndex]
      : latest;

  return (
    <div className="space-y-6">
      {/* Encabezado y filtro por proceso */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">
            Avance y detección de cambios importantes
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Análisis cronológico basado en {metricsSeries.length}{' '}
            {metricsSeries.length === 1 ? 'registro guardado' : 'registros guardados'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {processes.length > 1 && (
            <select
              aria-label="Filtrar por proceso"
              value={selectedProcess}
              onChange={(e) => {
                setSelectedProcess(e.target.value);
                setHoveredIndex(null);
              }}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-slate-900"
            >
              <option value="all">Todos los procesos</option>
              {processes.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onLoadSampleHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Agregar datos de ejemplo
          </button>
        </div>
      </div>

      {/* Tira de 4 KPIs sin tarjetas anidadas ni píldoras */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">
            Registros analizados
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {metricsSeries.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Último: {latest.label}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">
            Cumplimiento promedio
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {avgCompliance !== null ? `${avgCompliance.toFixed(1)}%` : '—'}
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums flex items-center gap-1">
            {complianceDelta === null ? (
              <span className="text-slate-500">Requiere 2+ registros</span>
            ) : complianceDelta >= 0 ? (
              <span className="text-emerald-700 inline-flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />
                +{complianceDelta.toFixed(1)} pts vs. anterior
              </span>
            ) : (
              <span className="text-rose-700 inline-flex items-center gap-0.5">
                <ArrowDownRight className="w-3.5 h-3.5" />
                {complianceDelta.toFixed(1)} pts vs. anterior
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">
            Unidades afectadas (total)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalAffectedAll}
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums flex items-center gap-1">
            {affectedDelta === null ? (
              <span className="text-slate-500">
                Último registro: {latest.affectedUnits}
              </span>
            ) : affectedDelta > 0 ? (
              <span className="text-rose-700 inline-flex items-center gap-0.5">
                <ArrowUpRight className="w-3.5 h-3.5" />+{affectedDelta} vs.
                anterior
              </span>
            ) : affectedDelta < 0 ? (
              <span className="text-emerald-700 inline-flex items-center gap-0.5">
                <ArrowDownRight className="w-3.5 h-3.5" />
                {affectedDelta} vs. anterior
              </span>
            ) : (
              <span className="text-slate-500">Sin variación vs. anterior</span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">
            Cambios importantes
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {significantChanges.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {significantChanges.filter((c) => c.kind === 'alerta').length}{' '}
            alertas ·{' '}
            {significantChanges.filter((c) => c.kind === 'mejora').length}{' '}
            mejoras
          </div>
        </div>
      </div>

      {/* Gráficas principales */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Gráfica 1: Evolución del % de cumplimiento */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-slate-700" />
                Evolución del porcentaje de cumplimiento
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pasa el cursor sobre un punto para inspeccionar el registro.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-700">
              {inspectedItem.label} ·{' '}
              {inspectedItem.complianceRate !== null
                ? `${inspectedItem.complianceRate.toFixed(0)}% cumple`
                : 'Sin evaluar'}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[460px] h-auto select-none"
              role="img"
              aria-label="Gráfica de evolución del porcentaje de cumplimiento"
            >
              {/* Líneas guía horizontales */}
              {[0, 25, 50, 75, 100].map((tick) => {
                const y = padT + plotH - (tick / 100) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {tick}%
                    </text>
                  </g>
                );
              })}

              {/* Área bajo la curva */}
              {areaPath && (
                <path d={areaPath} fill="#0F172A" fillOpacity="0.06" />
              )}

              {/* Línea principal */}
              {validLinePoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2.25"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePath}
                />
              )}

              {/* Puntos y etiquetas del eje X */}
              {points.map((pt, idx) => {
                const isActive =
                  hoveredIndex === idx ||
                  (hoveredIndex === null && idx === points.length - 1);
                return (
                  <g
                    key={pt.metrics.record.recordId}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    onClick={() => onOpenRecord(pt.metrics.record)}
                  >
                    <rect
                      x={pt.x - 20}
                      y={padT}
                      width={40}
                      height={plotH + 24}
                      fill="transparent"
                    />
                    {pt.hasRate && (
                      <>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 6 : 4}
                          fill={
                            pt.rate >= 80
                              ? '#059669'
                              : pt.rate >= 50
                              ? '#D97706'
                              : '#E11D48'
                          }
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 10}
                          textAnchor="middle"
                          className="fill-slate-800 text-[10px] font-mono font-semibold"
                        >
                          {pt.rate.toFixed(0)}%
                        </text>
                      </>
                    )}
                    <text
                      x={pt.x}
                      y={svgH - 12}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isActive ? 'fill-slate-900 font-semibold' : 'fill-slate-500'
                      }`}
                    >
                      {pt.metrics.label.slice(0, 11)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <div>
              <span className="font-semibold text-slate-900">
                {inspectedItem.label}
              </span>
              {inspectedItem.record.metadata.lote && (
                <span> · Lote {inspectedItem.record.metadata.lote}</span>
              )}
              {inspectedItem.resultado && (
                <span> · {inspectedItem.resultado}</span>
              )}
            </div>
            <div className="font-mono tabular-nums">
              {inspectedItem.cumple} cumple · {inspectedItem.noCumple} no cumple ·{' '}
              {inspectedItem.na} N/A
            </div>
          </div>
        </section>

        {/* Gráfica 2: Unidades afectadas y severidad */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Unidades afectadas por registro
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparativa de piezas con defecto e incumplimientos.
            </p>
          </div>

          {/* Barras horizontales limpias por registro */}
          <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
            {metricsSeries.map((m) => {
              const barPct = Math.min(
                100,
                (m.affectedUnits / maxAffected) * 100
              );
              return (
                <div key={m.record.recordId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => onOpenRecord(m.record)}
                      className="font-mono font-medium text-slate-800 hover:text-rose-700 hover:underline text-left truncate max-w-[180px]"
                    >
                      {m.label}
                    </button>
                    <span className="font-mono tabular-nums text-slate-600">
                      {m.affectedUnits} uds · {m.defectCount} defectos
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        m.hasHighSeverity ? 'bg-rose-600' : 'bg-slate-700'
                      }`}
                      style={{ width: `${m.affectedUnits > 0 ? Math.max(barPct, 4) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="border-slate-200" />

          {/* Desglose por severidad */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-slate-700">
              Distribución acumulada por severidad
            </h4>
            {severityBreakdown.total === 0 ? (
              <p className="text-xs text-slate-500">
                Sin defectos registrados en los folios actuales.
              </p>
            ) : (
              <div className="space-y-2">
                {Object.entries(severityBreakdown.counts)
                  .filter(([, count]) => count > 0)
                  .map(([sev, count]) => {
                    const pct = (count / severityBreakdown.total) * 100;
                    const barColor =
                      sev === 'Crítica'
                        ? 'bg-rose-600'
                        : sev === 'Mayor'
                        ? 'bg-amber-600'
                        : sev === 'Moderada'
                        ? 'bg-slate-700'
                        : 'bg-slate-400';

                    return (
                      <div key={sev} className="flex items-center gap-3 text-xs">
                        <span className="w-24 text-slate-700 truncate shrink-0">
                          {sev}
                        </span>
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-14 text-right font-mono tabular-nums text-slate-600 shrink-0">
                          {count} ({pct.toFixed(0)}%)
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Lista de cambios importantes detectados */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Registro de cambios importantes
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Variaciones relevantes (≥ 15 pts en cumplimiento, ±2 unidades afectadas, cambios de resultado o severidad crítica).
            </p>
          </div>
        </div>

        {metricsSeries.length < 2 ? (
          <div className="border border-dashed border-slate-300 rounded-md py-8 px-6 text-center text-sm text-slate-500">
            Guarda al menos un segundo registro para comparar tendencias y detectar cambios importantes entre inspecciones.
          </div>
        ) : significantChanges.length === 0 ? (
          <div className="border border-slate-200 rounded-md py-6 px-5 text-sm text-slate-600 flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Proceso estable: no se detectaron cambios bruscos entre los registros guardados.
            </span>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {significantChanges.map((item) => (
              <li
                key={item.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {item.kind === 'alerta' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                  ) : item.kind === 'mejora' ? (
                    <TrendingUp className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4 text-slate-600 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {item.title}
                      <span className="ml-2 font-mono text-xs font-normal text-slate-500">
                        {item.fromLabel} → {item.toLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {item.detail}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenRecord(item.record)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded transition-colors whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Ver hoja
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
