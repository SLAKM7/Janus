const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('Force recompiling TypeScript files...');

// 删除现有的编译输出
const outDir = path.join(__dirname, 'out');
if (fs.existsSync(outDir)) {
    console.log('Cleaning out directory...');
    fs.rmSync(outDir, { recursive: true, force: true });
}

// 执行 TypeScript 编译
console.log('Running TypeScript compiler...');
exec('npx tsc -p ./', { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
        console.error('TypeScript compilation failed:', error);
        console.error('stderr:', stderr);
        return;
    }
    
    console.log('TypeScript compilation output:', stdout);
    console.log('Compilation completed successfully!');
    
    // 检查输出文件
    const outputFile = path.join(__dirname, 'out', 'webview', 'WorkflowDesignerPanel.js');
    if (fs.existsSync(outputFile)) {
        console.log('✅ WorkflowDesignerPanel.js generated successfully');
        
        // 读取编译后的文件并检查是否还有硬编码
        const content = fs.readFileSync(outputFile, 'utf8');
        if (content.includes("'janus_engine', 'nodes', 'definitions'")) {
            console.log('❌ Hardcoded paths still exist in compiled file');
        } else {
            console.log('✅ No hardcoded paths found in compiled file');
        }
    } else {
        console.log('❌ WorkflowDesignerPanel.js not found');
    }
});