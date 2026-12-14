// Verifies the npm tarball contents after `yarn prepare`: the built JS and
// type definitions plus native sources must ship, while tests must not.
import { execFileSync } from 'node:child_process';

const output = execFileSync(
  'npm',
  ['pack', '--dry-run', '--json', '--ignore-scripts'],
  {
    encoding: 'utf8',
  }
);
const files = new Set(JSON.parse(output)[0].files.map((file) => file.path));

const required = [
  'package.json',
  'lib/module/index.js',
  'lib/module/useGuidedAccess.js',
  'lib/typescript/src/index.d.ts',
  'lib/typescript/src/types.d.ts',
  'src/NativeGuidedAccessMode.ts',
  'ios/GuidedAccessMode.h',
  'ios/GuidedAccessMode.mm',
  'android/build.gradle',
  'android/src/main/java/com/guidedaccessmode/GuidedAccessModeModule.kt',
  'android/src/main/java/com/guidedaccessmode/GuidedAccessModePackage.kt',
  'react-native-guided-access-mode.podspec',
];

const failures = required
  .filter((file) => !files.has(file))
  .map((file) => `missing ${file}`);
for (const file of files) {
  if (file.includes('__tests__') || file.startsWith('scripts/')) {
    failures.push(`should not ship ${file}`);
  }
}

if (failures.length > 0) {
  console.error(
    `Package check failed (did you run "yarn prepare"?):\n- ${failures.join('\n- ')}`
  );
  process.exit(1);
}
console.log(`Package check passed (${files.size} files).`);
