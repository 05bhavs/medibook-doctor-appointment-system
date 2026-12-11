// Shape database documents into the flat objects the frontend uses.

function formatDoctor(doc, { includeContact = false } = {}) {
  if (!doc) return null;
  const user = doc.user || {};
  const out = {
    _id: doc._id,
    userId: user._id,
    name: user.name,
    speciality: doc.speciality,
    degree: doc.degree,
    experience: doc.experience,
    fees: doc.fees,
    about: doc.about,
    image: doc.image,
    clinicAddress: doc.clinicAddress,
    available: doc.available,
    workingDays: doc.workingDays,
    startTime: doc.startTime,
    endTime: doc.endTime,
    slotDuration: doc.slotDuration,
  };
  if (includeContact) {
    out.email = user.email;
    out.phone = user.phone;
    out.isActive = user.isActive;
    out.createdAt = doc.createdAt;
  }
  return out;
}

function formatAppointment(doc) {
  if (!doc) return null;
  const patient = doc.patient && doc.patient._id ? doc.patient : null;
  const doctor = doc.doctor && doc.doctor._id ? doc.doctor : null;
  return {
    _id: doc._id,
    date: doc.date,
    time: doc.time,
    reason: doc.reason,
    fees: doc.fees,
    status: doc.status,
    cancelledBy: doc.cancelledBy,
    notes: doc.notes,
    createdAt: doc.createdAt,
    patient: patient && {
      _id: patient._id,
      name: patient.name,
      email: patient.email,
      phone: patient.phone,
      gender: patient.gender,
      dob: patient.dob,
    },
    doctor: doctor && {
      _id: doctor._id,
      name: doctor.user && doctor.user.name,
      speciality: doctor.speciality,
      image: doctor.image,
      clinicAddress: doctor.clinicAddress,
    },
  };
}

const DOCTOR_POPULATE = { path: 'doctor', select: 'speciality image clinicAddress user', populate: { path: 'user', select: 'name' } };
const PATIENT_POPULATE = { path: 'patient', select: 'name email phone gender dob' };

module.exports = { formatDoctor, formatAppointment, DOCTOR_POPULATE, PATIENT_POPULATE };
