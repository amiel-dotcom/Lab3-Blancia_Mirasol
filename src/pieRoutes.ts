import { Router, Request, Response } from 'express';
import { pool } from './db';

const router = Router();

// ===== CUSTOMERS =====

router.get('/customers', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM customer');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/customers/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM customer WHERE customer_id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/customers', async (req: Request, res: Response) => {
  const { customer_id, customer_name, city, membership_level } = req.body;
  if (!customer_id || !customer_name) {
    return res.status(400).json({ message: 'customer_id and customer_name are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO customer (customer_id, customer_name, city, membership_level)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [customer_id, customer_name, city, membership_level]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(400).json({ message: 'customer_id already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/customers/:id', async (req: Request, res: Response) => {
  const { city, membership_level } = req.body;
  try {
    const result = await pool.query(
      `UPDATE customer SET city = $1, membership_level = $2
       WHERE customer_id = $3 RETURNING *`,
      [city, membership_level, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/customers/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'DELETE FROM customer WHERE customer_id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json({ message: 'Customer deleted' });
  } catch (err: any) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ message: 'Cannot delete customer with existing orders' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ===== ORDERS =====

router.get('/orders', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM orders');
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/orders/customer/:customerId', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders WHERE customer_id = $1',
      [req.params.customerId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/orders', async (req: Request, res: Response) => {
  const { order_id, customer_id, order_date, shipping_city } = req.body;
  if (!order_id || !customer_id) {
    return res.status(400).json({ message: 'order_id and customer_id are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO orders (order_id, customer_id, order_date, shipping_city)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [order_id, customer_id, order_date, shipping_city]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ message: 'customer_id does not exist' });
    }
    if (err.code === '23505') {
      return res.status(400).json({ message: 'order_id already exists' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/orders/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'DELETE FROM orders WHERE order_id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.status(200).json({ message: 'Order deleted' });
  } catch (err: any) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ message: 'Cannot delete order with existing order items' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});

// ===== ORDER ITEMS =====

router.get('/order-items/:orderId', async (req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM order_item WHERE order_id = $1',
      [req.params.orderId]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/order-items', async (req: Request, res: Response) => {
  const { order_id, product_id, quantity, discount } = req.body;
  if (!order_id || !product_id || quantity === undefined) {
    return res.status(400).json({ message: 'order_id, product_id, and quantity are required' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO order_item (order_id, product_id, quantity, discount)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [order_id, product_id, quantity, discount]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    console.error(err);
    if (err.code === '23503') {
      return res.status(400).json({ message: 'order_id or product_id does not exist' });
    }
    if (err.code === '23505') {
      return res.status(400).json({ message: 'This product is already on that order' });
    }
    res.status(500).json({ message: 'Internal server error' });
  }
});
export default router;