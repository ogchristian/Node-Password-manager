import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { ensureClientId } from "@/lib/ensureClientId";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await connectDB();
        const email = credentials?.email?.trim().toLowerCase();
        if (!email || !credentials?.password) return null;
        const user = await User.findOne({ email }).select("+password_hash");
        if (!user) {
          console.log("DEBUG: Login failed - User not found");
          return null;
        }
        if (!user.isVerified) {
          console.log("DEBUG: Login failed - User is NOT verified in DB");
          return null;
        }
        const isValid = await bcrypt.compare(
          credentials.password,
          (user as { password_hash: string }).password_hash
        );
        if (!isValid) {
          console.log("DEBUG: Login failed - Password mismatch");
          return null;
        }
        // Allow login even when plan expired; dashboard will redirect to /plans
        const withClientId = await ensureClientId(user);
        const client_id = (withClientId as { client_id?: string }).client_id;
        const adminEmails = process.env.ADMIN_EMAILS
          ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
          : [];
        const isAdmin =
          (withClientId as { isAdmin?: boolean }).isAdmin === true ||
          (adminEmails.length > 0 && adminEmails.includes(email));
        console.log("DEBUG: Login successful for:", user.email);
        return {
          id: user._id.toString(),
          email: user.email,
          name: (user as { name?: string }).name,
          client_id: client_id ?? undefined,
          isAdmin,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        if ("client_id" in user) token.client_id = user.client_id;
        if ("isAdmin" in user) token.isAdmin = user.isAdmin;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        (session.user as { client_id?: string }).client_id = token.client_id as string;
        (session.user as { isAdmin?: boolean }).isAdmin = token.isAdmin === true;
      }
      return session;
    },
  },
  session: { strategy: "jwt", maxAge: 30 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login" },
};