const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await prisma.customerOrder.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Create new order
router.post('/', async (req, res) => {
  try {
    const data = req.body;
    console.log('Received order data:', data);
    // Calculate total amount if provided just quantity & unit price
    const totalAmount = data.quantity * data.unitPrice;
    
    const newOrder = await prisma.customerOrder.create({
      data: {
        ...data,
        totalAmount
      }
    });
    console.log('Successfully created order:', newOrder.id);
    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(400).json({ error: 'Failed to create order', details: error.message });
  }
});

// Update order
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;
    const totalAmount = data.quantity * data.unitPrice;
    
    const updatedOrder = await prisma.customerOrder.update({
      where: { id },
      data: {
        ...data,
        totalAmount
      }
    });
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ error: 'Failed to update order' });
  }
});

// Delete order
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.customerOrder.delete({
      where: { id }
    });
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete order' });
  }
});

module.exports = router;
