const fs = require('fs');
const path = require('path');
const { connectToDatabase } = require('../backend/db');

(async () => {
  try {
    const pool = await connectToDatabase();
    
    const queries = [
      { name: 'CakeProductImage', sql: 'SELECT ImageUrl as url FROM CakeProductImage WHERE ImageUrl IS NOT NULL' },
      { name: 'CakeBanner', sql: 'SELECT ImageUrl as url FROM CakeBanner WHERE ImageUrl IS NOT NULL' },
      { name: 'CakeCategory', sql: 'SELECT ImageUrl as url FROM CakeCategory WHERE ImageUrl IS NOT NULL' },
      { name: 'CakeNews', sql: 'SELECT ThumbnailUrl as url FROM CakeNews WHERE ThumbnailUrl IS NOT NULL UNION SELECT MediaUrl as url FROM CakeNews WHERE MediaUrl IS NOT NULL' }
    ];

    const allUrls = new Set();
    for (const q of queries) {
      try {
        const res = await pool.request().query(q.sql);
        res.recordset.forEach(r => {
          if (r.url && r.url.includes('/uploads/')) allUrls.add(r.url);
        });
      } catch (e) {}
    }

    const backendUploads = path.join(__dirname, '..', 'backend', 'uploads');
    const publicImagesFolders = [
      path.join(__dirname, '..', 'public', 'images', 'products'),
      path.join(__dirname, '..', 'public', 'images', 'banners'),
      path.join(__dirname, '..', 'public', 'images')
    ];

    if (!fs.existsSync(backendUploads)) fs.mkdirSync(backendUploads, { recursive: true });

    let restoredCount = 0;
    
    // Collect all available local files
    const availableLocalFiles = [];
    for (const folder of publicImagesFolders) {
        if (fs.existsSync(folder)) {
            const files = fs.readdirSync(folder, { withFileTypes: true })
                .filter(d => d.isFile())
                .map(d => ({ name: d.name, path: path.join(folder, d.name) }));
            availableLocalFiles.push(...files);
        }
    }

    for (const url of allUrls) {
      const basename = url.split('/').pop();
      if (!basename) continue;
      const dest = path.join(backendUploads, basename);
      if (fs.existsSync(dest)) continue; // Already restored

      // Finding best match
      let src = null;

      // 1. Exact suffix match (ignore the timestamp prefix like 177xxxxxxx-)
      const suffixIdx = basename.indexOf('-');
      if (suffixIdx > 0) {
          const short = basename.substring(suffixIdx + 1);
          const match = availableLocalFiles.find(f => f.name === short);
          if (match) src = match.path;
      }
      
      // 2. Contains match
      if (!src) {
        const match = availableLocalFiles.find(f => basename.includes(f.name) || f.name.includes(basename.substring(suffixIdx + 1)));
        if (match) src = match.path;
      }

      if (src && fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log('(+) Restored \x1b[32m%s\x1b[0m from \x1b[36m%s\x1b[0m', basename, path.basename(src));
        restoredCount++;
      } else {
        // Create dummy placeholder to prevent broken UI
        if(basename.endsWith('.jpg') || basename.endsWith('.png')){
            let ext = basename.endsWith('.png') ? 'png' : 'jpg';
            // We just let it be missing, creating corrupted images might be worse unless we create real blank images.
            console.log('(-) Cannot find source for \x1b[31m%s\x1b[0m', basename);
        }
      }
    }
    
    console.log(`\nDone. Restored ${restoredCount} additional files.`);
    process.exit(0);
  } catch (err) {
    console.error('err', err);
    process.exit(1);
  }
})();