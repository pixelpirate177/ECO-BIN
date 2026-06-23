import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer = null;

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecobin';
    mongoose.set('strictQuery', true);
    
    console.log(`Attempting standard MongoDB connection...`);
    
    // Attempt standard connection with a short 3-second timeout
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Standard MongoDB Connection Failed: ${error.message}`);
    console.log('EcoBin: Automatically spinning up an In-Memory MongoDB Server for 100% out-of-the-box operation...');
    
    try {
      // Initialize MongoDB In-Memory Server
      mongoMemoryServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoMemoryServer.getUri();
      
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`\n======================================================`);
      console.log(`🟢 [ECOBIN IN-MEMORY DATABASE ACTIVE]`);
      console.log(`MongoDB In-Memory Server Connected successfully!`);
      console.log(`URI: ${inMemoryUri}`);
      console.log(`======================================================\n`);
    } catch (memError) {
      console.error(`Failed to start In-Memory MongoDB Server: ${memError.message}`);
      process.exit(1);
    }
  }
};

// Handle cleanup on shutdown
process.on('SIGTERM', async () => {
  if (mongoMemoryServer) {
    await mongoose.disconnect();
    await mongoMemoryServer.stop();
  }
  process.exit(0);
});

export default connectDB;
