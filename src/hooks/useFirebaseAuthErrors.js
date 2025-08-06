// /src/hooks/useFirebaseAuthErrors.js

const useFirebaseAuthErrors = () => {
  const getAuthError = (errorCode) => {
    let errorMessage = "An error occurred during authentication";
    let statusCode = 500;

    switch (errorCode) {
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
      case "auth/operation-not-allowed":
        errorMessage = "This operation is not allowed";
        statusCode = 403;
        break;
      case "auth/requires-recent-login":
        errorMessage = "This operation requires recent authentication. Please log in again";
        statusCode = 401;
        break;
      // Add more cases as needed
    }

    return { errorMessage, statusCode };
  };

  return { getAuthError };
};

export default useFirebaseAuthErrors;