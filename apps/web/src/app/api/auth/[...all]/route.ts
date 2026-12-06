import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Every /api/auth/* request (sign-in, callback, session, phone check) goes to Better Auth
export const { GET, POST } = toNextJsHandler(auth);
