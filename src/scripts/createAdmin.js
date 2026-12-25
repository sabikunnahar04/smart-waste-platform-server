import "dotenv/config";

import { connectDB, getDB } from "../config/db.js";
import { createAuth } from "../config/auth.js";

const createAdmin = async () => {
  try {
    await connectDB();

    const auth = createAuth();
    const db = getDB();

   
    const result = await auth.api.signUpEmail({
      body: {
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      },
    });

    
    await db.collection("user").updateOne(
      { email: process.env.ADMIN_EMAIL },
      {
        $set: {
          role: "Admin",
        },
      }
    );

    console.log("Admin account created successfully!");
    console.log("Admin Email:", result.user.email);

    process.exit(0);
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exit(1);
  }
};

createAdmin();