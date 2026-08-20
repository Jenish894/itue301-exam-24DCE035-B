const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Import Models
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

// Import Middlewares
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

// Fallback in-memory data for Task 3 in-memory requirement
const inMemoryDoctors = [
  {
    _id: 'doc_1',
    name: 'Dr. Rajesh Sharma',
    email: 'dr.sharma@medcareplus.com',
    specialisation: 'Cardiology',
    available: true,
  },
  {
    _id: 'doc_2',
    name: 'Dr. Priya Patel',
    email: 'dr.patel@medcareplus.com',
    specialisation: 'Neurology',
    available: true,
  },
  {
    _id: 'doc_3',
    name: 'Dr. Ananya Desai',
    email: 'dr.desai@medcareplus.com',
    specialisation: 'Pediatrics',
    available: false,
  },
  {
    _id: 'doc_4',
    name: 'Dr. Vikram Malhotra',
    email: 'dr.malhotra@medcareplus.com',
    specialisation: 'Orthopedics',
    available: true,
  },
  {
    _id: 'doc_5',
    name: 'Dr. Sneha Joshi',
    email: 'dr.joshi@medcareplus.com',
    specialisation: 'Dermatology',
    available: true,
  },
];

let inMemoryAppointments = [
  {
    _id: 'apt_1',
    patientName: 'Amit Verma',
    doctorName: 'Dr. Rajesh Sharma',
    date: '2026-08-22',
    timeSlot: '10:00 AM - 10:30 AM',
    status: 'confirmed',
    reason: 'Routine cardiology follow-up and blood pressure checkup.',
  },
  {
    _id: 'apt_2',
    patientName: 'Rohan Shah',
    doctorName: 'Dr. Priya Patel',
    date: '2026-08-23',
    timeSlot: '02:00 PM - 02:30 PM',
    status: 'pending',
    reason: 'Consultation for persistent migraines and dizziness.',
  },
  {
    _id: 'apt_3',
    patientName: 'Kavita Mehta',
    doctorName: 'Dr. Vikram Malhotra',
    date: '2026-08-21',
    timeSlot: '11:30 AM - 12:00 PM',
    status: 'cancelled',
    reason: 'Knee joint pain assessment (rescheduled).',
  },
];

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_db';

let isMongoConnected = false;

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(async () => {
    isMongoConnected = true;
    console.log(`Connected to MongoDB database at: ${MONGO_URI}`);

    // Check if initial doctor data is present, if not auto-seed doctors
    const docCount = await Doctor.countDocuments();
    if (docCount === 0) {
      console.log('No doctors found in DB. Auto-seeding default doctors...');
      await Doctor.insertMany(inMemoryDoctors.map(({ _id, ...doc }) => doc));
      console.log('Default doctors seeded successfully.');
    }
  })
  .catch((err) => {
    console.warn(`MongoDB Connection Warning: ${err.message}`);
    console.log('Running backend with fallback in-memory store for Task 3 demonstration.');
  });

// --- Middlewares ---
app.use(cors());
app.use(express.json());

// Global Request Logger Middleware (Task 3 requirement)
app.use(requestLogger);

// --- REST API Endpoints ---

/**
 * Root / Health Check
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MedCare Plus Hospital Appointment System API',
    databaseConnected: isMongoConnected,
    endpoints: {
      doctors: 'GET /api/v1/doctors',
      appointments: 'GET /api/v1/appointments, POST /api/v1/appointments',
      patients: 'GET /api/v1/patients, POST /api/v1/patients',
      validationDemo: 'POST /api/v1/demo/validation-test',
    },
  });
});

/**
 * Task 3 & 4: GET /api/v1/doctors
 * Returns all doctors (Status 200)
 */
app.get('/api/v1/doctors', async (req, res, next) => {
  try {
    if (isMongoConnected) {
      const doctors = await Doctor.find().sort({ name: 1 });
      return res.status(200).json({
        success: true,
        count: doctors.length,
        data: doctors,
      });
    }

    // Fallback in-memory
    res.status(200).json({
      success: true,
      count: inMemoryDoctors.length,
      data: inMemoryDoctors,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Task 3: GET /api/v1/appointments
 * Returns all appointments (Status 200)
 */
app.get('/api/v1/appointments', async (req, res, next) => {
  try {
    if (isMongoConnected) {
      const appointments = await Appointment.find()
        .populate('patientId', 'name email phone bloodGroup age')
        .populate('doctorId', 'name specialisation email available')
        .sort({ createdAt: -1 });

      // Format response to ensure patientName and doctorName are accessible
      const formatted = appointments.map((apt) => ({
        _id: apt._id,
        patientId: apt.patientId?._id || apt.patientId,
        patientName: apt.patientId?.name || 'Unknown Patient',
        doctorId: apt.doctorId?._id || apt.doctorId,
        doctorName: apt.doctorId?.name || 'Unknown Doctor',
        date: apt.date,
        timeSlot: apt.timeSlot,
        status: apt.status,
        reason: apt.reason || '',
        createdAt: apt.createdAt,
      }));

      return res.status(200).json({
        success: true,
        count: formatted.length,
        data: formatted,
      });
    }

    // Fallback in-memory
    res.status(200).json({
      success: true,
      count: inMemoryAppointments.length,
      data: inMemoryAppointments,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Task 3: POST /api/v1/appointments
 * Creates a new appointment (Status 201)
 */
app.post('/api/v1/appointments', async (req, res, next) => {
  try {
    const { patientName, doctorName, patientId, doctorId, date, timeSlot, status, reason } = req.body;

    // Validate required fields at API level
    if (!date || !timeSlot) {
      const error = new Error('Appointment date and timeSlot are required.');
      error.statusCode = 400;
      throw error;
    }

    if (isMongoConnected) {
      let resolvedPatientId = patientId;
      let resolvedDoctorId = doctorId;

      // If names passed instead of IDs, resolve or create patient/doctor
      if (!resolvedPatientId && patientName) {
        let patient = await Patient.findOne({ name: patientName });
        if (!patient) {
          patient = await Patient.create({
            name: patientName,
            email: `${patientName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
            bloodGroup: 'O+',
          });
        }
        resolvedPatientId = patient._id;
      }

      if (!resolvedDoctorId && doctorName) {
        const doctor = await Doctor.findOne({ name: doctorName });
        if (doctor) {
          resolvedDoctorId = doctor._id;
        } else {
          const firstDoc = await Doctor.findOne();
          resolvedDoctorId = firstDoc ? firstDoc._id : null;
        }
      }

      if (!resolvedPatientId || !resolvedDoctorId) {
        const error = new Error('Valid patientId (or patientName) and doctorId (or doctorName) are required.');
        error.statusCode = 400;
        throw error;
      }

      // Create appointment via Mongoose (triggers Mongoose schema validations)
      const newAppointment = await Appointment.create({
        patientId: resolvedPatientId,
        doctorId: resolvedDoctorId,
        date,
        timeSlot,
        status: status || 'pending',
        reason: reason || '',
      });

      const populated = await Appointment.findById(newAppointment._id)
        .populate('patientId', 'name email bloodGroup')
        .populate('doctorId', 'name specialisation');

      const responsePayload = {
        _id: populated._id,
        patientId: populated.patientId?._id,
        patientName: populated.patientId?.name || patientName,
        doctorId: populated.doctorId?._id,
        doctorName: populated.doctorId?.name || doctorName,
        date: populated.date,
        timeSlot: populated.timeSlot,
        status: populated.status,
        reason: populated.reason,
        createdAt: populated.createdAt,
      };

      return res.status(201).json({
        success: true,
        message: 'Appointment booked successfully.',
        data: responsePayload,
      });
    }

    // In-memory fallback
    const newInMemAppointment = {
      _id: `apt_${Date.now()}`,
      patientName: patientName || 'Walk-in Patient',
      doctorName: doctorName || 'Attending Physician',
      date,
      timeSlot,
      status: status || 'pending',
      reason: reason || '',
    };

    inMemoryAppointments.unshift(newInMemAppointment);

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      data: newInMemAppointment,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Task 5: Patient Endpoints
 */
app.get('/api/v1/patients', async (req, res, next) => {
  try {
    if (isMongoConnected) {
      const patients = await Patient.find().sort({ name: 1 });
      return res.status(200).json({ success: true, count: patients.length, data: patients });
    }
    res.status(200).json({ success: true, message: 'In-memory mode' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/v1/patients', async (req, res, next) => {
  try {
    const { name, email, phone, bloodGroup, age } = req.body;
    const patient = await Patient.create({ name, email, phone, bloodGroup, age });
    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: patient,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Task 5: Validation Demonstration Endpoint
 * Demonstrates schema validation failures as required by Task 5:
 * - missing required field
 * - invalid blood group
 * - invalid appointment status
 * - reason exceeding 300 characters
 */
app.post('/api/v1/demo/validation-test', async (req, res, next) => {
  try {
    const { type } = req.body;

    if (type === 'missing_patient_name') {
      // Missing required name
      const patient = new Patient({ email: 'noname@test.com' });
      await patient.validate();
    } else if (type === 'invalid_blood_group') {
      // Invalid enum
      const patient = new Patient({
        name: 'John Doe',
        email: `john.${Date.now()}@test.com`,
        bloodGroup: 'Z+', // Invalid blood group
      });
      await patient.validate();
    } else if (type === 'invalid_appointment_status') {
      // Invalid enum
      const appointment = new Appointment({
        patientId: new mongoose.Types.ObjectId(),
        doctorId: new mongoose.Types.ObjectId(),
        date: '2026-08-25',
        timeSlot: '10:00 AM',
        status: 'archived_invalid_status', // Invalid status
      });
      await appointment.validate();
    } else if (type === 'reason_exceeding_300') {
      // Exceeding 300 characters
      const longReason = 'A'.repeat(305);
      const appointment = new Appointment({
        patientId: new mongoose.Types.ObjectId(),
        doctorId: new mongoose.Types.ObjectId(),
        date: '2026-08-25',
        timeSlot: '10:00 AM',
        reason: longReason,
      });
      await appointment.validate();
    } else {
      return res.status(400).json({
        success: false,
        message:
          'Please specify a valid test type: missing_patient_name, invalid_blood_group, invalid_appointment_status, or reason_exceeding_300',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Validation passed unexpectedly without error.',
    });
  } catch (error) {
    next(error);
  }
});

// 404 Route Handler
app.use('*', (req, res, next) => {
  const err = new Error(`Route ${req.originalUrl} not found on this server.`);
  err.statusCode = 404;
  next(err);
});

// Global Error Handler Middleware (Must be the last middleware)
app.use(errorHandler);

// Start the server
const server = app.listen(PORT, () => {
  console.log(`MedCare Plus Backend Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, server };
