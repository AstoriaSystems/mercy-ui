// Copyright (c) 2021-2026 Astoria Systems GmbH.
// Authors: CrunkFX, MGS, Line
// Licensed under the MIT License.

// Serves the repository for the browser tests and the pages in examples/.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const port = Number(process.argv[2] ?? 4000);
const contentTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
};

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  // An absolute path cannot leave the working directory after normalising.
  const file = join(process.cwd(), normalize(decodeURIComponent(pathname)));
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': contentTypes[extname(file)] ?? 'text/plain' });
    response.end(content);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, 'localhost', () => console.log(`http://localhost:${port}/examples/dashboard.html`));
