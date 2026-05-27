import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDefaultLocationSuggestions, getLocationProfile } from '../../data/locationStatus';
import { COMMUNITY_REPORTS_UPDATED_EVENT } from '../../utils/featureStore';
import {
  getStoredDistrict,
  getStoredPrimaryAddress,
  setStoredPrimaryAddress,
} from '../../utils/userContext';
import {
  createResolvedLocation,
  formatLooseLocationLabel,
  forwardLookup,
  reverseLookup,
} from './utils';

const SELECTED_LOCATION_STORAGE_KEY = 'hydro_selected_location_map_v1';
const LAST_KNOWN_LOCATION_STORAGE_KEY = 'hydro_last_known_location_map_v1';

function readStoredLocation(key, fallbackLabel = '') {
  const fallbackLocation = createResolvedLocation(fallbackLabel);
  const storedValue = localStorage.getItem(key);

  if (!storedValue) {
    return fallbackLocation.label ? fallbackLocation : null;
  }

  try {
    const parsed = JSON.parse(storedValue);
    const normalizedLocation = createResolvedLocation(
      parsed?.label || fallbackLabel,
      parsed?.latitude,
      parsed?.longitude,
    );

    return normalizedLocation.label ? normalizedLocation : fallbackLocation.label ? fallbackLocation : null;
  } catch {
    return fallbackLocation.label ? fallbackLocation : null;
  }
}

function writeStoredLocation(key, location) {
  const normalizedLocation = createResolvedLocation(
    location?.label,
    location?.latitude,
    location?.longitude,
  );

  if (!normalizedLocation.label) {
    localStorage.removeItem(key);
    return;
  }

  localStorage.setItem(key, JSON.stringify(normalizedLocation));
}

export function useDashboardLocationState() {
  const storedPrimaryAddress = getStoredPrimaryAddress();
  const storedDistrict = getStoredDistrict();
  const storedLastKnownLocation = localStorage.getItem('hydro_last_known_location') || '';
  const storedSelectedArea = localStorage.getItem('hydro_selected_area') || '';
  const fallbackLocationLabel =
    storedSelectedArea || storedLastKnownLocation || storedPrimaryAddress || storedDistrict || 'Pretoria Central, Gauteng';

  const [gpsLoading, setGpsLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [searchError, setSearchError] = useState('');
  const [searchHint, setSearchHint] = useState('');
  const [currentLocation, setCurrentLocation] = useState(() =>
    readStoredLocation(LAST_KNOWN_LOCATION_STORAGE_KEY, storedLastKnownLocation),
  );
  const [selectedLocation, setSelectedLocation] = useState(() =>
    readStoredLocation(SELECTED_LOCATION_STORAGE_KEY, storedSelectedArea),
  );
  const [searchQuery, setSearchQuery] = useState(
    storedSelectedArea || storedLastKnownLocation || storedPrimaryAddress || storedDistrict || fallbackLocationLabel,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [_reportRefreshKey, setReportRefreshKey] = useState(0);

  const activeLocation =
    selectedLocation?.label
      ? selectedLocation
      : currentLocation?.label
        ? currentLocation
        : createResolvedLocation(fallbackLocationLabel);
  const activeArea = activeLocation.label || 'Pretoria Central, Gauteng';
  const currentArea = currentLocation?.label || '';
  const selectedArea = selectedLocation?.label || '';
  const profile = getLocationProfile(activeArea);
  const suggestions = useMemo(
    () =>
      getDefaultLocationSuggestions().filter((entry) => {
        if (!searchQuery.trim()) return false;
        return entry.toLowerCase().includes(searchQuery.toLowerCase());
      }),
    [searchQuery],
  );

  const applyResolvedLocation = useCallback((location, source) => {
    const normalizedLocation = createResolvedLocation(
      typeof location === 'string' ? location : location?.label,
      typeof location === 'string' ? null : location?.latitude,
      typeof location === 'string' ? null : location?.longitude,
    );

    if (!normalizedLocation.label) return;

    setSelectedLocation(normalizedLocation);
    setSearchQuery(normalizedLocation.label);
    setSearchOpen(false);
    setSearchError('');
    localStorage.setItem('hydro_selected_area', normalizedLocation.label);
    writeStoredLocation(SELECTED_LOCATION_STORAGE_KEY, normalizedLocation);

    if (source === 'gps') {
      setCurrentLocation(normalizedLocation);
      localStorage.setItem('hydro_last_known_location', normalizedLocation.label);
      writeStoredLocation(LAST_KNOWN_LOCATION_STORAGE_KEY, normalizedLocation);
    }

    if (!getStoredPrimaryAddress()) {
      setStoredPrimaryAddress(normalizedLocation.label);
    }
  }, []);

  const detectLocation = useCallback((silent = false) => {
    if (!('geolocation' in navigator)) {
      if (!silent) setGpsError('Location is not supported on this device.');
      return;
    }

    setGpsLoading(true);
    setGpsError('');

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const exactLocation = await reverseLookup(coords.latitude, coords.longitude);
          const fallbackLocation = createResolvedLocation(
            `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`,
            coords.latitude,
            coords.longitude,
          );
          applyResolvedLocation(exactLocation?.label ? exactLocation : fallbackLocation, 'gps');
        } catch {
          const fallbackLocation = createResolvedLocation(
            `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`,
            coords.latitude,
            coords.longitude,
          );
          applyResolvedLocation(fallbackLocation, 'gps');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        if (!silent) setGpsError('Location access was denied. Enable location permission and retry.');
        setGpsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      },
    );
  }, [applyResolvedLocation]);

  useEffect(() => {
    if (!localStorage.getItem('location_prompted')) {
      setShowLocationModal(true);
    } else if (!currentLocation?.label) {
      detectLocation(true);
    }
  }, [currentLocation?.label, detectLocation]);

  useEffect(() => {
    const handleCommunityReportsUpdated = () => {
      setReportRefreshKey((current) => current + 1);
    };

    window.addEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, handleCommunityReportsUpdated);

    return () => {
      window.removeEventListener(COMMUNITY_REPORTS_UPDATED_EVENT, handleCommunityReportsUpdated);
    };
  }, []);

  const handleSearchLocation = useCallback(async (queryOverride = '') => {
    const normalized = (queryOverride || searchQuery).trim();
    if (!normalized) {
      setSearchHint('');
      setSearchError('Type a suburb, city, or street before searching.');
      return;
    }

    setSearchLoading(true);
    setSearchError('');
    setSearchHint('');

    try {
      const resolved = await forwardLookup(normalized);

      if (!resolved?.label) {
        const fallbackLocation = createResolvedLocation(formatLooseLocationLabel(normalized));
        applyResolvedLocation(fallbackLocation, 'search');
        setSearchHint(`Map centered on ${fallbackLocation.label}.`);
      } else {
        applyResolvedLocation(resolved, 'search');
        setSearchHint(`Map centered on ${resolved.label}.`);
      }
    } catch {
      const fallbackLocation = createResolvedLocation(formatLooseLocationLabel(normalized));
      applyResolvedLocation(fallbackLocation, 'search');
      setSearchHint(`Live lookup is unavailable right now. Showing results for ${fallbackLocation.label}.`);
    } finally {
      setSearchLoading(false);
    }
  }, [applyResolvedLocation, searchQuery]);

  const handleSearchSubmit = useCallback((event) => {
    event.preventDefault();
    handleSearchLocation();
  }, [handleSearchLocation]);

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value);
    setSearchOpen(true);
    setSearchError('');
    setSearchHint('');
  }, []);

  const handleSearchSuggestionSelect = useCallback((value) => {
    setSearchQuery(value);
    setSearchOpen(false);
    handleSearchLocation(value);
  }, [handleSearchLocation]);

  const setSelectedArea = useCallback((value) => {
    const normalizedLocation = createResolvedLocation(value);

    setSelectedLocation(normalizedLocation);

    if (normalizedLocation.label) {
      localStorage.setItem('hydro_selected_area', normalizedLocation.label);
      writeStoredLocation(SELECTED_LOCATION_STORAGE_KEY, normalizedLocation);
    } else {
      localStorage.removeItem('hydro_selected_area');
      localStorage.removeItem(SELECTED_LOCATION_STORAGE_KEY);
    }
  }, []);

  const allowLocationPrompt = useCallback(() => {
    localStorage.setItem('location_prompted', 'true');
    setShowLocationModal(false);
    detectLocation(false);
  }, [detectLocation]);

  const dismissLocationPrompt = useCallback(() => {
    localStorage.setItem('location_prompted', 'true');
    setShowLocationModal(false);
  }, []);

  return {
    activeArea,
    activeLocation,
    currentArea,
    detectLocation,
    dismissLocationPrompt,
    gpsError,
    gpsLoading,
    handleSearchChange,
    handleSearchSubmit,
    handleSearchSuggestionSelect,
    searchError,
    searchHint,
    searchLoading,
    searchOpen,
    searchQuery,
    selectedArea,
    setSearchOpen,
    setSearchQuery,
    setSelectedArea,
    showLocationModal,
    profile,
    suggestions,
    allowLocationPrompt,
  };
}
