import { NextResponse } from "next/server";
import { createUserWithEmailAndPassword } from "firebase/auth";
import {
  doc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { SCHOOLS } from "@/lib/constant";
const generateUserCode = async () => {
  let userCode;
  let isUnique = false;

  while (!isUnique) {
    const randomDigits = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, "0");
    userCode = `MB${randomDigits}`;

    const usersRef = collection(db, "users");
    const q = query(usersRef, where("userCode", "==", userCode));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) isUnique = true;
  }

  return userCode;
};

const generateTempPassword = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 12 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
};

export async function POST(request) {
  try {
    const body = await request.json();

    // Extract all possible fields
    const {
      fullName,
      email,
      educationalStatus,
      school,
      schoolManual,
      faculty,
      department,
      level,
    } = body;

    // Validate required fields
    if (!fullName || !email || !educationalStatus) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate credentials
    const tempPassword = generateTempPassword();
    const userCode = await generateUserCode();

    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      tempPassword
    );
    const user = userCredential.user;

    // Prepare school name if applicable
    let schoolName = "";
    if (educationalStatus === "other-school") {
      schoolName =
        school === "others"
          ? schoolManual
          : SCHOOLS.find((s) => s.value === school)?.label || schoolManual;
    }

    // Prepare user data for Firestore
    // const userData = {
    //   uid: user.uid,
    //   userCode,
    //   fullName,
    //   email,
    //   educationalStatus,
    //   ...(educationalStatus === 'other-school' && { school: schoolName }),
    //   ...(educationalStatus === 'unilorin' && {
    //     faculty,
    //     department,
    //     level
    //   }),
    //   createdAt: new Date().toISOString(),
    //   updatedAt: new Date().toISOString(),
    //   isActive: true,
    //   emailVerified: false,
    //   profileComplete: true,
    //   tempPassword // Consider removing this or securing it properly
    // };

    // Prepare user data for Firestore
    // Prepare user data for Firestore
    const userData = {
      uid: user.uid,
      userCode,
      fullName,
      email,
      educationalStatus,
      ...(educationalStatus === "other-school" && {
        school:
          school === "others"
            ? schoolManual
            : SCHOOLS.find((s) => s.value === school)?.label || "",
      }),
      ...(educationalStatus === "unilorin" && {
        faculty,
        department,
        level,
      }),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
      emailVerified: false,
      profileComplete: true,
      tempPassword,
    };

    // Remove undefined fields before saving
    const cleanUserData = Object.fromEntries(
      Object.entries(userData).filter(([_, v]) => v !== undefined)
    );

    // Save to Firestore
    await setDoc(doc(db, "users", user.uid), cleanUserData);
    // Save to Firestore
    // await setDoc(doc(db, "users", user.uid), userData);

    // Return success response
    return NextResponse.json({
      success: true,
      message: "User registered successfully",
      data: {
        uid: user.uid,
        userCode,
        ...userData,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    // Handle Firebase errors
    const errorMap = {
      "auth/email-already-in-use": "Email already in use",
      "auth/weak-password": "Password is too weak",
      "auth/invalid-email": "Invalid email address",
      "auth/operation-not-allowed": "Registration is currently disabled",
    };

    return NextResponse.json(
      {
        success: false,
        error: errorMap[error.code] || "Registration failed. Please try again.",
      },
      { status: error.code ? 400 : 500 }
    );
  }
}
