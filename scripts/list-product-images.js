const { connectToDatabase } = require('../backend/db');

(async () => {
  try {
    const pool = await connectToDatabase();
    const result = await pool.request().query('SELECT ProductId, ImageUrl FROM CakeProductImage');
    console.log('rows:', result.recordset.length);
    for (const r of result.recordset) {
      console.log(r.ProductId, r.ImageUrl);
    }
    process.exit(0);
  } catch (err) {
    console.error('err', err);
    process.exit(1);
  }
})();