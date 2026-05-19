const cron = require('node-cron');
const SavedSearch = require('../models/SavedSearch');
const Property = require('../models/Property');
const User = require('../models/User');
const { sendEmail, savedSearchAlertTemplate } = require('../services/email.service');
const { buildPropertyQuery } = require('./queryBuilder');

const runSavedSearchAlerts = async () => {
  console.log('🔔 Running saved search alerts...');
  try {
    const savedSearches = await SavedSearch.find({}).populate('userId', 'name email');

    for (const search of savedSearches) {
      if (!search.userId || !search.userId.email) continue;

      const since = search.lastAlertSent || new Date(0);
      const query = {
        ...buildPropertyQuery(search.filters),
        createdAt: { $gt: since },
      };

      const matches = await Property.find(query).limit(5).lean();
      if (matches.length === 0) continue;

      const unsubscribeUrl = `${process.env.CLIENT_URL}/profile/saved-searches`;

      await sendEmail({
        to: search.userId.email,
        subject: `${matches.length} new propert${matches.length === 1 ? 'y' : 'ies'} match "${search.name}"`,
        html: savedSearchAlertTemplate(
          search.userId.name,
          search.name,
          matches,
          unsubscribeUrl
        ),
      });

      search.lastAlertSent = new Date();
      await search.save();
    }
    console.log('✅ Saved search alerts sent');
  } catch (err) {
    console.error('❌ Saved search alert error:', err.message);
  }
};

const startSavedSearchCron = () => {
  // Run daily at 8:00 AM EAT (UTC+3 = 05:00 UTC)
  cron.schedule('0 5 * * *', runSavedSearchAlerts, { timezone: 'Africa/Addis_Ababa' });
  console.log('📅 Saved search cron scheduled (daily 8AM EAT)');
};

module.exports = { startSavedSearchCron, runSavedSearchAlerts };
