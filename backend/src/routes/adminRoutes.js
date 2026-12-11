const router = require('express').Router();
const admin = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', admin.stats);

router.get('/doctors', admin.listDoctors);
router.post('/doctors', admin.createDoctor);
router.put('/doctors/:id', admin.updateDoctor);
router.delete('/doctors/:id', admin.deleteDoctor);
router.patch('/doctors/:id/availability', admin.toggleAvailability);

router.get('/patients', admin.listPatients);
router.patch('/users/:id/status', admin.toggleUserStatus);

router.get('/appointments', admin.listAppointments);
router.patch('/appointments/:id/cancel', admin.cancelAppointment);

module.exports = router;
