const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const PRODUCTS = [
  { name: 'Fiber Internet 300 Mbps', price: 50 },
  { name: '5GUnlimited Mobile Plan', price: 60 },
  { name: 'Fiber Internet 1 Gbps', price: 100 },
  { name: 'Business Internet 500 Mbps', price: 120 },
  { name: 'VoIP Corporate Package', price: 80 }
];
const STATUSES = ['Pending', 'In progress', 'Completed'];
const CREATORS = ['Mr. Michael Harris', 'Mr. Ryan Cooper', 'Ms. Olivia Carter', 'Mr. Lucas Martin'];

async function main() {
  console.log('Seeding database...');
  
  await prisma.customerOrder.deleteMany({});
  
  const orders = [];
  for (let i = 0; i < 20; i++) {
    const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    orders.push({
      firstName: `User${i}`,
      lastName: `Test`,
      email: `user${i}@example.com`,
      phone: `555-010${i}`,
      street: `${i} Main St`,
      city: 'Metropolis',
      state: 'NY',
      postal: '10001',
      country: 'United States',
      orderDate: date,
      product: product.name,
      quantity,
      unitPrice: product.price,
      totalAmount: quantity * product.price,
      status: STATUSES[Math.floor(Math.random() * STATUSES.length)],
      createdBy: CREATORS[Math.floor(Math.random() * CREATORS.length)],
    });
  }
  
  for (const order of orders) {
    await prisma.customerOrder.create({ data: order });
  }

  const layout = [
    { i: 'w1', x: 0, y: 0, w: 3, h: 2 },
    { i: 'w2', x: 3, y: 0, w: 3, h: 2 },
    { i: 'w3', x: 6, y: 0, w: 3, h: 2 },
    { i: 'w_date', x: 9, y: 0, w: 3, h: 1 },
    { i: 'w4', x: 0, y: 2, w: 6, h: 6 },
    { i: 'w5', x: 6, y: 2, w: 6, h: 6 },
    { i: 'w6', x: 0, y: 8, w: 12, h: 6 }
  ];

  const widgets = {
    'w1': { id: 'w1', type: 'kpi', title: 'Total Revenue', settings: { metric: 'Total amount', aggregation: 'Sum', format: 'Currency', precision: 2 } },
    'w2': { id: 'w2', type: 'kpi', title: 'Total Items Sold', settings: { metric: 'Quantity', aggregation: 'Sum', format: 'Number', precision: 0 } },
    'w3': { id: 'w3', type: 'kpi', title: 'Average Order Value', settings: { metric: 'Total amount', aggregation: 'Average', format: 'Currency', precision: 2 } },
    'w_date': { id: 'w_date', type: 'date', title: 'Date Filter', settings: {} },
    'w4': { id: 'w4', type: 'bar', title: 'Revenue by Product', settings: { xAxis: 'Product', yAxis: 'Total amount', chartColor: '#2D8CFF', showDataLabel: true } },
    'w5': { id: 'w5', type: 'pie', title: 'Order Status Distribution', settings: { chartData: 'Status', showLegend: true } },
    'w6': { id: 'w6', type: 'table', title: 'Recent Orders', settings: { columns: ['Customer name', 'Product', 'Order date', 'Total amount', 'Status'], pagination: '5', headerBackground: '#54bd95' } },
  };

  const existingConfig = await prisma.dashboardConfig.findFirst();
  if (existingConfig) {
    await prisma.dashboardConfig.update({
      where: { id: existingConfig.id },
      data: { layout: JSON.stringify({ lg: layout, md: layout, sm: layout }), widgets: JSON.stringify(widgets) }
    });
  } else {
    await prisma.dashboardConfig.create({
      data: { layout: JSON.stringify({ lg: layout, md: layout, sm: layout }), widgets: JSON.stringify(widgets) }
    });
  }

  console.log('Database seeded successfully.');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
