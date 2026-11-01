import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import { User } from "@/models/User";
import { getStaffAccess, StaffRole } from "./staffRoles";
import { googleConfigured, signInWithGoogle, userIdForGoogleAccount } from "./googleAuth";

const STAFF_ROLE_REFRESH_MS = 60 * 1000;

export const authOptions: AuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    // Only offered once GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set
    ...(googleConfigured()
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            // Let people pick which Google account to use
            authorization: { params: { prompt: "select_account" } },
          }),
        ]
      : []),
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        await connectDB();
        // Emails are stored as typed, so match case-insensitively
        const user = await User.findOne({
          email: credentials.email.trim(),
          auth_provider: "credentials",
        }).collation({ locale: "en", strength: 2 });

        if (!user || !user.password_hash) return null;

        const valid = await bcrypt.compare(
          credentials.password,
          user.password_hash
        );
        if (!valid) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      // Find, link, or create the matching account; refuse unverified emails
      try {
        return !!(await signInWithGoogle({
          ...(profile as { email_verified?: boolean; name?: string | null; email?: string | null }),
          sub: account.providerAccountId,
        }));
      } catch (err) {
        console.error("[Auth] Google sign-in failed:", err);
        return false;
      }
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google") {
        // Use the app's own user ID (not Google's) so stories, reactions
        // and staff roles work the same for every sign-in method
        const userId = await userIdForGoogleAccount(account.providerAccountId);
        if (userId) token.sub = userId;
      } else if (user) {
        token.sub = user.id;
      }
      // Staff role, used only to decide which links to show. It is refreshed
      // every minute; every staff action re-checks the database (lib/staff.ts).
      const checkedAt = (token.staffCheckedAt as number | undefined) ?? 0;
      if (user || Date.now() - checkedAt > STAFF_ROLE_REFRESH_MS) {
        try {
          const access = await getStaffAccess(token.email);
          token.staffRole = access?.role ?? null;
          token.staffCheckedAt = Date.now();
        } catch {
          // Keep the previous value if the database is briefly unavailable
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.sub && session.user) {
        (session.user as { id?: string }).id = token.sub;
      }
      if (session.user) {
        (session.user as { staffRole?: StaffRole | null }).staffRole =
          (token.staffRole as StaffRole | null | undefined) ?? null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
