'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

function assertCurrentFigures(order, expectedInvoice, expectedCheckout) {
  const invoiceFigures = invoice.computeInvoiceFigures(order);
  const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    gstPercents: invoiceFigures.rows.map((row) => row.gstPercent),
    lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
  }, expectedInvoice);

  assert.deepEqual({
    subtotal: checkoutFigures.subtotal,
    discount: checkoutFigures.discount,
    tax: checkoutFigures.tax,
    cgst: checkoutFigures.cgst,
    sgst: checkoutFigures.sgst,
    total: checkoutFigures.total
  }, expectedCheckout);
}

test('CURRENT BEHAVIOUR: #1001-like 5% and 12% lines without a coupon', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      item('Unpolished Toor Dal 1kg', 165, 2, '0713', 5),
      item('Pasteurized Table Butter 500g', 260, 1, '0405', 12)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 590,
    discount: 0,
    tax: 47.7,
    cgst: 23.85,
    sgst: 23.85,
    total: 637.7,
    gstPercents: [5, 12],
    lineTaxes: [16.5, 31.2]
  }, {
    subtotal: 590,
    discount: 0,
    tax: 47.7,
    cgst: 23.85,
    sgst: 23.85,
    total: 637.7
  });
});

test('CURRENT BEHAVIOUR: #1002-like SAVE10 matches checkout discount and post-discount GST', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      item('Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
      item('Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', 5)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    gstPercents: [5, 5],
    lineTaxes: [28.8, 17.1]
  }, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9
  });
});

test('CURRENT BEHAVIOUR: #1004-like SAVE10 applies the ₹150 cap before GST', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [item('Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)]
  };

  assertCurrentFigures(order, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    gstPercents: [5],
    lineTaxes: [104.5]
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008-like all-18% lines without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      item('Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
      item('Kokum Sherbet Concentrate 750ml', 180, 2, '2106', 18)
    ]
  };

  assertCurrentFigures(order, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    gstPercents: [18, 18],
    lineTaxes: [25.2, 64.8]
  }, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590
  });
});

test('CORRECT BEHAVIOUR: invoice applies coupon discount before HSN GST', () => {
  const order = {
    id: 1010,
    coupon: 'SAVE10',
    items: [
      { name: 'Indrayani Basmati Rice 5kg', price: 640, qty: 1, hsn: '1006' },
      { name: 'Pasteurized Table Butter 500g', price: 260, qty: 1, hsn: '0405' }
    ]
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const invoiceFigures = invoice.computeInvoiceFigures(order);

  assert.deepEqual({
    subtotal: invoiceFigures.subtotal,
    discount: invoiceFigures.discount,
    tax: invoiceFigures.tax,
    cgst: invoiceFigures.cgst,
    sgst: invoiceFigures.sgst,
    total: invoiceFigures.total,
    gstPercents: invoiceFigures.rows.map((row) => row.gstPercent),
    lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
  }, {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total,
    gstPercents: [5, 12],
    lineTaxes: [28.8, 28.08]
  });
});
