const { execSync } = require('child_process');
const path = require('path');

console.log('Testing TypeScript compilation...');

try {
    // Run TypeScript compiler with no emit to just check for errors
    execSync('npx tsc --noEmit', {
        cwd: path.join(__dirname, 'janus-vscode'),
        stdio: 'inherit'
    });
    console.log('✅ TypeScript compilation successful - no errors found!');
} catch (error) {
    console.error('❌ TypeScript compilation failed');
    process.exit(1);
}