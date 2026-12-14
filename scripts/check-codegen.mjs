// Runs React Native codegen for the library's TurboModule spec on any OS
// (Linux included) and checks that the native implementations still match
// the generated interfaces. This catches spec/native drift without needing
// Xcode or an Android toolchain.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const rnDir = path.dirname(require.resolve('react-native/package.json'));
const generator = path.join(rnDir, 'scripts', 'generate-codegen-artifacts.js');

const SPEC = 'GuidedAccessModeSpec';
const METHODS = ['isGuidedAccessEnabled'];
const EVENTS = ['emitOnGuidedAccessStatusChange'];

function findFile(dir, name) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.name === name) {
      return full;
    }
  }
  return null;
}

const failures = [];
function expectContains(label, text, needle) {
  if (!text.includes(needle)) failures.push(`${label} is missing "${needle}"`);
}

const out = mkdtempSync(path.join(tmpdir(), 'guided-access-codegen-'));
try {
  for (const platform of ['ios', 'android']) {
    execFileSync(
      process.execPath,
      [generator, '-p', root, '-o', path.join(out, platform), '-t', platform],
      { stdio: 'inherit' }
    );
  }

  const iosHeader = findFile(path.join(out, 'ios'), `${SPEC}.h`);
  const javaSpec = findFile(
    path.join(out, 'android'),
    'NativeGuidedAccessModeSpec.java'
  );
  if (!iosHeader) failures.push(`iOS codegen did not produce ${SPEC}.h`);
  if (!javaSpec) failures.push('Android codegen did not produce the Java spec');

  const objc = readFileSync(path.join(root, 'ios/GuidedAccessMode.mm'), 'utf8');
  const kotlin = readFileSync(
    path.join(
      root,
      'android/src/main/java/com/guidedaccessmode/GuidedAccessModeModule.kt'
    ),
    'utf8'
  );

  if (iosHeader) {
    const header = readFileSync(iosHeader, 'utf8');
    for (const name of [...METHODS, ...EVENTS]) {
      expectContains('Generated iOS spec', header, `- (void)${name}:`);
    }
  }
  if (javaSpec) {
    const java = readFileSync(javaSpec, 'utf8');
    for (const name of METHODS) {
      expectContains('Generated Android spec', java, `abstract void ${name}(`);
    }
    for (const name of EVENTS) {
      expectContains('Generated Android spec', java, `void ${name}(`);
    }
  }

  for (const name of METHODS) {
    expectContains('ios/GuidedAccessMode.mm', objc, `- (void)${name}:`);
    expectContains(
      'GuidedAccessModeModule.kt',
      kotlin,
      `override fun ${name}(`
    );
  }
  for (const name of EVENTS) {
    expectContains('ios/GuidedAccessMode.mm', objc, `[self ${name}:`);
  }
  expectContains(
    'ios/GuidedAccessMode.mm',
    objc,
    `facebook::react::Native${SPEC.replace('Spec', '')}SpecJSI`
  );
} finally {
  rmSync(out, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\nCodegen check failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(
  '\nCodegen check passed: native code matches the TurboModule spec.'
);
