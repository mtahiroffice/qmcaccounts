import { components, internal } from "./_generated/api";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";

// Sessions end after 30 minutes with the app closed, and after 12 hours in any case.
const auth = setupConvexAuth({
  component: components.auth,
  refreshInactivityTimeoutSeconds: 30 * 60,
  sessionMaxLifetimeSeconds: 12 * 60 * 60,
});
export const { signOut, refreshSession, isAuthenticated } = auth;

export const {
  signUpWithUsernamePassword,
  signInWithUsernamePassword,
  changePassword,
} = setupUsernamePassword(auth, {
  component: components.authPassword,
  usernameComponent: components.authUsername,
}).attachUserCallbacks({ createUser: internal.users.createUser, onSignIn: internal.users.onSignIn });
