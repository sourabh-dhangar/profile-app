const express = require('express');
const router = express.Router();
const { getWallet, validateReferralCode } = require('../controllers/coinController');
const { authenticate } = require('../middleware/auth');

// Specific static routes first
router.get('/wallet', authenticate, getWallet);
router.post('/referral/validate', validateReferralCode);
router.get('/referral/:code', validateReferralCode);

module.exports = router;
