const express = require('express');
const router = express.Router();
const {
  getNotifications,
  markNotificationRead,
  markAllRead,
  registerPushToken,
  unregisterPushToken,
} = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');

// All notification endpoints require user authentication
router.use(authenticate);

router.get('/', getNotifications);
router.post('/push-token', registerPushToken);
router.delete('/push-token', unregisterPushToken);
router.patch('/:id/read', markNotificationRead);
router.put('/:id/read', markNotificationRead);
router.post('/read-all', markAllRead);
router.put('/read-all', markAllRead);

module.exports = router;
