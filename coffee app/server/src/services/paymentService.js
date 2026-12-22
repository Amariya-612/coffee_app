import crypto from 'crypto';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

const createTxRef = (prefix, orderNumber) =>
  `${prefix}-${orderNumber}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

/**
 * Payment adapter architecture supporting:
 * - SANDBOX (development simulation with server-verified reference)
 * - CHAPA (live Chapa API when CHAPA_SECRET_KEY is configured)
 * - TELEBIRR (structured placeholder awaiting merchant credentials)
 */
export const initializePayment = async ({ order, provider, returnUrl }) => {
  if (order.paymentStatus === 'PAID') {
    throw new AppError('This order has already been paid.', 400);
  }

  const chosenProvider = (provider || order.paymentMethod || 'SANDBOX').toUpperCase();
  if (chosenProvider === 'COD') {
    throw new AppError('Cash on Delivery orders do not require online payment initialization.', 400);
  }

  const txRef = createTxRef('BUNA', order.orderNumber);
  const amount = Number(order.total);

  // Chapa live integration when configured
  if (chosenProvider === 'CHAPA' && env.chapa.secretKey) {
    const response = await fetch(`${env.chapa.baseUrl}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.chapa.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount.toFixed(2),
        currency: 'ETB',
        email: order.shippingEmail,
        first_name: order.shippingName.split(' ')[0] || order.shippingName,
        last_name: order.shippingName.split(' ').slice(1).join(' ') || 'Customer',
        phone_number: order.shippingPhone,
        tx_ref: txRef,
        callback_url: `${env.clientUrl}/api/v1/payments/webhook`,
        return_url: returnUrl || `${env.clientUrl}/tracking/${order.orderNumber}`,
        customization: {
          title: 'Buna Coffee',
          description: `Order ${order.orderNumber}`,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok || data.status !== 'success') {
      throw new AppError(data.message || 'Unable to initialize Chapa payment.', 502);
    }

    const payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: 'CHAPA',
        transactionReference: txRef,
        amount,
        currency: 'ETB',
        status: 'PENDING',
        rawMeta: { mode: 'live' },
      },
    });

    return {
      payment,
      mode: 'live',
      provider: 'CHAPA',
      checkoutUrl: data.data?.checkout_url,
      transactionReference: txRef,
    };
  }

  // Telebirr live integration check
  if (
    chosenProvider === 'TELEBIRR' &&
    env.telebirr.appId &&
    env.telebirr.appKey &&
    env.telebirr.baseUrl
  ) {
    // Merchant-specific RSA signing and request payload would be dispatched here
    // using official Telebirr merchant API documentation and server-side env credentials.
    throw new AppError(
      'Telebirr live signing requires your merchant RSA configuration in server/src/services/paymentService.js.',
      501
    );
  }

  // Sandbox / development mode — NEVER pretends a live gateway charge happened
  if (env.paymentMode !== 'sandbox' && env.isProduction) {
    throw new AppError(
      `${chosenProvider} payment credentials are not configured on the server.`,
      503
    );
  }

  const payment = await prisma.payment.create({
    data: {
      orderId: order.id,
      provider: `${chosenProvider}_SANDBOX`,
      transactionReference: txRef,
      amount,
      currency: 'ETB',
      status: 'PENDING',
      rawMeta: { mode: 'sandbox', requestedProvider: chosenProvider },
    },
  });

  return {
    payment,
    mode: 'sandbox',
    provider: chosenProvider,
    transactionReference: txRef,
    instructions:
      'Sandbox mode active: no real money is charged. Confirm via the server verification endpoint to complete test payment.',
  };
};

export const verifyChapaSignature = (req) => {
  if (!env.chapa.webhookSecret) return false;
  const sig = req.headers['chapa-signature'] || req.headers['x-chapa-signature'];
  if (!sig) return false;
  const expected = crypto
    .createHmac('sha256', env.chapa.webhookSecret)
    .update(JSON.stringify(req.body))
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
};

export const markPaymentVerified = async ({ transactionReference, status, meta = {} }) => {
  const payment = await prisma.payment.findUnique({
    where: { transactionReference },
    include: { order: true },
  });

  if (!payment) {
    throw new AppError('Payment transaction not found.', 404);
  }

  if (payment.status === 'SUCCESS' && status === 'SUCCESS') {
    return { payment, order: payment.order };
  }

  const isSuccess = status === 'SUCCESS';

  const result = await prisma.$transaction(async (tx) => {
    const updatedPayment = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: isSuccess ? 'SUCCESS' : 'FAILED',
        verifiedAt: new Date(),
        rawMeta: { ...(payment.rawMeta || {}), ...meta },
      },
    });

    const updatedOrder = await tx.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: isSuccess ? 'PAID' : 'FAILED',
        ...(isSuccess && payment.order.orderStatus === 'ORDER_PLACED'
          ? { orderStatus: 'CONFIRMED' }
          : {}),
      },
    });

    if (isSuccess && payment.order.orderStatus === 'ORDER_PLACED') {
      await tx.orderStatusHistory.create({
        data: {
          orderId: payment.orderId,
          status: 'CONFIRMED',
          note: `Payment verified via ${payment.provider} (${transactionReference})`,
        },
      });
    }

    return { payment: updatedPayment, order: updatedOrder };
  });

  return result;
};

export const verifyChapaTransactionRemote = async (txRef) => {
  if (!env.chapa.secretKey) {
    throw new AppError('Chapa secret key is not configured.', 503);
  }
  const res = await fetch(`${env.chapa.baseUrl}/transaction/verify/${encodeURIComponent(txRef)}`, {
    headers: { Authorization: `Bearer ${env.chapa.secretKey}` },
  });
  const data = await res.json();
  if (!res.ok || data.status !== 'success') {
    return { verified: false, raw: data };
  }
  return {
    verified: data.data?.status === 'success',
    amount: Number(data.data?.amount),
    raw: data.data,
  };
};
