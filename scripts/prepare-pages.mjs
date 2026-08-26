import { copyFile, access } from 'node:fs/promises';

const generated = 'pages-dist/static-index.html';
const expected = 'pages-dist/index.html';

try {
  await access(expected);
} catch {
  await copyFile(generated, expected);
}
