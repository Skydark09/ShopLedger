'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, sku, price, qty, hsn, gstRate) {
  return { id, name, sku, price, qty, hsn, gstRate };
}

function figures(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: order #1001 uses 5% and 18% line rates without a coupon', function () {
  const order = {
    coupon: '',
    items: [
      item(8, 'Assam CTC Masala Chai 250g', 'BEV-001', 140, 2, '0902', 18),
      item(2, 'Unpolished Toor Dal 1kg', 'GRN-002', 165, 2, '0713', 5)
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  );
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 610, discount: 0, tax: 66.9, total: 676.9 }
  );
  assert.deepStrictEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[18, 50.4], [5, 16.5]]);
});

test('CURRENT BEHAVIOUR: order #1002 SAVE10 applies discount before HSN GST', function () {
  const order = {
    coupon: 'SAVE10',
    items: [
      item(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
      item(4, 'Cold-Pressed Sunflower Oil 1L', 'OIL-001', 190, 2, '1512', 5)
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  );
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  );
  assert.deepStrictEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 28.8], [5, 17.1]]);
});

test('CURRENT BEHAVIOUR: order #1004 SAVE10 applies the ₹150 cap before HSN GST', function () {
  const order = {
    coupon: 'SAVE10',
    items: [
      item(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', 1120, 2, '1508', 5)
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  );
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  );
  assert.deepStrictEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 104.5]]);
});

test('CURRENT BEHAVIOUR: order #1008 has matching totals for 18% items without a coupon', function () {
  const order = {
    coupon: '',
    items: [
      item(8, 'Assam CTC Masala Chai 250g', 'BEV-001', 140, 1, '0902', 18),
      item(12, 'Kokum Sherbet Concentrate 750ml', 'BEV-003', 180, 2, '2106', 18)
    ]
  };
  const result = figures(order);

  assert.deepStrictEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
    { subtotal: 500, discount: 0, tax: 90, total: 590 }
  );
  assert.deepStrictEqual(
    { subtotal: result.checkout.subtotal, discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { subtotal: 500, discount: 0, tax: 90, total: 590 }
  );
  assert.deepStrictEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[18, 25.2], [18, 64.8]]);
});

test('INVOICE MATCHES CHECKOUT: persisted HSN orders retain billed slabs, coupon and totals', function () {
  const orders = [
    {
      id: 1001,
      coupon: '',
      items: [
        { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', price: 140, qty: 2, hsn: '0902' },
        { id: 2, name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', price: 165, qty: 2, hsn: '0713' }
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        { id: 1, name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006' },
        { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', price: 190, qty: 2, hsn: '1512' }
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508' }
      ]
    },
    {
      id: 1008,
      coupon: '',
      items: [
        { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', price: 140, qty: 1, hsn: '0902' },
        { id: 12, name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', price: 180, qty: 2, hsn: '2106' }
      ]
    }
  ];

  orders.forEach(function (order) {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepStrictEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total
      },
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        cgst: checkoutFigures.cgst,
        sgst: checkoutFigures.sgst,
        total: checkoutFigures.total
      },
      'order #' + order.id + ' invoice totals should match checkout'
    );
    assert.deepStrictEqual(
      invoiceFigures.rows.map(function (row) { return [row.hsn, row.gstPercent, row.lineTax]; }),
      checkoutFigures.lines.map(function (line) { return [line.hsn, line.gstPercent, line.tax]; }),
      'order #' + order.id + ' invoice line GST should match checkout'
    );
  });
});
