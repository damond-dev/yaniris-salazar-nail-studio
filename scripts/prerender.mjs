import { createServer } from 'vite';
import { renderToString } from 'react-dom/server';
import { readFile, writeFile } from 'node:fs/promises';
import React from 'react';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const markup = renderToString(React.createElement(App));
  const htmlPath = new URL('../dist/index.html', import.meta.url);
  const html = await readFile(htmlPath, 'utf8');
  if (!html.includes('<!--app-html-->')) throw new Error('No se encontró el punto de montaje app-html en dist/index.html');
  await writeFile(htmlPath, html.replace('<div id="root"><!--app-html--></div>', `<div id="root" data-prerendered="true">${markup}</div>`));
  console.log('Contenido prerenderizado en dist/index.html');
} finally {
  await server.close();
}
