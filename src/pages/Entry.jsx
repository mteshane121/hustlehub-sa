import { Navigate } from 'react-router-dom';

function hasCompletedOnboarding() {
  return localStorage.getItem('hydro_onboarding_complete') === 'true';
}

function isAuthenticated() {
  return Boolean(localStorage.getItem('hydro_cellNumber'));
}

export default function Entry() {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  if (hasCompletedOnboarding()) {
    return <Navigate to="/welcome" replace />;
  }

  return <Navigate to="/intro" replace />;
}
