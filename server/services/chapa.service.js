const axios = require('axios');
const crypto = require('crypto');

const CHAPA_BASE_URL = process.env.CHAPA_BASE_URL || 'https://api.chapa.co/v1';

const PLANS = {
  basic:        { price: 499,   months: 1,  slots: 1,  label: 'Basic' },
  professional: { price: 1299,  months: 3,  slots: 3,  label: 'Professional' },
  enterprise:   { price: 3999,  months: 12, slots: 999, label: 'Enterprise' },
};

const initializePayment = async ({ email, firstName, lastName, amount, txRef, callbackUrl, returnUrl, plan }) => {
  const response = await axios.post(
    `${CHAPA_BASE_URL}/transaction/initialize`,
    {
      email,
      first_name: firstName,
      last_name: lastName,
      amount: amount.toString(),
      currency: 'ETB',
      tx_ref: txRef,
      callback_url: callbackUrl,
      return_url: returnUrl,
      customization: {
        title: `Ethiopia Real Estate — ${plan} Plan`,
        description: `Featured listing subscription: ${plan}`,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

const verifyPayment = async (txRef) => {
  const response = await axios.get(
    `${CHAPA_BASE_URL}/transaction/verify/${txRef}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
      },
    }
  );
  return response.data;
};

const verifyWebhookSignature = (rawBody, signature) => {
  const hash = crypto
    .createHmac('sha256', process.env.CHAPA_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  return hash === signature;
};

const getPlanConfig = (plan) => PLANS[plan];

const calculateExpiry = (plan) => {
  const config = PLANS[plan];
  if (!config) throw new Error('Invalid plan');
  const expiry = new Date();
  expiry.setMonth(expiry.getMonth() + config.months);
  return expiry;
};

module.exports = {
  PLANS,
  initializePayment,
  verifyPayment,
  verifyWebhookSignature,
  getPlanConfig,
  calculateExpiry,
};
