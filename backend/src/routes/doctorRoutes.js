const router = require('express').Router();
const { listDoctors, listSpecialities, getDoctor, getDoctorSlots } = require('../controllers/doctorController');

// Public routes: anyone can browse doctors and see free slots
router.get('/', listDoctors);
router.get('/specialities', listSpecialities);
router.get('/:id', getDoctor);
router.get('/:id/slots', getDoctorSlots);

module.exports = router;
