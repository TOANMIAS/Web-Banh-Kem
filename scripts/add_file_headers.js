const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git', '.vscode', '.idea', 'backend/uploads', 'public/images', 'uploads', 'trash']);
const EXTENSIONS = new Set(['.js', '.ts', '.tsx', '.jsx']);

function walk(dir) {
  const results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    const full = path.join(dir, file);
    const rel = path.relative(ROOT, full);
    const stat = fs.statSync(full);
    if (stat && stat.isDirectory()) {
      if (IGNORE_DIRS.has(file)) return;
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  });
  return results;
}

function makeHeader(relPath) {
  const now = new Date().toISOString().slice(0,10);
  const area = relPath.split(path.sep)[0] || 'root';
  const purpose = {
    backend: 'Mã backend: xử lý API, kết nối DB, và các helpers server-side.',
    components: 'Component React tái sử dụng cho giao diện.',
    pages: 'Trang React (route) chứa layout và logic giao diện).',
    services: 'Hàm gọi API và helper xử lý dữ liệu giữa frontend và backend.',
    db: 'Script migration hoặc mô tả schema database.',
    scripts: 'Script tiện ích cho dự án.',
    public: 'Tài nguyên tĩnh/public assets.'
  }[area] || 'File mã nguồn của dự án ShopSweet.';

  return `/*\n * SHOP_SWEET_FILE_HEADER: tự động thêm bởi script \"scripts/add_file_headers.js\"\n * File: ${relPath}\n * Mô tả: ${purpose}\n * Ngày gắn: ${now}\n * Lưu ý: chú thích bằng tiếng Việt, chỉnh sửa nếu cần.\n */\n\n`;
}

function shouldProcess(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (!EXTENSIONS.has(ext)) return false;
  // skip files in ignored paths
  const parts = filePath.split(path.sep);
  for (const p of parts) if (IGNORE_DIRS.has(p)) return false;
  return true;
}

const allFiles = walk(ROOT);
let modified = 0;
const modifiedFiles = [];
allFiles.forEach((f) => {
  if (!shouldProcess(f)) return;
  let content;
  try {
    content = fs.readFileSync(f, 'utf8');
  } catch (err) {
    console.error('Read error', f, err.message);
    return;
  }
  if (content.includes('SHOP_SWEET_FILE_HEADER')) return;
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  const header = makeHeader(rel);
  try {
    fs.writeFileSync(f, header + content, 'utf8');
    modified++;
    modifiedFiles.push(rel);
  } catch (err) {
    console.error('Write error', f, err.message);
  }
});

console.log(`Done. Files modified: ${modified}`);
modifiedFiles.forEach(x => console.log('- ' + x));

if (modified === 0) process.exit(0);
process.exit(0);
