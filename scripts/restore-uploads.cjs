const fs = require('fs');
const path = require('path');
const { connectToDatabase } = require('../backend/db');

(async () => {
  try {
    const pool = await connectToDatabase();
    const result = await pool.request().query('SELECT ImageUrl FROM CakeProductImage');
    const rows = result.recordset || [];
    const backendUploads = path.join(__dirname, '..', 'backend', 'uploads');
    const publicProducts = path.join(__dirname, '..', 'public', 'images', 'products');
    if (!fs.existsSync(backendUploads)) fs.mkdirSync(backendUploads, { recursive: true });
    for (const r of rows) {
      const url = r.ImageUrl || '';
      const basename = url.split('/').pop();
      if (!basename) continue;
      // try to find source file in public products by matching ending
      const candidates = fs.readdirSync(publicProducts).filter(f => basename.endsWith(f) || f.endsWith(basename) || basename.includes(f));
      let src = null;
      if (candidates.length > 0) {
        src = path.join(publicProducts, candidates[0]);
      } else {
        // try removing timestamp prefix before first '-'
        const idx = basename.indexOf('-');
        if (idx > 0) {
          const short = basename.substring(idx + 1);
          const alt = path.join(publicProducts, short);
          if (fs.existsSync(alt)) src = alt;
        }
      }
      const dest = path.join(backendUploads, basename);
      if (src && fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log('Restored', basename, 'from', path.basename(src));
      } else {
        console.log('No source for', basename, '(skipped)');
      }
    }
    console.log('Done');
    process.exit(0);
  } catch (err) {
    console.error('err', err);
    process.exit(1);
  }
})();