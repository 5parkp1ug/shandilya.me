import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let staged = '';
try {
  staged = execFileSync('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' });
} catch {
  process.exit(0);
}
const files = new Set(staged.split(/\r?\n/).filter(Boolean));
const resumeStaged = files.has('src/data/resume.yaml');
if (!resumeStaged) {
  console.log('No staged resume source; PDF build skipped.');
  process.exit(0);
}

mkdirSync(join(process.cwd(), 'public/downloads'), { recursive: true });
const output = join(process.cwd(), 'public/downloads/resume.pdf');
const yaml = readFileSync(join(process.cwd(), 'src/data/resume.yaml'), 'utf8');
const name = /name:\s*"([^"]+)"/.exec(yaml)?.[1] ?? 'Resume';
const pdf = minimalPdf(`${name}\nResume`);
writeFileSync(output, pdf);
execFileSync('git', ['add', 'public/downloads/resume.pdf']);
console.log('Updated and staged public/downloads/resume.pdf');

function minimalPdf(text: string): Buffer {
  const escaped = text.replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)');
  const stream = `BT /F1 24 Tf 72 720 Td (${escaped}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'ascii');
}
