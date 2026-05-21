import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDefaultLocationSuggestions, getLocationProfile } from '../../data/locationStatus';
import { COMMUNITY_REPORTS_UPDATED_EVENT } from '../../utils/featureStore';
import {
  getStoredDistrict,
  getStoredPrimaryAddress,
  setStoredPrimaryAddress,
} from '../../utils/userContext';
import {
  formatLooseLocationLabel,
  forwardLookup,
  reverseLookup,
} from './utils';

export function useDashboardLocationState() {
  const storedPrimaryAddress = getStoredPrimaryAddress();
  const storedDistrict = getStoredDistrict();
  const storedLastKnownLocation = localStorage.getItem('hydro_last_known_location') || '';
  const storedSelectedArea = localStorage.getItem('hydro_selected_area') || '';

  const [gpsLoading, setGpsLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [searchError, setSearchError] = useState('');
  const [searchHint, setSearchHint] = useState('');
  const [currentArea, setCurrentArea] = useState(storedLastKnownLocation);
  const [selectedArea, setSelectedArea] = useState(storedSelectedArea);
  const [searchQuery, setSearchQuery] = useState(
    storedSelectedArea || storedLastKnownLocation || storedPrimaryAddress || storedDistrict || '',
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [_reportRefreshKey, setReportRefreshKey] = useState(0);

  const activeArea =
    selectedArea || currentArea || storedPrimaryAddress || storedDistrict || 'Pretoria Central, Gauteng';
  const profile = getLocationProfile(activeArea);
  const userLocationProfile = getLocationProfile(currentArea || activeArea);
  const suggestions = useMemo(
    () =>
      getDefaultLocationSuggestions().filter((entry) => {
        if (!searchQuery.trim()) return false;
        return entry.toLowerCase().includes(searchQuery.toLowerCase());
      }),
    [searchQuery],
  );

  const applyResolvedLocation = useCallback((locationLabel, source) => {
    if (!locationLabel) return;

    setSelectedArea(locationLabel);
    setSearchQuery(locationLabel);
    setSearchOpen(false);
    setSearchError('');
    localStorage.setItem('hydro_selected_area', locationLabel);

    if (source === 'gps') {
      setCurrentArea(locationLabel);
      localStorage.setItem('hydro_last_known_location', locationLabel);
    }

    if (!getStoredPrimaryAddress()) {
      setStoredPrimaryAddress(locationLabel);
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
          const exactAddress = await reverseLookup(coords.latitude, coords.longitude);
          const fallback = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
          applyResolvedLocation(exactAddress || fallback, 'gps');
        } catch {
          const fallback = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
          applyResolvedLocation(fallback, 'gps');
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
    } else if (!currentArea) {
      detectLocation(true);
    }
  }, [currentArea, detectLocation]);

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

      if (!resolved) {
        const fallbackLabel = formatLooseLocationLabel(normalized);
        applyResolvedLocation(fallbackLabel, 'search');
        setSearchHint(`Showing dashboard results for ${fallbackLabel}.`);
      } else {
        applyResolvedLocation(resolved, 'search');
      }
    } catch {
      const fallbackLabel = formatLooseLocationLabel(normalized);
      applyResolvedLocation(fallbackLabel, 'search');
      setSearchHint(`Live lookup is unavailable right now. Showing results for ${fallbackLabel}.`);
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
    userLocationProfile,
    profile,
    suggestions,
    allowLocationPrompt,
  };
}
