import { findChatIdByPhone } from "@rokpet/core/accounts/telegramLink.repo";
import { isPhone } from "@rokpet/core/accounts/phone";
import { sendTelegramMessage } from "@rokpet/clients/telegram";
import { saveDevMessage } from "@rokpet/clients/devOutbox";
import { db, schema } from "@rokpet/db";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin, phoneNumber } from "better-auth/plugins";

// =========================
// AUTH SERVER
// =========================
// Google sign-in only, sessions kept in the database (a ban signs the person out at once).
// Phone check: the code goes to the person's own Telegram chat, never by SMS.
//
// DEV_LOGIN=on (local only, refused in production) adds an email sign-in for test accounts,
// and without TELEGRAM_BOT_TOKEN the phone code is written to .data/outbox instead.
const isProduction = process.env.NODE_ENV === "production";
const devLogin = process.env.DEV_LOGIN === "on" && !isProduction;
const devTelegram = !process.env.TELEGRAM_BOT_TOKEN && !isProduction;

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),

  // language for emails: "en" or "km", picked on the site
  user: {
    additionalFields: {
      locale: { type: "string", defaultValue: "en", input: true },
    },
  },

  emailAndPassword: { enabled: devLogin },

  // Google only once its keys are set; until then the button shows "could not sign in"
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
      : {},

  plugins: [
    // roles: user (default), staff, admin. Only admin may use the admin API.
    admin({ defaultRole: "user", adminRoles: ["admin"] }),

    phoneNumber({
      otpLength: 6,
      expiresIn: 5 * 60, // codes work for 5 minutes
      allowedAttempts: 5, // 5 wrong tries, then a new code is needed
      phoneNumberValidator: (phone) => isPhone(phone), // any country, stored as +<code><number>
      sendOTP: async ({ phoneNumber: phone, code }) => {
        // 0. development without a bot: the code goes to the outbox folder
        if (devTelegram) {
          await saveDevMessage(`telegram-${phone}`, `Your Rok Pet code: ${code}`);
          return;
        }

        // 1. find the chat that shared this number
        const chatId = await findChatIdByPhone(phone);
        if (!chatId) {
          throw new APIError("BAD_REQUEST", {
            message: "Open the Rok Pet bot on Telegram and share your number first.",
          });
        }

        // 2. send the code there
        await sendTelegramMessage(chatId, `Your Rok Pet code: ${code}\nIt works for 5 minutes.`);
      },
    }),

    // must stay last: lets server actions set the session cookie
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
export const DEV_LOGIN = devLogin;
