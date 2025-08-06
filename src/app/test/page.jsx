"use client"

import { useRef, useState } from 'react';
import { CertificateDisplay } from './CertificateDisplay';
import { CertificateDownload } from './downloadCertificate';
import { conferenceEmails } from '@/datas/conference';
import { registrationEmails } from '@/datas/registration';
import PaystackPayment from '@/components/PaymentModal';
import { Button } from '@/components/ui/button';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function CertificateDemo() {
  const [demoName, setDemoName] = useState('Adisa Abdulrazaq');
  const [email, setEmail] = useState('');
  const [isValidated, setIsValidated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const certificateRef = useRef(null);

  const verifyEmail = async () => {
    setLoading(true);
    setError('');
    try {
      // Check if email exists in either array (case insensitive)
      const emailLower = email.toLowerCase();
      const isConferenceAttendee = conferenceEmails.some(e => e.toLowerCase() === emailLower);
      const isRegistered = registrationEmails.some(e => e.toLowerCase() === emailLower);

      if (!isConferenceAttendee && !isRegistered) {
        throw new Error('Email not authorized for certificate');
      }

      setIsValidated(true);
    } catch (err) {
      setError(err.message);
      setIsValidated(false);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (response) => {
    try {
      // Create/update user document directly in Firestore
      await setDoc(doc(db, "test", email), {
        name: demoName,
        email: email,
        certificate: true,
        paymentDate: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      }, { merge: true });

      setPaymentSuccess(true);
    } catch (err) {
      console.error('Firestore error:', err);
      setError('Payment successful but failed to save record. Please contact support.');
    }
  };

  const handlePaymentError = (error) => {
    console.error('Payment error:', error);
    setError('Payment failed. Please try again.');
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4 gap-8">
      {/* Email verification section */}
      <div className="w-full max-w-md space-y-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full p-3 border rounded-lg text-center text-lg"
          required
        />
        <button
          onClick={verifyEmail}
          disabled={loading}
          className="w-full p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Verifying...' : 'Verify Email'}
        </button>
        {error && <p className="text-red-500 text-center">{error}</p>}
      </div>

      {/* Only show these if email is validated */}
      {isValidated && (
        <>
          {/* Name input */}
          <input
            type="text"
            value={demoName}
            onChange={(e) => setDemoName(e.target.value)}
            className="w-full max-w-md p-3 border rounded-lg text-center text-lg"
            required
          />

          {/* Certificate display */}
          <CertificateDisplay 
            name={demoName} 
            ref={certificateRef}
          />

          {/* Payment or Download section */}
          {paymentSuccess ? (
            <CertificateDownload 
              targetRef={certificateRef}
              fileName={`certificate_${demoName.replace(/\s+/g, '_')}`}
            />
          ) : (
            <PaystackPayment
              email={email}
              amount={1000}
              onSuccess={handlePaymentSuccess}
              onError={handlePaymentError}
              disabled={!isValidated}
            >
              <Button
                disabled={!isValidated}
                className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white"
              >
                Pay & Download Certificate
              </Button>
            </PaystackPayment>
          )}
        </>
      )}
    </main>
  );
}