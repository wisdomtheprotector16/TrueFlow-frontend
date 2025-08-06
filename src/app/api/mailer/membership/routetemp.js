// app/api/send-welcome-email/route.js
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Create transporter outside the handler for reusability
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(request) {
  try {
    const { email, name, code } = await request.json();

    if (!email || !name || !code) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const mailOptions = {
      from: `"Mission:BRAIN" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Your Mission:BRAIN Membership Code 🧠",
      html: `
          <div
      style="
        font-family: 'Segoe UI', Arial, sans-serif;
        background-color: #f5f7fa;
        max-width: 600px;
        margin: auto;
      "
    >
      <div
        style="
          background-color: #ffffff;
          padding: 30px;
          border-radius: 12px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
          border: 1px solid #e5e7eb;
        "
      >
        <div style="text-align: center; margin-bottom: 25px">
          <h1
            style="
              color: #111827;
              font-size: 24px;
              margin: 0 0 10px 0;
              font-weight: 600;
            "
          >
            Welcome to Mission:BRAIN, ${name}!
          </h1>
          <p style="color: #4b5563; font-size: 16px; margin: 0">
            Your Brain Health Revolution Starts Now
          </p>
        </div>

        <div
          style="
            background-color: #f3f4f6;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 25px;
            text-align: center;
          "
        >
          <p style="color: #374151; font-size: 14px; margin: 0 0 10px 0">
            Your Membership Code:
          </p>
          <div
            style="
              background-color: #111827;
              color: #ffffff;
              padding: 12px;
              border-radius: 6px;
              font-size: 20px;
              font-weight: 600;
              letter-spacing: 1px;
              display: inline-block;
            "
          >
            ${code}
          </div>
        </div>

        <div style="color: #374151; font-size: 15px; line-height: 1.6">
          <p>
            Thank you for joining Mission:BRAIN! and apologies for the delay in
            receiving your membership code.
          </p>
          <ul style="padding-left: 20px; margin: 15px 0">
            <li style="margin-bottom: 8px">
              Attend our upcoming brain health workshops
            </li>
            <li style="margin-bottom: 8px">
              Connect with our community of neuroscience enthusiasts
            </li>
          </ul>

          <p style="margin-bottom: 20px">
            You can always recover your membership code at any time by visiting:
            <a
              href="https://www.missionbrain.site/membership-code"
              style="color: #2563eb; text-decoration: none; font-weight: 500"
            >
              https://www.missionbrain.site/membership-code
            </a>
          </p>

          <div
            style="
              background-color: #f9fafb;
              padding: 15px;
              border-radius: 8px;
              border-left: 4px solid #1d4ed8;
              border-top: 1px solid #e5e7eb;
              margin: 20px 0;
            "
          >
            <p style="margin: 0; font-weight: 500; color: #1d4ed8">
              Need assistance?
            </p>
            <p style="margin: 8px 0 0 0">
              <a
                href="mailto:uin@missionbrain.org"
                style="color: #2563eb; text-decoration: none; font-weight: 500"
                >Contact our support team</a
              >
            </p>
          </div>
        </div>
      </div>
    </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({
      success: true,
      message: "Welcome email sent successfully",
    });
  } catch (error) {
    console.error("Email sending error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send welcome email",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
