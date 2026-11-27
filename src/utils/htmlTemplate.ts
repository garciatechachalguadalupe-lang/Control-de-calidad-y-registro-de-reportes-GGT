export const STANDALONE_HTML_TAILWIND = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hoja de Verificación — Control de Calidad</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-100 text-slate-900 antialiased p-4 sm:p-6 lg:p-10">
  <main class="max-w-5xl mx-auto bg-white border border-slate-300 shadow-sm rounded-lg overflow-hidden">
    <!-- Encabezado de la Hoja -->
    <header class="grid grid-cols-1 md:grid-cols-12 border-b border-slate-300">
      <!-- Logotipo / Marca izquierda -->
      <div class="md:col-span-2 flex items-center justify-center p-4 border-b md:border-b-0 md:border-r border-slate-300 bg-slate-50">
        <div class="w-11 h-11 rounded-xl border-2 border-slate-400 flex items-center justify-center text-slate-500">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
      </div>

      <!-- Título principal centrado -->
      <div class="md:col-span-7 flex items-center justify-center p-4 border-b md:border-b-0 md:border-r border-slate-300">
        <h1 class="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-center">
          Hoja de Verificación
        </h1>
      </div>

      <!-- Bloque sombreado derecho (Folio / Código) -->
      <div class="md:col-span-3 flex flex-col justify-center p-4 bg-slate-200/75">
        <label for="folio" class="text-xs font-medium text-slate-600">Código / Folio</label>
        <input
          id="folio"
          type="text"
          placeholder="QC-2026-001"
          class="mt-1 w-full bg-transparent border-b border-slate-400 text-sm font-mono font-medium text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
        />
      </div>
    </header>

    <!-- Sección 1: Control de calidad -->
    <section class="p-5 sm:p-8 space-y-6">
      <div>
        <h2 class="text-lg font-bold text-rose-700 tracking-tight mb-4">
          Control de calidad
        </h2>

        <!-- Cuadrícula de metadatos (2 columnas responsivas) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
          <!-- Columna izquierda -->
          <div class="space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="fecha-hora" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Fecha y hora:
              </label>
              <input
                id="fecha-hora"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>

            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="proceso" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Proceso:
              </label>
              <input
                id="proceso"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>

            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="lote" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Lote:
              </label>
              <input
                id="lote"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm font-mono text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>
          </div>

          <!-- Columna derecha -->
          <div class="space-y-3">
            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="tamano-muestra" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Tamaño de muestra:
              </label>
              <input
                id="tamano-muestra"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>

            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="inspector" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Inspector responsable:
              </label>
              <input
                id="inspector"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>

            <div class="flex flex-col sm:flex-row sm:items-end gap-1 sm:gap-2">
              <label for="resultado" class="text-sm font-semibold text-slate-800 whitespace-nowrap">
                Resultado:
              </label>
              <input
                id="resultado"
                type="text"
                class="w-full border-b border-slate-400 bg-transparent text-sm text-slate-900 focus:outline-none focus:border-slate-900 pb-0.5"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Tabla 1: Criterios y puntos de control -->
      <div class="overflow-x-auto border border-slate-300 rounded-md">
        <table class="w-full min-w-[720px] border-collapse text-sm">
          <thead class="bg-slate-100 text-slate-800">
            <tr>
              <th rowspan="2" class="border-b border-r border-slate-300 px-3 py-2 text-center font-semibold w-20">
                ID
              </th>
              <th rowspan="2" class="border-b border-r border-slate-300 px-3 py-2 text-left font-semibold w-56">
                Criterio o punto de control
              </th>
              <th rowspan="2" class="border-b border-r border-slate-300 px-3 py-2 text-left font-semibold w-48">
                Estándar esperado
              </th>
              <th colspan="3" class="border-b border-r border-slate-300 px-3 py-1.5 text-center font-semibold">
                Estado
              </th>
              <th rowspan="2" class="border-b border-slate-300 px-3 py-2 text-left font-semibold">
                Observaciones
              </th>
            </tr>
            <tr class="bg-slate-50 text-xs text-slate-700">
              <th class="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-20">Cumple</th>
              <th class="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-24">No cumple</th>
              <th class="border-b border-r border-slate-300 px-2 py-1.5 text-center font-medium w-16">N/A</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr class="hover:bg-slate-50/70">
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" placeholder="VC-01" class="w-full text-center font-mono text-xs bg-transparent focus:outline-none py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="border-r border-slate-300 text-center p-1.5">
                <input type="radio" name="estado-1" aria-label="Cumple" class="h-4 w-4 accent-emerald-600 cursor-pointer" />
              </td>
              <td class="border-r border-slate-300 text-center p-1.5">
                <input type="radio" name="estado-1" aria-label="No cumple" class="h-4 w-4 accent-rose-600 cursor-pointer" />
              </td>
              <td class="border-r border-slate-300 text-center p-1.5">
                <input type="radio" name="estado-1" aria-label="N/A" class="h-4 w-4 accent-slate-600 cursor-pointer" />
              </td>
              <td class="p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
            </tr>
            <!-- Repetir filas según necesidad -->
          </tbody>
        </table>
      </div>
    </section>

    <!-- Divisor sutil entre secciones -->
    <hr class="border-slate-200 mx-5 sm:mx-8" />

    <!-- Sección 2: Reporte y registro de defectos -->
    <section class="p-5 sm:p-8 space-y-4">
      <h2 class="text-lg font-bold text-rose-700 tracking-tight">
        Reporte y registro de defectos
      </h2>

      <!-- Tabla 2: Registro de defectos -->
      <div class="overflow-x-auto border border-slate-300 rounded-md">
        <table class="w-full min-w-[720px] border-collapse text-sm">
          <thead class="bg-slate-100 text-slate-800">
            <tr>
              <th class="border-b border-r border-slate-300 px-3 py-2.5 text-center font-semibold w-28">
                ID Defecto
              </th>
              <th class="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold">
                Descripción del defecto
              </th>
              <th class="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold w-32">
                Severidad
              </th>
              <th class="border-b border-r border-slate-300 px-3 py-2.5 text-center font-semibold w-36">
                Cantidad afectada
              </th>
              <th class="border-b border-r border-slate-300 px-3 py-2.5 text-left font-semibold w-48">
                Causa raíz probable
              </th>
              <th class="border-b border-slate-300 px-3 py-2.5 text-left font-semibold w-32">
                Estado
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            <tr class="hover:bg-slate-50/70">
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" placeholder="DF-01" class="w-full text-center font-mono text-xs bg-transparent focus:outline-none py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="number" min="0" class="w-full text-center font-mono tabular-nums bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="border-r border-slate-300 p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
              <td class="p-1.5">
                <input type="text" class="w-full bg-transparent focus:outline-none px-1.5 py-1" />
              </td>
            </tr>
            <!-- Repetir filas según necesidad -->
          </tbody>
        </table>
      </div>
    </section>
  </main>
</body>
</html>`;
