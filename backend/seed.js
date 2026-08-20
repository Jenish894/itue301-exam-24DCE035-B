const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

dotenv.config();

const initialDoctors = [
  {
    name: 'Dr. Rajesh Sharma',
    email: 'dr.sharma@medcareplus.com',
    specialisation: 'Cardiology',
    available: true,
  },
  {
    name: 'Dr. Priya Patel',
    email: 'dr.patel@medcareplus.com',
    specialisation: 'Neurology',
    available: true,
  },
  {
    name: 'Dr. Ananya Desai',
    email: 'dr.desai@medcareplus.com',
    specialisation: 'Pediatrics',
    available: false,
  },
  {
    name: 'Dr. Vikram Malhotra',
    email: 'dr.malhotra@medcareplus.com',
    specialisation: 'Orthopedics',
    available: true,
  },
  {
    name: 'Dr. Sneha Joshi',
    email: 'dr.joshi@medcareplus.com',
    specialisation: 'Dermatology',
    available: true,
  },
];

const initialPatients = [
  {
    name: 'Amit Verma',
    email: 'amit.verma@example.com',
    phone: '+91 98765 43210',
    bloodGroup: 'O+',
    age: 34,
  },
  {
    name: 'Rohan Shah',
    email: 'rohan.shah@example.com',
    phone: '+91 98123 45678',
    bloodGroup: 'B+',
    age: 28,
  },
  {
    name: 'Kavita Mehta',
    email: 'kavita.mehta@example.com',
    phone: '+91 91234 56789',
    bloodGroup: 'A+',
    age: 45,
  },
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_db';
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully.');

    // Clear existing
    await Patient.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});
    console.log('Cleared existing collections.');

    // Insert doctors
    const doctors = await Doctor.insertMany(initialDoctors);
    console.log(`Inserted ${doctors.length} doctors.`);

    // Insert patients
    const patients = await Patient.insertMany(initialPatients);
    console.log(`Inserted ${patients.length} patients.`);

    // Insert sample appointments
    const initialAppointments = [
      {
        patientId: patients[0]._id,
        doctorId: doctors[0]._id,
        date: '2026-08-22',
        timeSlot: '10:00 AM - 10:30 AM',
        status: 'confirmed',
        reason: 'Routine cardiology follow-up and blood pressure checkup.',
      },
      {
        patientId: patients[1]._id,
        doctorId: doctors[1]._id,
        date: '2026-08-23',
        timeSlot: '02:00 PM - 02:30 PM',
        status: 'pending',
        reason: 'Consultation for persistent migraines and dizziness.',
      },
      {
        patientId: patients[2]._id,
        doctorId: doctors[3]._id,
        date: '2026-08-21',
        timeSlot: '11:30 AM - 12:00 PM',
        status: 'cancelled',
        reason: 'Knee joint pain assessment (Patient rescheduled due to travel).',
      },
    ];

    const appointments = await Appointment.insertMany(initialAppointments);
    console.log(`Inserted ${appointments.length} appointments.`);

    console.log('Database seeded successfully!');
  } catch (err) {
    console.error('Error seeding database:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { initialDoctors, initialPatients, seedDatabase };
