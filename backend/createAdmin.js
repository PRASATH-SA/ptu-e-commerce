import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const existing = await User.findOne({ email: 'admin@ptu.edu.in' });
    if(existing) {
        console.log("Admin already exists! (admin@ptu.edu.in / adminpassword)");
    } else {
        await User.create({
            name: "PTU Super Admin",
            email: "admin@ptu.edu.in",
            password: "adminpassword",
            role: "admin",
            phone: "0000000000",
            college: "PTU Administration",
            address: "Main Block, PTU"
        });
        console.log("Admin created successfully! Email: admin@ptu.edu.in | Password: adminpassword");
    }
  } catch(e) {
    console.log(e);
  } finally {
      process.exit();
  }
}

run();
