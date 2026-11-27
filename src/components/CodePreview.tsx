import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { STANDALONE_HTML_TAILWIND } from '../utils/htmlTemplate';

export const CodePreview: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(STANDALONE_HTML_TAILWIND);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback selection copy
      const textarea = document.createElement('textarea');
      textarea.value = STANDALONE_HTML_TAILWIND;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([STANDALONE_HTML_TAILWIND], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'hoja-de-verificacion.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Resumen estructural detectado en la imagen */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900 mb-3">
          Estructura web identificada en el boceto
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-600">
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">
              1. Encabezado documental (12 cols)
            </h3>
            <p className="leading-relaxed">
              Grilla responsiva de 3 zonas: emblema izquierdo (2 cols), título centrado{' '}
              <span className="text-slate-900 font-medium">Hoja de Verificación</span>{' '}
              (7 cols) y bloque sombreado derecho para código/folio (3 cols).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">
              2. Control de calidad y checklist
            </h3>
            <p className="leading-relaxed">
              Metadatos en 2 columnas (6 campos subrayados) seguidos de una tabla con
              encabezado agrupado <span className="text-slate-900 font-medium">Estado</span>{' '}
              dividido en Cumple, No cumple y N/A.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 mb-1">
              3. Reporte y registro de defectos
            </h3>
            <p className="leading-relaxed">
              Tabla de 6 columnas (ID Defecto, Descripción, Severidad, Cantidad afectada,
              Causa raíz probable y Estado) con desplazamiento horizontal seguro en móviles.
            </p>
          </div>
        </div>
      </div>

      {/* Bloque de código HTML/Tailwind */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
            <span>hoja-de-verificacion.html</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400">HTML5 + Tailwind CSS</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar .html
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-950 bg-white hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar código
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="p-4 sm:p-5 overflow-x-auto text-xs font-mono leading-relaxed text-slate-200 max-h-[640px] overflow-y-auto">
          <code>{STANDALONE_HTML_TAILWIND}</code>
        </pre>
      </div>
    </div>
  );
};
