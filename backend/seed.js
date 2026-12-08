require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const Parcel = require('./models/Parcel');

const seedData = async () => {
  try {
    await connectDB();

    const hubs = [
      {
        name: 'Anand Central Hub',
        city: 'Anand',
        pincode: '388001',
        isOperational: true,
      },
      {
        name: 'Ahmedabad Express Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat South Hub',
        city: 'Surat',
        pincode: '395001',
        isOperational: false,
      },
      {
        name: 'Vadodara Junction Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
    ];

    const seededHubs = [];
    for (const hubData of hubs) {
      const hub = await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $setOnInsert: hubData },
        { upsert: true, new: true, runValidators: true }
      );
      seededHubs.push(hub);
    }

    const demoAccounts = [
      {
        name: 'Demo Customer',
        email: 'customer@swiftparcel.in',
        password: await bcrypt.hash('Customer@123', 10),
        phone: '9876543210',
        role: 'customer',
      },
      {
        name: 'Delivery Agent',
        email: 'agent@swiftparcel.in',
        password: await bcrypt.hash('Agent@123', 10),
        phone: '9876501234',
        role: 'agent',
      },
    ];

    let demoCustomer = null;
    for (const account of demoAccounts) {
      const doc = await Customer.findOneAndUpdate(
        { email: account.email },
        { $setOnInsert: account },
        { upsert: true, new: true }
      );
      if (doc.email === 'customer@swiftparcel.in') {
        demoCustomer = doc;
      }
    }

    if (demoCustomer && seededHubs.length > 0) {
      const operationalHub = seededHubs.find((h) => h.isOperational) || seededHubs[0];
      const existingCount = await Parcel.countDocuments({ customerId: demoCustomer._id });
      if (existingCount === 0) {
        const sampleParcels = [
          {
            trackingId: 'SP1796700001001',
            customerId: demoCustomer._id,
            originHubId: operationalHub._id,
            destinationCity: 'Mumbai',
            weightKg: 2,
            serviceType: 'express',
            charge: 135,
            status: 'booked',
          },
          {
            trackingId: 'SP1796700001002',
            customerId: demoCustomer._id,
            originHubId: operationalHub._id,
            destinationCity: 'Pune',
            weightKg: 4,
            serviceType: 'standard',
            charge: 130,
            status: 'in-transit',
          },
          {
            trackingId: 'SP1796700001003',
            customerId: demoCustomer._id,
            originHubId: operationalHub._id,
            destinationCity: 'Bengaluru',
            weightKg: 1.5,
            serviceType: 'express',
            charge: 120,
            status: 'out-for-delivery',
          },
          {
            trackingId: 'SP1796700001004',
            customerId: demoCustomer._id,
            originHubId: operationalHub._id,
            destinationCity: 'Delhi',
            weightKg: 3,
            serviceType: 'standard',
            charge: 110,
            status: 'delivered',
          },
        ];
        await Parcel.insertMany(sampleParcels);
      }
    }

    console.log('Seed completed: hubs, demo accounts, and sample parcels ready.');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedData();
