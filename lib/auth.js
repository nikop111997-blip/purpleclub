
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { getDB } from "@/lib/db";
import { getOtpCollections } from "@/lib/otp/database";
import { hashVerificationToken } from "@/lib/otp/helpers";

export const {
  handlers,
  signIn,
  signOut,
  auth,
} = NextAuth({
  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },

  providers: [
    // ==================================
    // ADMIN LOGIN - EMAIL + PASSWORD
    // ==================================
    Credentials({
      id: "admin-credentials",
      name: "Admin Login",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            return null;
          }

          const db = await getDB();

          const email = credentials.email
            .toString()
            .trim()
            .toLowerCase();

          const admin = await db.collection("users").findOne({
            email,
            role: "admin",
            isActive: true,
          });

          if (!admin || !admin.password) {
            return null;
          }

          const passwordValid = await bcrypt.compare(
            credentials.password.toString(),
            admin.password
          );

          if (!passwordValid) {
            return null;
          }

          return {
            id: admin._id.toString(),
            name: admin.name,
            email: admin.email,
            role: "ADMIN",
          };
        } catch (error) {
          console.error("ADMIN AUTH ERROR:", error.message);
          return null;
        }
      },
    }),

    // ==================================
    // MEMBER LOGIN - OTP ONLY
    // ==================================
    Credentials({
      id: "user-otp",
      name: "Member OTP Login",

      credentials: {
        mobile: {
          label: "Mobile Number",
          type: "tel",
        },
        verificationToken: {
          label: "OTP Verification Token",
          type: "text",
        },
      },

      async authorize(credentials) {
        try {
          const mobile = String(
            credentials?.mobile || ""
          ).replace(/\D/g, "");

          const verificationToken = String(
            credentials?.verificationToken || ""
          );

          // Validate input.
          if (!/^\d{10}$/.test(mobile)) {
            return null;
          }

          // 32 random bytes encoded as 64 hexadecimal characters.
          if (!/^[a-f0-9]{64}$/i.test(verificationToken)) {
            return null;
          }

          const db = await getDB();

          // Only active registered members can log in.
          const member = await db.collection("members").findOne({
            mobile,
            isActive: true,
          });

          if (!member) {
            return null;
          }

          // Hash the supplied verification token.
          const tokenHash = hashVerificationToken(
            verificationToken
          );

          const {
            verificationCollection,
          } = await getOtpCollections();

          const now = new Date();

          // Atomically consume the verification token.
          // Only one request can successfully consume it.
          const consumeResult =
            await verificationCollection.updateOne(
              {
                tokenHash,
                mobile,
                purpose: "login",
                usedAt: null,
                expiresAt: {
                  $gt: now,
                },
              },
              {
                $set: {
                  usedAt: now,
                },
              }
            );

          if (consumeResult.modifiedCount !== 1) {
            return null;
          }

          // Create the Auth.js session.
          return {
            id: member._id.toString(),
            name: member.name || "",
            mobile: member.mobile,
            role: member.role || "USER",
            memberId: member._id.toString(),
          };

        } catch (error) {
          console.error("MEMBER OTP AUTH ERROR:", error.message);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;

        if (user.memberId) {
          token.memberId = user.memberId;
        }

        if (user.mobile) {
          token.mobile = user.mobile;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;

        if (token.memberId) {
          session.user.memberId = token.memberId;
        }

        if (token.mobile) {
          session.user.mobile = token.mobile;
        }
      }

      return session;
    },

    async authorized({ auth, request }) {
      const pathname = request.nextUrl.pathname;

      // Admin routes.
      if (pathname.startsWith("/admin")) {
        return auth?.user?.role === "ADMIN";
      }

      // Member routes.
      if (pathname.startsWith("/dashboard")) {
        return auth?.user?.role === "USER";
      }

      return true;
    },
  },

  pages: {
    signIn: "/auth",
  },
});
