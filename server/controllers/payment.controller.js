const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');
const {
  PLANS, initializePayment, verifyPayment,
  verifyWebhookSignature, getPlanConfig, calculateExpiry,
} = require('../services/chapa.service');
const { sendEmail, paymentReceiptTemplate, featuredExpiryTemplate } = require('../services/email.service');

// POST /payments/initiate
exports.initiatePayment = async (req, res) => {
  try {
    const { plan } = req.body;
    const planConfig = getPlanConfig(plan);
    if (!planConfig) return res.status(400).json({ message: 'Invalid plan. Choose basic, professional, or enterprise.' });

    // Check Chapa is configured
    if (!process.env.CHAPA_SECRET_KEY || process.env.CHAPA_SECRET_KEY === 'your_chapa_secret_key') {
      return res.status(503).json({
        message: 'Payment gateway not configured. Please add your Chapa secret key to the server .env file.',
      });
    }

    const txRef = `RE-${req.user._id}-${Date.now()}`;
    const callbackUrl = `${process.env.CLIENT_URL}/payment/callback`;
    const returnUrl = `${process.env.CLIENT_URL}/payment/success?ref=${txRef}`;

    const nameParts = req.user.name.split(' ');
    const chapaRes = await initializePayment({
      email: req.user.email,
      firstName: nameParts[0],
      lastName: nameParts.slice(1).join(' ') || nameParts[0],
      amount: planConfig.price,
      txRef,
      callbackUrl,
      returnUrl,
      plan: planConfig.label,
    });

    if (!chapaRes.data?.checkout_url) {
      return res.status(502).json({ message: 'Chapa did not return a checkout URL. Check your Chapa secret key.' });
    }

    const payment = new Payment({
      agentId: req.user._id,
      plan,
      amount: planConfig.price,
      chapaRef: txRef,
      chapaCheckoutUrl: chapaRes.data.checkout_url,
      status: 'pending',
    });
    await payment.save();

    res.json({ checkoutUrl: chapaRes.data.checkout_url, txRef });
  } catch (err) {
    console.error('Payment initiate error:', err.response?.data || err.message);
    const msg = err.response?.data?.message || err.message || 'Payment initiation failed';
    res.status(500).json({ message: msg });
  }
};

// GET /payments/verify/:ref
exports.verifyPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findOne({ chapaRef: req.params.ref });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    if (payment.status === 'success') {
      return res.json({ status: 'success', payment });
    }

    const chapaRes = await verifyPayment(req.params.ref);
    if (chapaRes.data?.status === 'success') {
      await activatePayment(payment);
    }

    res.json({ status: payment.status, payment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /payments/webhook (raw body)
exports.webhook = async (req, res) => {
  try {
    const signature = req.headers['chapa-signature'] || req.headers['x-chapa-signature'];
    const rawBody = req.body; // raw buffer

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ message: 'Invalid signature' });
    }

    const event = JSON.parse(rawBody.toString());
    const txRef = event.tx_ref || event.trx_ref;
    if (!txRef) return res.status(400).json({ message: 'No tx_ref' });

    const payment = await Payment.findOne({ chapaRef: txRef });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    // Idempotency check
    if (payment.status === 'success') return res.json({ message: 'Already processed' });

    if (event.status === 'success') {
      await activatePayment(payment);
    } else {
      payment.status = 'failed';
      await payment.save();
    }

    res.json({ message: 'Webhook processed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /payments/my
exports.getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ agentId: req.user._id }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Helper: activate payment and update user plan
async function activatePayment(payment) {
  const planConfig = getPlanConfig(payment.plan);
  const expiresAt = calculateExpiry(payment.plan);

  payment.status = 'success';
  payment.activatedAt = new Date();
  payment.expiresAt = expiresAt;
  await payment.save();

  const user = await User.findById(payment.agentId);
  if (user) {
    user.featuredPlan = {
      plan: payment.plan,
      slotsTotal: planConfig.slots,
      slotsUsed: user.featuredPlan?.slotsUsed || 0,
      expiresAt,
    };
    await user.save();

    await sendEmail({
      to: user.email,
      subject: 'Payment Confirmed — Featured Listing Active',
      html: paymentReceiptTemplate(user.name, planConfig.label, payment.amount, expiresAt),
    }).catch(console.error);
  }
}
