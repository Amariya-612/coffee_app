import { describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import {
  calculateOrderTotals,
  generateOrderNumber,
  getUnitPriceForSize,
} from '../src/utils/pricing.js';

describe('Pricing & Order Calculation Helpers', () => {
  it('computes authoritative unit prices by size', () => {
    expect(getUnitPriceForSize(320, '250g', false)).toBe(320);
    expect(getUnitPriceForSize(320, '500g', false)).toBe(592);
    expect(getUnitPriceForSize(320, '1kg', false)).toBe(1120);
    expect(getUnitPriceForSize(100, 'Large', true)).toBe(125);
  });

  it('applies delivery fee below threshold and waives above threshold', () => {
    const small = calculateOrderTotals([{ subtotal: 670 }]);
    expect(small.subtotal).toBe(670);
    expect(small.deliveryFee).toBe(50);
    expect(small.discount).toBe(0);
    expect(small.total).toBe(720);

    const freeShip = calculateOrderTotals([{ subtotal: 1600 }]);
    expect(freeShip.deliveryFee).toBe(0);
    expect(freeShip.total).toBe(1600);
  });

  it('applies valid promo codes and ignores invalid ones', () => {
    const discounted = calculateOrderTotals([{ subtotal: 1000 }], 'buna10');
    expect(discounted.promoCode).toBe('BUNA10');
    expect(discounted.discount).toBe(100);
    expect(discounted.total).toBe(950);

    const invalid = calculateOrderTotals([{ subtotal: 1000 }], 'FAKECODE');
    expect(invalid.promoCode).toBeNull();
    expect(invalid.discount).toBe(0);
    expect(invalid.total).toBe(1050);
  });

  it('generates formatted Buna Coffee order numbers', () => {
    const orderNo = generateOrderNumber();
    expect(orderNo).toMatch(/^BC-\d{8}-\d{4}$/);
  });
});

describe('API Health, Security & Route Contracts', () => {
  it('GET /api/v1/health returns healthy status and Helmet headers', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('Buna Coffee API');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('returns 404 JSON for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('blocks unauthenticated access to protected endpoints', async () => {
    const protectedEndpoints = [
      ['get', '/api/v1/auth/me'],
      ['get', '/api/v1/cart'],
      ['post', '/api/v1/orders'],
      ['get', '/api/v1/orders'],
      ['get', '/api/v1/wishlist'],
      ['get', '/api/v1/users/profile'],
      ['get', '/api/v1/admin/dashboard'],
      ['get', '/api/v1/admin/orders'],
      ['post', '/api/v1/products'],
    ];

    for (const [method, url] of protectedEndpoints) {
      const res = await request(app)[method](url);
      expect(res.status, `${method.toUpperCase()} ${url} should require auth`).toBe(401);
    }
  });

  it('rejects malformed registration input with 400 validation errors', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('rejects invalid login payloads with 400', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'bad',
      password: '',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid newsletter emails with 400', async () => {
    const res = await request(app).post('/api/v1/newsletter').send({ email: 'nope' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
