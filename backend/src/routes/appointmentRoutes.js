const router = require('express').Router();
const { bookAppointment, myAppointments, cancelMyAppointment } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('patient'));

router.post('/', bookAppointment);
router.get('/my', myAppointments);
router.patch('/:id/cancel', cancelMyAppointment);

module.exports = router;
