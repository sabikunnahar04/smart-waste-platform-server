
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

import { getDB } from "./db.js";

const createAuth = () => {
  return betterAuth({
    database: mongodbAdapter(getDB()),

    secret: process.env.BETTER_AUTH_SECRET,

    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [process.env.CLIENT_URL],

    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
      },
    },

    emailAndPassword: {
      enabled: true,
    },

    user: {
      additionalFields: {
        phone: {
          type: "string",
          required: false,
        },

        role: {
          type: "string",
          defaultValue: "Customer",
          input: false,
        },
      },
    },

    plugins: [jwt()],
  });
};

export { createAuth };
