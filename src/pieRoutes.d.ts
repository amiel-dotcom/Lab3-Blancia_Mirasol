// ===== PRODUCTS =====

router.get('/products', async (req: Request, res: Response) => {
  try {
    const { category } = req.query;
    let result;
    if (category) {
      result = await pool.query(
        'SELECT * FROM product WHERE category = $1',
        [category]
      );
    } else {
      result = await pool.query('SELECT * FROM product');
    }
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/products/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM product WHERE product_id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/products', async (req: Request, res: Response) => {
  try {
    const { product_id, product_name, category, unit_price } = req.body;
    const result = await pool.query(
      `INSERT INTO product (product_id, product_name, category, unit_price)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [product_id, product_name, category, unit_price]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Bad request' });
  }
});

router.patch('/products/:id/price', async (req: Request, res: Response) => {
  try {
    const { unit_price } = req.body;
    const result = await pool.query(
      `UPDATE product SET unit_price = $1
       WHERE product_id = $2 RETURNING *`,
      [unit_price, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ===== VENDORS =====

router.get('/vendors', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM vendor');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ===== SUPPLIES =====

router.get('/supplies/vendor/:vendorId', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM supplies WHERE vendor_id = $1',
      [req.params.vendorId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/supplies/:vendorId/:productId', async (req: Request, res: Response) => {
  try {
    const { stock_quantity } = req.body;
    const result = await pool.query(
      `UPDATE supplies SET stock_quantity = $1
       WHERE vendor_id = $2 AND product_id = $3 RETURNING *`,
      [stock_quantity, req.params.vendorId, req.params.productId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Supply record not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});