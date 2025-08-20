/* global PublicKeyCredential */
import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { JSX } from 'react/jsx-runtime';

interface WebAuthnTests {
  webauthnSupported: boolean;
  platformAuthenticator: boolean;
  userVerification: boolean;
  secureContext: boolean;
  httpsOrLocalhost: boolean;
}

const WebAuthnTest: React.FC = () => {
  const [tests, setTests] = useState<WebAuthnTests>({
    webauthnSupported: false,
    platformAuthenticator: false,
    userVerification: false,
    secureContext: false,
    httpsOrLocalhost: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    runTests();
  }, []);

  const runTests = async () => {
    const results: WebAuthnTests = {
      webauthnSupported: false,
      platformAuthenticator: false,
      userVerification: false,
      secureContext: false,
      httpsOrLocalhost: false,
    };

    try {
      results.webauthnSupported = !!window.PublicKeyCredential;

      if (
        results.webauthnSupported &&
        typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function'
      ) {
        results.platformAuthenticator =
          await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }

      results.userVerification = results.platformAuthenticator;
      results.secureContext = window.isSecureContext;

      const isLocalhost =
        ['localhost', '127.0.0.1'].includes(window.location.hostname) ||
        window.location.hostname.includes('localhost');

      results.httpsOrLocalhost =
        window.location.protocol === 'https:' || isLocalhost;
    } catch (error) {
      console.error('WebAuthn test error:', error);
    }

    setTests(results);
    setLoading(false);
  };

  const getTestIcon = (passed: boolean): JSX.Element =>
    passed ? (
      <CheckCircle size={16} color="#28a745" />
    ) : (
      <XCircle size={16} color="#dc3545" />
    );

  const getTestStatus = (passed: boolean) => (passed ? 'Passed' : 'Failed');

  if (loading) {
    return (
      <div className="container mt-5">
        <p>Loading WebAuthn tests...</p>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <h2>WebAuthn Test Results</h2>
      <ul>
        {Object.entries(tests).map(([key, value]) => (
          <li key={key}>
            {getTestIcon(value)} {key}: {getTestStatus(value)}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WebAuthnTest;
