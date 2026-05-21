const DISTRICT_KEY = 'hydro_district';
export const PROFILE_UPDATED_EVENT = 'hydro:profile-updated';

function emitProfileUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
  }
}

function writeStoredDistrict(district, { syncLocation = true } = {}) {
  const previousDistrict = (localStorage.getItem(DISTRICT_KEY) || '').trim();
  const normalizedDistrict = (district || '').trim();

  if (normalizedDistrict) {
    localStorage.setItem(DISTRICT_KEY, normalizedDistrict);
  } else {
    localStorage.removeItem(DISTRICT_KEY);
  }

  if (syncLocation) {
    const currentPrimaryAddress = (localStorage.getItem('hydro_primary_address') || '').trim();
    const currentSelectedArea = (localStorage.getItem('hydro_selected_area') || '').trim();

    if (normalizedDistrict) {
      if (!currentPrimaryAddress || currentPrimaryAddress === previousDistrict) {
        localStorage.setItem('hydro_primary_address', normalizedDistrict);
      }

      if (!currentSelectedArea || currentSelectedArea === previousDistrict) {
        localStorage.setItem('hydro_selected_area', normalizedDistrict);
      }
    } else {
      if (currentPrimaryAddress === previousDistrict) {
        localStorage.removeItem('hydro_primary_address');
      }

      if (currentSelectedArea === previousDistrict) {
        localStorage.removeItem('hydro_selected_area');
      }
    }
  }

  return normalizedDistrict;
}

export function getStoredDistrict() {
  return (localStorage.getItem(DISTRICT_KEY) || '').trim();
}

export function getStoredProfile() {
  const firstName = (localStorage.getItem('hydro_firstName') || '').trim();
  const lastName = (
    localStorage.getItem('hydro_lastName') ||
    localStorage.getItem('hydro_surname') ||
    ''
  ).trim();
  const cellNumber = (localStorage.getItem('hydro_cellNumber') || '').trim();
  const district = getStoredDistrict();
  const accountType = localStorage.getItem('hydro_accountType') || 'Registered User';
  const registeredAt = localStorage.getItem('hydro_registeredAt');
  const lastLogin = localStorage.getItem('hydro_last_login');
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();

  return {
    firstName: firstName || 'Not provided',
    lastName: lastName || 'Not provided',
    fullName: fullName || 'HydroAlert User',
    cellNumber: cellNumber || 'Not provided',
    district: district || 'Not provided',
    accountType,
    registeredAt: registeredAt ? new Date(registeredAt).toLocaleString() : 'Not available',
    lastLogin: lastLogin ? new Date(lastLogin).toLocaleString() : 'Not available',
  };
}

export function setStoredProfileDetails({
  firstName = '',
  lastName = '',
  cellNumber = '',
  district = '',
}) {
  const normalizedFirstName = firstName.trim();
  const normalizedLastName = lastName.trim();
  const normalizedCellNumber = cellNumber.trim();

  if (normalizedFirstName) {
    localStorage.setItem('hydro_firstName', normalizedFirstName);
  } else {
    localStorage.removeItem('hydro_firstName');
  }

  if (normalizedLastName) {
    localStorage.setItem('hydro_lastName', normalizedLastName);
    localStorage.setItem('hydro_surname', normalizedLastName);
  } else {
    localStorage.removeItem('hydro_lastName');
    localStorage.removeItem('hydro_surname');
  }

  if (normalizedCellNumber) {
    localStorage.setItem('hydro_cellNumber', normalizedCellNumber);
  } else {
    localStorage.removeItem('hydro_cellNumber');
  }

  writeStoredDistrict(district, { syncLocation: true });
  emitProfileUpdated();

  return getStoredProfile();
}

export function setStoredDistrict(district, options) {
  const normalizedDistrict = writeStoredDistrict(district, options);
  emitProfileUpdated();
  return normalizedDistrict;
}

export function getStoredPrimaryAddress() {
  return localStorage.getItem('hydro_primary_address') || '';
}

export function setStoredPrimaryAddress(address) {
  const normalized = (address || '').trim();
  if (!normalized) {
    return '';
  }

  localStorage.setItem('hydro_primary_address', normalized);
  return normalized;
}

export function buildNotificationGroups(mainAddress) {
  const addressLabel = mainAddress || 'your main address';

  return [
    {
      id: 'messages',
      title: 'Messages',
      items: [
        {
          title: 'Service Broadcast',
          body: `HydroAlert is monitoring infrastructure events in ${addressLabel}.`,
          time: '5 mins ago',
        },
        {
          title: 'Team Update',
          body: 'Municipal teams have acknowledged the latest submissions from your zone.',
          time: '18 mins ago',
        },
      ],
    },
    {
      id: 'outages',
      title: 'Outages',
      items: [
        {
          title: 'Water Supply Interruption',
          body: `${addressLabel}: Temporary low pressure reported. Dispatch team assigned.`,
          time: 'Active now',
        },
        {
          title: 'Electric Grid Warning',
          body: `${addressLabel}: Load balancing in progress after community incident reports.`,
          time: 'Updated 22 mins ago',
        },
      ],
    },
    {
      id: 'maintenance',
      title: 'Upcoming Maintenance',
      items: [
        {
          title: 'Pipeline Maintenance Window',
          body: `${addressLabel}: Scheduled for Wednesday, 22 April 2026, 09:00 - 16:00.`,
          time: 'Scheduled',
        },
        {
          title: 'Substation Inspection',
          body: `${addressLabel}: Planned Thursday, 23 April 2026, 10:00 - 13:30.`,
          time: 'Scheduled',
        },
      ],
    },
    {
      id: 'community',
      title: 'Community Notifications',
      items: [
        {
          title: 'Community Report Count',
          body: `${addressLabel}: 12 residents submitted matching outage reports in the last 24 hours.`,
          time: 'Live feed',
        },
      ],
    },
  ];
}
