const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Get the single dashboard configuration
router.get('/', async (req, res) => {
  try {
    // We assume there's only one dashboard for the user in this app
    let config = await prisma.dashboardConfig.findFirst();
    if (!config) {
      const defaultLayout = [
        { i: 'w1', x: 0, y: 0, w: 3, h: 2 },
        { i: 'w2', x: 3, y: 0, w: 3, h: 2 },
        { i: 'w3', x: 6, y: 0, w: 3, h: 2 },
        { i: 'w_date', x: 9, y: 0, w: 3, h: 1 },
        { i: 'w4', x: 0, y: 2, w: 4, h: 5 },
        { i: 'w5', x: 4, y: 2, w: 4, h: 5 },
        { i: 'w_line', x: 8, y: 2, w: 4, h: 5 },
        { i: 'w_area', x: 0, y: 7, w: 6, h: 5 },
        { i: 'w_scatter', x: 6, y: 7, w: 6, h: 5 },
        { i: 'w6', x: 0, y: 12, w: 12, h: 6 }
      ];
      const defaultWidgets = {
        'w1': { id: 'w1', type: 'kpi', title: 'Total Revenue', settings: { metric: 'Total amount', aggregation: 'Sum', format: 'Currency', precision: 2 } },
        'w2': { id: 'w2', type: 'kpi', title: 'Total Items Sold', settings: { metric: 'Quantity', aggregation: 'Sum', format: 'Number', precision: 0 } },
        'w3': { id: 'w3', type: 'kpi', title: 'Average Order Value', settings: { metric: 'Total amount', aggregation: 'Average', format: 'Currency', precision: 2 } },
        'w_date': { id: 'w_date', type: 'date', title: 'Date Filter', settings: {} },
        'w4': { id: 'w4', type: 'bar', title: 'Revenue by Product', settings: { xAxis: 'Product', yAxis: 'Total amount', chartColor: '#2D8CFF', showDataLabel: true } },
        'w5': { id: 'w5', type: 'pie', title: 'Order Status Distribution', settings: { chartData: 'Status', showLegend: true } },
        'w_line': { id: 'w_line', type: 'line', title: 'Sales Trend', settings: { xAxis: 'Product', yAxis: 'Total amount', chartColor: '#FFB020' } },
        'w_area': { id: 'w_area', type: 'area', title: 'Volume Trend', settings: { xAxis: 'Product', yAxis: 'Quantity', chartColor: '#9E77ED' } },
        'w_scatter': { id: 'w_scatter', type: 'scatter', title: 'Price vs Quantity', settings: { xAxis: 'Unit price', yAxis: 'Quantity', chartColor: '#FF5E5E' } },
        'w6': { id: 'w6', type: 'table', title: 'Recent Orders', settings: { columns: ['Customer name', 'Product', 'Order date', 'Total amount', 'Status'], pagination: '5', headerBackground: '#54bd95' } },
      };
      
      // Create comprehensive default if none exists
      config = await prisma.dashboardConfig.create({
        data: {
          layout: JSON.stringify({ lg: defaultLayout, md: defaultLayout, sm: defaultLayout }),
          widgets: JSON.stringify(defaultWidgets)
        }
      });
    }
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard config' });
  }
});

// Update or create dashboard config
router.post('/', async (req, res) => {
  try {
    const { layout, widgets } = req.body;
    let config = await prisma.dashboardConfig.findFirst();
    
    if (config) {
      config = await prisma.dashboardConfig.update({
        where: { id: config.id },
        data: { layout, widgets }
      });
    } else {
      config = await prisma.dashboardConfig.create({
        data: { layout, widgets }
      });
    }
    res.json(config);
  } catch (error) {
    res.status(400).json({ error: 'Failed to save dashboard config' });
  }
});

module.exports = router;
