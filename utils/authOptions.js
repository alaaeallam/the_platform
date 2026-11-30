// Import authentication providers
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";



import User from "@/models/User";

import bcrypt from "bcrypt";
import dbConnect from "@/utils/dbConnect";

export const authOptions = {
  session: {
    strategy: "jwt",
  },

  providers: [
    // Google sign-in is enabled whenever its OAuth keys are configured.
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    CredentialsProvider({
      async authorize(credentials) {
        await dbConnect();

        const email = String(credentials?.email || "").trim().toLowerCase();
        const password = credentials?.password || "";

        const user = await User.findOne({ email });

        if (!user?.password) {
          throw new Error("Please login via the method used to sign up");
        }

        const isPasswordValid = await bcrypt.compare(
          password,
          user.password
        );

        if (!isPasswordValid) {
          throw new Error("Invalid email or password");
        }

        return user;
      },
    }),

   
  ],

  callbacks: {
    async signIn({ user, account }) {
      await dbConnect();
      const email = String(user?.email || "").toLowerCase();
      if (!email) return false;

      // Google sign-in: create the customer on first visit. Existing users
      // (including admins migrated from the old site) are matched by email.
      if (account?.provider === "google") {
        const dbUser = await User.findOne({ email });
        if (!dbUser) {
          await User.create({
            email,
            name: user?.name || "",
            profile_image: user?.image || undefined,
            user_type: "customer",
          });
        }
      }
      return true;
    },

  
    async jwt({ token }) {
      await dbConnect();

      const userByEmail = await User.findOne({ email: String(token.email || "").toLowerCase() });

      if (userByEmail) {
        userByEmail.password = undefined;

        token.user = {
          ...userByEmail.toObject(),
        };
      }

      return token;
    },

    async session({ session, token }) {
      session.user = {
        ...token.user,
      };

      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,

  pages: {
    signIn: "/login",
  },
};