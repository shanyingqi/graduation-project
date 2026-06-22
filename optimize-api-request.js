/**
 * 优化脚本：将 src/api/ 下所有 API 文件从独立创建 axios 实例
 * 改为使用 @/utils/request 的公共实例（已含 token 注入、code 11/401 跳转登录等逻辑）
 *
 * 用法：node optimize-api-request.js
 */

const fs = require('fs');
const path = require('path');

const srcApiDir = path.join(__dirname, 'src', 'api');

function getFileName(filePath) {
  return path.basename(filePath);
}

function transformApiFile(filePath) {
  const fileName = getFileName(filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  // 跳过已经使用 request.js 的文件
  if (content.includes("from '@/utils/request'") || content.includes('from "@/utils/request"')) {
    console.log(`- 跳过 ${fileName} (已使用 request.js)`);
    return;
  }

  // 必须包含 axios.create 才需要处理
  if (!content.includes('axios.create')) {
    console.log(`- 跳过 ${fileName} (非 axios 实例文件)`);
    return;
  }

  // 1. 替换 import 语句：import axios from 'axios' → import http from '@/utils/request'
  let newContent = content.replace(
    /import\s+axios\s+from\s+['"]axios['"]/,
    "import http from '@/utils/request'"
  );

  // 2. 移除 const http = axios.create({...})
  newContent = newContent.replace(
    /const\s+http\s*=\s*axios\.create\s*\(\s*\{[^}]*\}\s*\)\s*\n?/,
    ''
  );

  // 3. 移除请求拦截器 http.interceptors.request.use(...)
  newContent = removeInterceptor(newContent, 'request');

  // 4. 移除响应拦截器 http.interceptors.response.use(...)
  newContent = removeInterceptor(newContent, 'response');

  // 5. 清理多余空行（连续3个以上空行压缩为2个）
  newContent = newContent.replace(/\n{3,}/g, '\n\n');

  // 6. 确保文件末尾有换行
  if (!newContent.endsWith('\n')) {
    newContent += '\n';
  }

  if (newContent !== content) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log(`✓ 已优化: ${fileName}`);
  } else {
    console.log(`- 无需处理: ${fileName}`);
  }
}

/**
 * 移除 http.interceptors.xxx.use(...) 整块代码
 * 需要正确匹配括号嵌套
 */
function removeInterceptor(content, type) {
  const marker = `http.interceptors.${type}.use`;

  const startIdx = content.indexOf(marker);
  if (startIdx === -1) return content;

  // 向前找到行首（包含可能的空白行）
  let lineStart = startIdx;
  while (lineStart > 0 && content[lineStart - 1] !== '\n') {
    lineStart--;
  }

  // 从 marker 位置开始，找到 .use( 后面的括号匹配结束
  const useIdx = content.indexOf('.use(', startIdx);
  if (useIdx === -1) return content;

  const openParenIdx = useIdx + 4; // '(' 的位置
  let depth = 0;
  let i = openParenIdx;
  let inString = false;
  let stringChar = '';

  while (i < content.length) {
    const ch = content[i];

    // 简单的字符串检测（处理单引号和双引号）
    if (!inString && (ch === "'" || ch === '"')) {
      inString = true;
      stringChar = ch;
    } else if (inString && ch === stringChar && content[i - 1] !== '\\') {
      inString = false;
    } else if (!inString) {
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) {
          // 找到匹配的右括号，移除到行尾
          let endIdx = i + 1;
          // 跳过右括号后的空白和换行
          while (endIdx < content.length && (content[endIdx] === ' ' || content[endIdx] === '\t')) {
            endIdx++;
          }
          // 包含一个换行符
          if (endIdx < content.length && content[endIdx] === '\n') {
            endIdx++;
          }

          return content.substring(0, lineStart) + content.substring(endIdx);
        }
      }
    }

    i++;
  }

  return content; // 未找到匹配的括号，返回原文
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
  console.log('=== API 文件优化脚本 ===');
  console.log('目标：将独立 axios 实例改为使用 @/utils/request 公共实例\n');

  const jsFiles = getAllJsFiles(srcApiDir);
  console.log(`找到 ${jsFiles.length} 个 JS 文件\n`);

  jsFiles.forEach(transformApiFile);

  console.log('\n处理完成！');
  console.log('\n优化效果：');
  console.log('  - 所有 API 文件共享 @/utils/request 的拦截器');
  console.log('  - 自动携带 token、注入 userId');
  console.log('  - 响应 code===11 或 code===401 自动跳转登录页');
  console.log('  - 移除各文件中冗余的拦截器代码');
}

main();
