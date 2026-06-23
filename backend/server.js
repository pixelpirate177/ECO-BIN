import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import binRoutes from './routes/binRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Model imports for seeding
import Reward from './models/Reward.js';
import Bin from './models/Bin.js';
import User from './models/User.js';

// Load env vars
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(helmet()); // Security headers
app.use(cors());
app.use(express.json());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use('/api/', limiter);

// Request logging (Simple console log)
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'development') {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  }
  next();
});

// API Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/bin', binRoutes);
app.use('/api/admin', adminRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({
    message: 'EcoBin Intelligent E-Waste Recovery & Reward Ecosystem API is active.',
    status: 'Healthy',
    version: '1.0.0'
  });
});

// Seed data helper
const seedDatabase = async () => {
  try {
    // 1. Seed Rewards
    const rewardCount = await Reward.countDocuments({});
    if (rewardCount === 0) {
      console.log('Seeding default campus rewards catalog...');
      const defaultRewards = [
        {
          rewardName: 'Canteen Coffee & Muffin Combo',
          description: 'Get a hot brewed premium coffee and a fresh blueberry muffin at the main campus cafeteria.',
          requiredCredits: 50,
          category: 'canteen',
          icon: 'Coffee',
          stock: 120,
        },
        {
          rewardName: 'Bookstore $10 Discount Coupon',
          description: 'Get $10 flat off on any textbook, notebook, or campus merchandise at the official University Bookstore.',
          requiredCredits: 150,
          category: 'bookstore',
          icon: 'BookOpen',
          stock: 50,
        },
        {
          rewardName: 'Library High-Speed Printer Pass (50 Pages)',
          description: 'Premium fast-lane printing authorization for up to 50 pages of black & white or color laser printing.',
          requiredCredits: 40,
          category: 'printing',
          icon: 'Printer',
          stock: 200,
        },
        {
          rewardName: 'Campus Gym & Swimming Pool Pass',
          description: 'A full single-day access pass to the university physical fitness center, gym weights, and outdoor pool.',
          requiredCredits: 100,
          category: 'gym',
          icon: 'Dumbbell',
          stock: 75,
        },
        {
          rewardName: 'EcoBin Campus Concert Premium Ticket',
          description: 'VIP standing zone entry to the upcoming Student Union Cultural Concert at the amphitheater.',
          requiredCredits: 300,
          category: 'events',
          icon: 'Music',
          stock: 25,
        },
      ];
      await Reward.insertMany(defaultRewards);
      console.log('Rewards seeded successfully.');
    }

    // 2. Seed Bins
    const binCount = await Bin.countDocuments({});
    if (binCount === 0) {
      console.log('Seeding default smart IoT dustbins...');
      const defaultBins = [
        {
          binId: 'BIN-MAIN-LOBBY',
          location: 'Main Academic Lobby - Tower A',
          status: 'online',
          fillLevel: 32,
          lastDisposal: new Date(Date.now() - 3600000 * 2), // 2 hours ago
          fillHistory: [
            { fillLevel: 10, timestamp: new Date(Date.now() - 3600000 * 12) },
            { fillLevel: 22, timestamp: new Date(Date.now() - 3600000 * 6) },
            { fillLevel: 32, timestamp: new Date(Date.now() - 3600000 * 2) },
          ],
        },
        {
          binId: 'BIN-CS-DEPT',
          location: 'Computer Science Department - Floor 2',
          status: 'online',
          fillLevel: 68,
          lastDisposal: new Date(Date.now() - 1800000), // 30 mins ago
          fillHistory: [
            { fillLevel: 20, timestamp: new Date(Date.now() - 3600000 * 15) },
            { fillLevel: 45, timestamp: new Date(Date.now() - 3600000 * 8) },
            { fillLevel: 68, timestamp: new Date(Date.now() - 1800000) },
          ],
        },
        {
          binId: 'BIN-LIBRARY-HALL',
          location: 'Central Library Entrance Hall',
          status: 'online',
          fillLevel: 12,
          lastDisposal: new Date(Date.now() - 3600000 * 5),
          fillHistory: [
            { fillLevel: 5, timestamp: new Date(Date.now() - 3600000 * 20) },
            { fillLevel: 12, timestamp: new Date(Date.now() - 3600000 * 5) },
          ],
        },
      ];
      await Bin.insertMany(defaultBins);
      console.log('Smart bins seeded successfully.');
    }

    // 3. Seed Mock Admin User (for immediate exploration)
    const adminExists = await User.findOne({ email: 'admin@ecobin.com' });
    if (!adminExists) {
      console.log('Seeding default administrator profile (admin@ecobin.com)...');
      await User.create({
        name: 'EcoBin Director',
        email: 'admin@ecobin.com',
        password: 'adminpassword123',
        role: 'admin',
        greenCredits: 0,
        totalWaste: 0,
        badges: ['Eco Founder']
      });
      console.log('Admin account created with password "adminpassword123".');
    }

    // 4. Seed Mock Student User (for immediate exploration)
    const studentExists = await User.findOne({ email: 'student@ecobin.com' });
    if (!studentExists) {
      console.log('Seeding default student profile (student@ecobin.com)...');
      await User.create({
        name: 'Aryan Ecostudent',
        email: 'student@ecobin.com',
        password: 'studentpassword123',
        role: 'student',
        greenCredits: 350,
        totalWaste: 4.8,
        badges: ['Eco Starter', 'Waste Warrior']
      });
      console.log('Student account created with password "studentpassword123".');
    }
  } catch (error) {
    console.error('Seeding Database Failed:', error.message);
  }
};

// Trigger database seed after connection
setTimeout(seedDatabase, 3000);

// Error Middlewares
app.use(notFound);
app.use(errorHandler);

// Listen on Port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server executing in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
