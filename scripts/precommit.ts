import { execFileSync } from 'node:child_process';

let staged = '';
try {
  staged = execFileSync('git', ['diff', '--cached', '--name-only'], { encoding: 'utf8' });
} catch {
  process.exit(0);
}
const files = staged.split(/\r?\n/).filter(Boolean);
for (const file of files) {
  if (/^\.env($|\.)/.test(file) && file !== '.env.example') {
    console.error(`Blocked staged environment file: ${file}`);
    process.exit(1);
  }
  if (/\.(pem|key|p12|pfx)$/i.test(file)) {
    console.error(`Blocked staged private key: ${file}`);
    process.exit(1);
  }
  if (/private|restricted|gated/i.test(file)) {
    console.error(`Blocked gated/private artifact: ${file}`);
    process.exit(1);
  }
}
console.log('Pre-commit secret and gated-artifact guard passed.');
