const { connectToDatabase } = require('../backend/db');

(async () => {
  try {
    const pool = await connectToDatabase();
    
    // Check multiple tables for image references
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
          if (r.url && r.url.includes('/uploads/')) {
            allUrls.add(r.url);
          }
        });
      } catch (e) {
        // Table might not exist or column might not exist, ignore
      }
    }
    
    console.log('--- Missing Uploads ---');
    for (const url of allUrls) {
      const basename = url.split('/').pop();
      console.log(basename);
    }
    console.log('Total URLs referencing uploads:', allUrls.size);
    
    process.exit(0);
  } catch (err) {
    console.error('err', err);
    process.exit(1);
  }
})();