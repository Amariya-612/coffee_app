import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  initializePayment,
  markPaymentVerified,
  verifyChapaSignature,
  verifyChapaTransactionRemote,
} from '../services/paymentService.js';

export const initPayment = asyncHandler(async (req, res) => {
  const { orderId, provider, returnUrl } = req.body;

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('You do not have permission to pay for this order.', 403);
  }

  const result = await initializePayment({ order, provider, returnUrl });
  return sendSuccess(
    res,
    {
      ...result,
      payment: { ...result.payment, amount: Number(result.payment.amount) },
    },
    result.mode === 'sandbox'
      ? 'Sandbox payment session initialized (no real charge)'
      : 'Payment initialized successfully',
    201
  );
});

export const paymentWebhook = asyncHandler(async (req, res) => {
  const txRef = req.body?.tx_ref || req.body?.transactionReference || req.body?.trx_ref;
  if (!txRef) {
    throw new AppError('Missing transaction reference in webhook payload.', 400);
  }

  const payment = await prisma.payment.findUnique({
    where: { transactionReference: txRef },
  });
  if (!payment) {
    throw new AppError('Transaction reference not recognized.', 404);
  }

  // Live Chapa webhook verification
  if (payment.provider === 'CHAPA') {
    if (!verifyChapaSignature(req)) {
      throw new AppError('Invalid webhook signature.', 401);
    }
    const remote = await verifyChapaTransactionRemote(txRef);
    const verified = remote.verified && Number(remote.amount) >= Number(payment.amount);
    const result = await markPaymentVerified({
      transactionReference: txRef,
      status: verified ? 'SUCCESS' : 'FAILED',
      meta: { webhookVerifiedAt: new Date().toISOString(), remoteStatus: remote.raw?.status },
    });
    return sendSuccess(
      res,
      { status: result.payment.status, orderStatus: result.order.orderStatus },
      'Webhook verified'
    );
  }

  // Sandbox verification only allowed when explicitly NOT in live production mode
  if (payment.provider.endsWith('_SANDBOX') && env.paymentMode === 'sandbox') {
    const simulatedStatus = req.body?.status === 'FAILED' ? 'FAILED' : 'SUCCESS';
    const result = await markPaymentVerified({
      transactionReference: txRef,
      status: simulatedStatus,
      meta: { sandboxConfirmed: true },
    });
    return sendSuccess(
      res,
      {
        status: result.payment.status,
        orderStatus: result.order.orderStatus,
        mode: 'sandbox',
      },
      simulatedStatus === 'SUCCESS'
        ? 'Sandbox payment verified'
        : 'Sandbox payment marked as failed'
    );
  }

  throw new AppError('Webhook verification is not available for this provider mode.', 400);
});

export const verifySandboxPayment = asyncHandler(async (req, res) => {
  if (env.paymentMode !== 'sandbox' && env.isProduction) {
    throw new AppError('Sandbox verification is disabled in production.', 403);
  }

  const { id } = req.params;
  const outcome = req.body?.outcome === 'FAILED' ? 'FAILED' : 'SUCCESS';

  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { order: true },
  });
  if (!payment) {
    throw new AppError('Payment record not found.', 404);
  }
  if (payment.order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('Not authorized to verify this payment.', 403);
  }
  if (!payment.provider.endsWith('_SANDBOX')) {
    throw new AppError('Only sandbox payments can be confirmed via this endpoint.', 400);
  }

  const result = await markPaymentVerified({
    transactionReference: payment.transactionReference,
    status: outcome,
    meta: { verifiedByUser: req.user.id, mode: 'sandbox' },
  });

  return sendSuccess(
    res,
    {
      payment: { ...result.payment, amount: Number(result.payment.amount) },
      orderStatus: result.order.orderStatus,
      paymentStatus: result.order.paymentStatus,
    },
    outcome === 'SUCCESS'
      ? 'Sandbox payment verified (test mode)'
      : 'Sandbox payment marked as failed'
  );
});

export const getPaymentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { order: { select: { userId: true, orderNumber: true, paymentStatus: true, orderStatus: true } } },
  });

  if (!payment) {
    throw new AppError('Payment not found.', 404);
  }
  if (payment.order.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new AppError('You do not have permission to view this payment.', 403);
  }

  return sendSuccess(
    res,
    { ...payment, amount: Number(payment.amount) },
    'Payment status retrieved'
  );
});
