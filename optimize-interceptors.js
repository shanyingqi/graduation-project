const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function getFileName(filePath) {
  return path.basename(filePath);
}

function processInterceptors(content, fileName) {
  const lines = content.split('\n');
  const newLines = [];
  let inInterceptor = false;
  let interceptorType = '';

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    if (line.includes('http.interceptors.request.use')) {
      inInterceptor = true;
      interceptorType = 'request';
    } else if (line.includes('http.interceptors.response.use')) {
      inInterceptor = true;
      interceptorType = 'response';
    }

    if (inInterceptor && (line.includes('console.log(') || line.includes('console.error(') || line.includes('console.warn('))) {
      if (!line.includes(`[${fileName}]`)) {
        const prefix = `[${fileName}][${interceptorType}-interceptor]`;
        line = line.replace(
          /(console\.(log|error|warn)\()/,
          `$1'${prefix}', `
        );
      }
    }

    if (line.includes('return Promise.reject')) {
      inInterceptor = false;
      interceptorType = '';
    }

    newLines.push(line);
  }

  return newLines.join('\n');
}

function processFile(filePath) {
  const fileName = getFileName(filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  if (!content.includes('http.interceptors')) {
    return;
  }

  const newContent = processInterceptors(content, fileName);

  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✓ 已处理拦截器: ${fileName}`);
  } else {
    console.log(`- 无需处理拦截器: ${fileName}`);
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
  console.log('开始处理拦截器中的 console...\n');

  const jsFiles = getAllJsFiles(srcDir);
  console.log(`找到 ${jsFiles.length} 个 JS 文件\n`);

  jsFiles.forEach(processFile);

  console.log(`\n处理完成！`);
}

main();
