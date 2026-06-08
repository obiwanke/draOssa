const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function generateDocs() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  });

  const [tables] = await connection.query(`SHOW TABLES`);
  const schema = {};

  for (const row of tables) {
    const tableName = Object.values(row)[0];
    
    const [columns] = await connection.query(`SHOW COLUMNS FROM ${tableName}`);
    const [fks] = await connection.query(`
      SELECT COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
      FROM information_schema.KEY_COLUMN_USAGE
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND REFERENCED_TABLE_NAME IS NOT NULL
    `, [process.env.DB_NAME, tableName]);

    schema[tableName] = {
      columns: columns.map(c => ({ name: c.Field, type: c.Type, key: c.Key, null: c.Null, default: c.Default })),
      foreignKeys: fks.map(f => ({ column: f.COLUMN_NAME, referencesTable: f.REFERENCED_TABLE_NAME, referencesColumn: f.REFERENCED_COLUMN_NAME }))
    };
  }

  await connection.end();

  let mermaidStr = 'erDiagram\n';

  for (const [tableName, tableData] of Object.entries(schema)) {
      mermaidStr += `    ${tableName} {\n`;
      for (const col of tableData.columns) {
          let colType = col.type.split('(')[0].replace(/[^a-zA-Z0-9_]/g, '');
          let colKey = col.key === 'PRI' ? 'PK' : (col.key === 'MUL' ? 'FK' : '');
          mermaidStr += `        ${colType} ${col.name} ${colKey}\n`;
      }
      mermaidStr += `    }\n`;

      for (const fk of tableData.foreignKeys) {
          mermaidStr += `    ${fk.referencesTable} ||--o{ ${tableName} : "relaciona"\n`;
      }
  }

  const htmlTemplate = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Esquema de Base de Datos - Dra. Ossa</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/svg-pan-zoom@3.6.1/dist/svg-pan-zoom.min.js"></script>
    <script type="module">
      import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
      mermaid.initialize({ startOnLoad: false, theme: 'default', er: { useMaxWidth: false } });
      
      document.addEventListener('DOMContentLoaded', async () => {
          const element = document.querySelector('.mermaid');
          const graphDefinition = element.textContent;
          element.innerHTML = '';
          const { svg } = await mermaid.render('mermaid-svg', graphDefinition);
          element.innerHTML = svg;
          
          const svgElement = element.querySelector('svg');
          svgElement.style.width = '100%';
          svgElement.style.height = '100%'; 
          svgElement.style.maxWidth = 'none';
          
          svgPanZoom(svgElement, {
              zoomEnabled: true,
              controlIconsEnabled: true,
              fit: true,
              center: true,
              minZoom: 0.1,
              maxZoom: 10
          });
      });
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
    </style>
</head>
<body class="p-4 md:p-8">
    <div class="max-w-7xl mx-auto">
        <header class="mb-10 text-center md:text-left">
            <h1 class="text-4xl font-bold text-gray-800 mb-2">Esquema de Base de Datos</h1>
            <p class="text-gray-600">Documentación gráfica e interactiva de la base de datos de la Clínica Dra. Ossa.</p>
        </header>

        <section class="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-gray-100 mb-12 overflow-x-auto">
            <h2 class="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <svg class="w-6 h-6 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                Diagrama Entidad-Relación
            </h2>
            <div class="mermaid w-full h-[600px] border border-gray-200 rounded-lg overflow-hidden bg-gray-50 relative cursor-move">
${mermaidStr}
            </div>
        </section>

        <section>
            <h2 class="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <svg class="w-6 h-6 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                Diccionario de Datos
            </h2>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                ${Object.entries(schema).map(([tableName, tableData]) => `
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
                    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 px-5 py-4 border-b border-gray-100">
                        <h3 class="font-bold text-blue-900 text-lg">${tableName}</h3>
                        <p class="text-xs text-blue-600 mt-1">${tableData.columns.length} columnas | ${tableData.foreignKeys.length} relaciones foráneas</p>
                    </div>
                    <div class="p-0 overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200 text-sm">
                            <thead class="bg-gray-50/50">
                                <tr>
                                    <th class="px-5 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">Columna</th>
                                    <th class="px-5 py-3 text-left font-medium text-gray-500 uppercase tracking-wider text-xs">Tipo</th>
                                    <th class="px-5 py-3 text-right font-medium text-gray-500 uppercase tracking-wider text-xs">Propiedades</th>
                                </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-100">
                                ${tableData.columns.map(col => `
                                <tr class="hover:bg-gray-50 transition-colors">
                                    <td class="px-5 py-3 whitespace-nowrap font-medium text-gray-800">${col.name}</td>
                                    <td class="px-5 py-3 whitespace-nowrap text-gray-600 font-mono text-xs">${col.type}</td>
                                    <td class="px-5 py-3 whitespace-nowrap text-right">
                                        <div class="flex justify-end gap-1">
                                        ${col.key === 'PRI' ? '<span title="Primary Key" class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-100 text-yellow-800 border border-yellow-200">PK</span>' : ''}
                                        ${col.key === 'MUL' ? '<span title="Foreign Key / Index" class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">FK</span>' : ''}
                                        ${col.key === 'UNI' ? '<span title="Unique Index" class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">UQ</span>' : ''}
                                        ${col.null === 'NO' ? '<span title="Not Null" class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-50 text-red-600 border border-red-100">NN</span>' : ''}
                                        </div>
                                    </td>
                                </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                `).join('')}
            </div>
        </section>
        
        <footer class="mt-12 mb-6 text-center text-gray-400 text-sm">
            <p>Generado automáticamente el ${new Date().toLocaleDateString()} - Documentación de Base de Datos</p>
        </footer>
    </div>
</body>
</html>`;

  const docsDir = path.join(__dirname, '../../docs');
  if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(path.join(docsDir, 'database_schema.html'), htmlTemplate);
  console.log('Documentación de base de datos actualizada en docs/database_schema.html');
}

generateDocs().catch(console.error);
