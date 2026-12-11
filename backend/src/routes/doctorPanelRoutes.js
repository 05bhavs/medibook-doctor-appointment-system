const router = require('express').Router();
const {
  dashboard,
  listAppointments,
  updateAppointment,
  getProfile,
  updateProfile,
} = require('../controllers/doctorPanelController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('doctor'));

router.get('/dashboard', dashboard);
router.get('/appointments', listAppointments);
router.patch('/appointments/:id', updateAppointment);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;
