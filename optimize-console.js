const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const srcDir = path.join(__dirname, 'src');

function getFileName(filePath) {
  return path.basename(filePath);
}

function findMethods(content) {
  const methods = [];
  const patterns = [
    /(\w+)\s*\([^)]*\)\s*\{/g,
    /(\w+)\s*:\s*function\s*\([^)]*\)\s*\{/g,
    /(\w+)\s*=\s*\([^)]*\)\s*=>\s*\{/g,
    /(\w+)\s*\([^)]*\)\s*=>\s*\{/g
  ];

  patterns.forEach(pattern => {
    let match;
    while ((match = pattern.exec(content)) !== null) {
      methods.push({
        name: match[1],
        start: match.index
      });
    }
  });

  return methods;
}

function findCurrentMethod(methods, position) {
  let currentMethod = null;
  for (const method of methods) {
    if (method.start <= position) {
      currentMethod = method.name;
    }
  }
  return currentMethod;
}

function processConsoleLog(content, fileName) {
  const methods = findMethods(content);
  const lines = content.split('\n');
  const newLines = [];

  let currentMethod = '';

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (line.includes('console.log(') || line.includes('console.error(') || line.includes('console.warn(')) {
      const position = lines.slice(0, i).join('\n').length;
      currentMethod = findCurrentMethod(methods, position);

      if (currentMethod) {
        const consoleMatch = line.match(/(console\.(log|error|warn)\()/);
        if (consoleMatch) {
          const prefix = `[${fileName}][${currentMethod}]`;
          line = line.replace(
            /(console\.(log|error|warn)\()/,
            `$1'${prefix}', `
          );
        }
      }
    }

    newLines.push(line);
  }

  return newLines.join('\n');
}

function processFile(filePath) {
  const fileName = getFileName(filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  if (!content.includes('console.log') && !content.includes('console.error') && !content.includes('console.warn')) {
    console.log(`跳过 ${fileName} (无 console 语句)`);
    return;
  }

  const newContent = processConsoleLog(content, fileName);

  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✓ 已处理: ${fileName}`);
  } else {
    console.log(`- 无需处理: ${fileName}`);
  }
}

function getAllJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory() && !file.startsWith('.')) {
      getAllJsFiles(filePath, fileList);
    } else if (file.endsWith('.js')) {
      fileList.push(filePath);
    }
  });

  return fileList;
}

function main() {
  console.log('开始处理 JS 文件...\n');

  const jsFiles = getAllJsFiles(srcDir);
  console.log(`找到 ${jsFiles.length} 个 JS 文件\n`);

  jsFiles.forEach(processFile);

  console.log(`\n处理完成！`);
}

main();
