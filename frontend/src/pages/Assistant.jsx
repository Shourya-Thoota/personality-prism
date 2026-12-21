import React from 'react';
import { Navigate } from 'react-router-dom';

// The former public AI assistant was removed because it bypassed server-side
// entitlement and usage controls. Help content is now static and auditable.
export default function Assistant() {
  return <Navigate to="/HelpCenter" replace />;
}
