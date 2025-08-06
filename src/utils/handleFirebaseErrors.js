// /src/utils/handleFirebaseErrors.js

export const handleFirebaseErrors = (error) => {
  const errorCode = error.code;
  let errorMessage = "An error occurred during authentication";
  let statusCode = 500;

  switch (errorCode) {
    // Authentication errors
    case "auth/invalid-email":
      errorMessage = "Invalid email address format";
      statusCode = 400;
      break;
    case "auth/user-disabled":
      errorMessage = "This account has been disabled";
      statusCode = 403;
      break;
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      errorMessage = "Invalid email or password";
      statusCode = 401;
      break;
    case "auth/too-many-requests":
      errorMessage = "Too many failed attempts. Please try again later";
      statusCode = 429;
      break;
    case "auth/email-already-in-use":
      errorMessage = "Email already in use";
      statusCode = 400;
      break;
    case "auth/weak-password":
      errorMessage = "Password should be at least 6 characters";
      statusCode = 400;
      break;
    case "auth/invalid-password":
      errorMessage = "Invalid password provided";
      statusCode = 400;
      break;
    case "auth/missing-email":
      errorMessage = "Email address is required";
      statusCode = 400;
      break;
    case "auth/missing-password":
      errorMessage = "Password is required";
      statusCode = 400;
      break;
    case "auth/user-token-expired":
      errorMessage = "Session expired. Please login again";
      statusCode = 401;
      break;
    case "auth/invalid-user-token":
      errorMessage = "Invalid authentication token";
      statusCode = 401;
      break;
    case "auth/requires-recent-login":
      errorMessage = "Please re-authenticate to perform this action";
      statusCode = 401;
      break;
    case "auth/account-exists-with-different-credential":
      errorMessage = "Account exists with different sign-in method";
      statusCode = 400;
      break;
    case "auth/credential-already-in-use":
      errorMessage = "Credential is already associated with another account";
      statusCode = 400;
      break;
    case "auth/operation-not-allowed":
      errorMessage = "This sign-in method is not enabled";
      statusCode = 403;
      break;
    case "auth/invalid-verification-code":
      errorMessage = "Invalid verification code";
      statusCode = 400;
      break;
    case "auth/invalid-verification-id":
      errorMessage = "Invalid verification ID";
      statusCode = 400;
      break;
    case "auth/code-expired":
      errorMessage = "Verification code has expired";
      statusCode = 400;
      break;
    case "auth/missing-verification-code":
      errorMessage = "Verification code is required";
      statusCode = 400;
      break;
    case "auth/missing-verification-id":
      errorMessage = "Verification ID is required";
      statusCode = 400;
      break;
    case "auth/invalid-phone-number":
      errorMessage = "Invalid phone number format";
      statusCode = 400;
      break;
    case "auth/quota-exceeded":
      errorMessage = "SMS quota exceeded. Please try again later";
      statusCode = 429;
      break;
    case "auth/session-cookie-expired":
      errorMessage = "Session has expired. Please login again";
      statusCode = 401;
      break;
    case "auth/session-cookie-revoked":
      errorMessage = "Session has been revoked. Please login again";
      statusCode = 401;
      break;
    case "auth/invalid-argument":
      errorMessage = "Invalid argument provided";
      statusCode = 400;
      break;
    case "auth/argument-error":
      errorMessage = "Invalid argument provided";
      statusCode = 400;
      break;
    case "auth/invalid-api-key":
      errorMessage = "Invalid API key";
      statusCode = 401;
      break;
    case "auth/app-deleted":
      errorMessage = "Firebase app has been deleted";
      statusCode = 500;
      break;
    case "auth/app-not-authorized":
      errorMessage = "App not authorized to use Firebase Authentication";
      statusCode = 403;
      break;
    case "auth/unauthorized-domain":
      errorMessage = "Domain not authorized";
      statusCode = 403;
      break;
    case "auth/invalid-action-code":
      errorMessage = "Invalid action code";
      statusCode = 400;
      break;
    case "auth/expired-action-code":
      errorMessage = "Action code has expired";
      statusCode = 400;
      break;
    case "auth/invalid-continue-uri":
      errorMessage = "Invalid continue URL";
      statusCode = 400;
      break;
    case "auth/unauthorized-continue-uri":
      errorMessage = "Unauthorized continue URL";
      statusCode = 403;
      break;
    case "auth/missing-continue-uri":
      errorMessage = "Continue URL is required";
      statusCode = 400;
      break;
    case "auth/invalid-dynamic-link-domain":
      errorMessage = "Invalid dynamic link domain";
      statusCode = 400;
      break;
    case "auth/admin-restricted-operation":
      errorMessage = "This operation is restricted to administrators";
      statusCode = 403;
      break;
    case "auth/claims-too-large":
      errorMessage = "Custom claims payload is too large";
      statusCode = 400;
      break;
    case "auth/id-token-expired":
      errorMessage = "ID token has expired";
      statusCode = 401;
      break;
    case "auth/id-token-revoked":
      errorMessage = "ID token has been revoked";
      statusCode = 401;
      break;
    case "auth/invalid-id-token":
      errorMessage = "Invalid ID token";
      statusCode = 401;
      break;
    case "auth/email-not-verified":
      errorMessage = "Email address is not verified";
      statusCode = 400;
      break;
    case "auth/multi-factor-auth-required":
      errorMessage = "Multi-factor authentication is required";
      statusCode = 401;
      break;
    case "auth/multi-factor-info-not-found":
      errorMessage = "Multi-factor info not found";
      statusCode = 404;
      break;
    case "auth/multi-factor-session-expired":
      errorMessage = "Multi-factor session has expired";
      statusCode = 401;
      break;
    case "auth/second-factor-already-in-use":
      errorMessage = "Second factor is already enrolled";
      statusCode = 400;
      break;
    case "auth/maximum-second-factor-count-exceeded":
      errorMessage = "Maximum number of second factors exceeded";
      statusCode = 400;
      break;
    case "auth/unsupported-first-factor":
      errorMessage = "Unsupported first factor";
      statusCode = 400;
      break;
    case "auth/unverified-email":
      errorMessage = "Email address is not verified";
      statusCode = 400;
      break;
    case "auth/provider-already-linked":
      errorMessage = "Provider is already linked to this account";
      statusCode = 400;
      break;
    case "auth/no-auth-event":
      errorMessage = "No authentication event found";
      statusCode = 400;
      break;
    case "auth/invalid-oauth-provider":
      errorMessage = "Invalid OAuth provider";
      statusCode = 400;
      break;
    case "auth/invalid-oauth-client-id":
      errorMessage = "Invalid OAuth client ID";
      statusCode = 400;
      break;
    case "auth/popup-blocked":
      errorMessage = "Popup was blocked by the browser";
      statusCode = 400;
      break;
    case "auth/popup-closed-by-user":
      errorMessage = "Popup was closed by user";
      statusCode = 400;
      break;
    case "auth/redirect-cancelled-by-user":
      errorMessage = "Redirect was cancelled by user";
      statusCode = 400;
      break;
    case "auth/redirect-operation-pending":
      errorMessage = "Redirect operation is pending";
      statusCode = 400;
      break;
    case "auth/timeout":
      errorMessage = "Operation timed out";
      statusCode = 408;
      break;
    case "auth/cancelled-popup-request":
      errorMessage = "Popup request was cancelled";
      statusCode = 400;
      break;
    case "auth/web-storage-unsupported":
      errorMessage = "Web storage is not supported";
      statusCode = 400;
      break;
    case "auth/already-initialized":
      errorMessage = "Firebase already initialized";
      statusCode = 400;
      break;
    case "auth/recaptcha-not-enabled":
      errorMessage = "reCAPTCHA is not enabled";
      statusCode = 400;
      break;
    case "auth/missing-recaptcha-token":
      errorMessage = "reCAPTCHA token is missing";
      statusCode = 400;
      break;
    case "auth/invalid-recaptcha-token":
      errorMessage = "Invalid reCAPTCHA token";
      statusCode = 400;
      break;
    case "auth/invalid-recaptcha-action":
      errorMessage = "Invalid reCAPTCHA action";
      statusCode = 400;
      break;
    case "auth/missing-client-type":
      errorMessage = "Missing client type";
      statusCode = 400;
      break;
    case "auth/missing-recaptcha-version":
      errorMessage = "Missing reCAPTCHA version";
      statusCode = 400;
      break;
    case "auth/invalid-recaptcha-version":
      errorMessage = "Invalid reCAPTCHA version";
      statusCode = 400;
      break;
    case "auth/invalid-req-type":
      errorMessage = "Invalid request type";
      statusCode = 400;
      break;
    
    // Network and system errors
    case "auth/network-request-failed":
      errorMessage = "Network error. Please check your connection";
      statusCode = 503;
      break;
    case "auth/internal-error":
      errorMessage = "Internal server error. Please try again";
      statusCode = 500;
      break;
    case "auth/service-unavailable":
      errorMessage = "Service is temporarily unavailable";
      statusCode = 503;
      break;
    case "auth/configuration-not-found":
      errorMessage = "Configuration not found";
      statusCode = 404;
      break;
    case "auth/keychain-error":
      errorMessage = "Keychain error occurred";
      statusCode = 500;
      break;
    case "auth/missing-app-credential":
      errorMessage = "Missing app credential";
      statusCode = 500;
      break;
    case "auth/app-not-installed":
      errorMessage = "App is not installed";
      statusCode = 400;
      break;
    case "auth/captcha-check-failed":
      errorMessage = "Captcha check failed";
      statusCode = 400;
      break;
    case "auth/invalid-app-credential":
      errorMessage = "Invalid app credential";
      statusCode = 401;
      break;
    case "auth/missing-or-invalid-nonce":
      errorMessage = "Missing or invalid nonce";
      statusCode = 400;
      break;
    case "auth/user-cancelled":
      errorMessage = "Operation was cancelled by user";
      statusCode = 400;
      break;
    case "auth/invalid-tenant-id":
      errorMessage = "Invalid tenant ID";
      statusCode = 400;
      break;
    case "auth/tenant-id-mismatch":
      errorMessage = "Tenant ID mismatch";
      statusCode = 400;
      break;
    case "auth/unsupported-tenant-operation":
      errorMessage = "Operation not supported for tenant";
      statusCode = 400;
      break;
    case "auth/cross-origin-redirect":
      errorMessage = "Cross-origin redirect not allowed";
      statusCode = 403;
      break;
    case "auth/cors-unsupported":
      errorMessage = "CORS is not supported";
      statusCode = 400;
      break;
    case "auth/dynamic-link-not-activated":
      errorMessage = "Dynamic link is not activated";
      statusCode = 400;
      break;
    case "auth/email-change-needs-verification":
      errorMessage = "Email change requires verification";
      statusCode = 400;
      break;
    case "auth/firebase-database-url-empty":
      errorMessage = "Firebase database URL is empty";
      statusCode = 400;
      break;
    case "auth/invalid-cert-hash":
      errorMessage = "Invalid certificate hash";
      statusCode = 400;
      break;
    case "auth/invalid-hash-algorithm":
      errorMessage = "Invalid hash algorithm";
      statusCode = 400;
      break;
    case "auth/invalid-hash-block-size":
      errorMessage = "Invalid hash block size";
      statusCode = 400;
      break;
    case "auth/invalid-hash-derived-key-length":
      errorMessage = "Invalid hash derived key length";
      statusCode = 400;
      break;
    case "auth/invalid-hash-key":
      errorMessage = "Invalid hash key";
      statusCode = 400;
      break;
    case "auth/invalid-hash-memory-cost":
      errorMessage = "Invalid hash memory cost";
      statusCode = 400;
      break;
    case "auth/invalid-hash-parallelization":
      errorMessage = "Invalid hash parallelization";
      statusCode = 400;
      break;
    case "auth/invalid-hash-rounds":
      errorMessage = "Invalid hash rounds";
      statusCode = 400;
      break;
    case "auth/invalid-hash-salt-separator":
      errorMessage = "Invalid hash salt separator";
      statusCode = 400;
      break;
    case "auth/invalid-import-users-request":
      errorMessage = "Invalid import users request";
      statusCode = 400;
      break;
    case "auth/invalid-last-sign-in-time":
      errorMessage = "Invalid last sign-in time";
      statusCode = 400;
      break;
    case "auth/invalid-page-token":
      errorMessage = "Invalid page token";
      statusCode = 400;
      break;
    case "auth/invalid-provider-data":
      errorMessage = "Invalid provider data";
      statusCode = 400;
      break;
    case "auth/invalid-provider-id":
      errorMessage = "Invalid provider ID";
      statusCode = 400;
      break;
    case "auth/invalid-provider-uid":
      errorMessage = "Invalid provider UID";
      statusCode = 400;
      break;
    case "auth/invalid-session-cookie-duration":
      errorMessage = "Invalid session cookie duration";
      statusCode = 400;
      break;
    case "auth/invalid-uid":
      errorMessage = "Invalid user ID";
      statusCode = 400;
      break;
    case "auth/invalid-user-import":
      errorMessage = "Invalid user import";
      statusCode = 400;
      break;
    case "auth/invalid-tokens-valid-after-time":
      errorMessage = "Invalid tokens valid after time";
      statusCode = 400;
      break;
    case "auth/mismatched-credential":
      errorMessage = "Credential does not match";
      statusCode = 400;
      break;
    case "auth/missing-android-pkg-name":
      errorMessage = "Missing Android package name";
      statusCode = 400;
      break;
    case "auth/missing-app-credential":
      errorMessage = "Missing app credential";
      statusCode = 400;
      break;
    case "auth/missing-code":
      errorMessage = "Missing verification code";
      statusCode = 400;
      break;
    case "auth/missing-hash-algorithm":
      errorMessage = "Missing hash algorithm";
      statusCode = 400;
      break;
    case "auth/missing-hash-key":
      errorMessage = "Missing hash key";
      statusCode = 400;
      break;
    case "auth/missing-hash-salt-separator":
      errorMessage = "Missing hash salt separator";
      statusCode = 400;
      break;
    case "auth/missing-ios-bundle-id":
      errorMessage = "Missing iOS bundle ID";
      statusCode = 400;
      break;
    case "auth/missing-uid":
      errorMessage = "Missing user ID";
      statusCode = 400;
      break;
    case "auth/missing-oauth-client-secret":
      errorMessage = "Missing OAuth client secret";
      statusCode = 400;
      break;
    case "auth/operation-not-supported-in-this-environment":
      errorMessage = "Operation not supported in this environment";
      statusCode = 400;
      break;
    case "auth/phone-number-already-exists":
      errorMessage = "Phone number already exists";
      statusCode = 400;
      break;
    case "auth/project-not-found":
      errorMessage = "Project not found";
      statusCode = 404;
      break;
    case "auth/reserved-claims":
      errorMessage = "Reserved claims used";
      statusCode = 400;
      break;
    case "auth/insufficient-permission":
      errorMessage = "Insufficient permission";
      statusCode = 403;
      break;
    case "auth/uid-already-exists":
      errorMessage = "User ID already exists";
      statusCode = 400;
      break;
    case "auth/unauthorized-domain":
      errorMessage = "Domain not authorized";
      statusCode = 403;
      break;
    case "auth/user-not-disabled":
      errorMessage = "User is not disabled";
      statusCode = 400;
      break;
    case "auth/user-not-found":
      errorMessage = "User not found";
      statusCode = 404;
      break;
    case "auth/weak-password":
      errorMessage = "Password is too weak";
      statusCode = 400;
      break;
    case "auth/invalid-login-credentials":
      errorMessage = "Invalid login credentials";
      statusCode = 401;
      break;
    case "auth/custom-token-mismatch":
      errorMessage = "Custom token mismatch";
      statusCode = 401;
      break;
    case "auth/invalid-custom-token":
      errorMessage = "Invalid custom token";
      statusCode = 401;
      break;
    case "auth/token-expired":
      errorMessage = "Token has expired";
      statusCode = 401;
      break;
    
    // Add more cases as needed
    default:
      console.error("Unhandled Firebase error:", error);
      errorMessage = error.message || "An unknown error occurred";
  }

  return { error: errorMessage, statusCode };
};