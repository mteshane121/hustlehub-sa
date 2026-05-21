import { useEffect, useReducer, useRef, useState } from 'react';
import AppBottomNav from '../components/AppBottomNav';
import { useTheme } from '../context/ThemeContext';
import {
  DashboardAccountDrawer,
  DashboardDetailModal,
  DashboardLocationModal,
  DashboardMenuDrawer,
} from './dashboard/DashboardOverlays';
import {
  DashboardAffectedPlacesCard,
  DashboardChartCard,
  DashboardHealthCards,
  DashboardLocationPanel,
  DashboardMapCard,
  DashboardQuickActions,
  DashboardTopNav,
} from './dashboard/DashboardSections';
import { DRAWER_ITEMS } from './dashboard/constants';
import { initialDashboardUiState, dashboardUiReducer, mapZoomActions } from './dashboard/state';
import { useDashboardLocationState } from './dashboard/useDashboardLocation';
import {
  buildChartInsight,
  buildMapTransform,
  buildUtilityReport,
  getEditableProfile,
  getInitialChartPoint,
} from './dashboard/utils';
import { getStoredDistrict, getStoredProfile, setStoredProfileDetails } from '../utils/userContext';
import { goTo } from '../utils/navigation';
import './Dashboard.css';

export default function Dashboard() {
  const { isDark, toggleTheme } = useTheme();
  const searchInputRef = useRef(null);
  const [uiState, dispatch] = useReducer(dashboardUiReducer, initialDashboardUiState);
  const {
    activeArea,
    allowLocationPrompt,
    currentArea,
    detectLocation,
    dismissLocationPrompt,
    gpsError,
    gpsLoading,
    handleSearchChange,
    handleSearchSubmit,
    handleSearchSuggestionSelect,
    profile,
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
    suggestions,
    userLocationProfile,
  } = useDashboardLocationState();

  const [profileDetails, setProfileDetails] = useState(() => getStoredProfile());
  const [userName, setUserName] = useState(localStorage.getItem('hydro_firstName') || '');
  const [profileForm, setProfileForm] = useState(() => getEditableProfile());
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState('');

  useEffect(() => {
    dispatch({ type: 'syncProfile', value: getInitialChartPoint(profile) });
  }, [profile]);

  const utilityDetails = uiState.detailType === 'water' ? profile.water : profile.electricity;
  const utilityAffectedPlaces = profile.affectedPlaces.filter((item) =>
    uiState.detailType ? item.service.toLowerCase().includes(uiState.detailType) : true,
  );
  const waterAffectedPlaces = profile.affectedPlaces.filter((item) => item.service === 'Water');
  const electricityAffectedPlaces = profile.affectedPlaces.filter(
    (item) => item.service === 'Electricity',
  );
  const waterReport = buildUtilityReport('Water', profile.water.summary, waterAffectedPlaces, activeArea);
  const electricityReport = buildUtilityReport(
    'Electricity',
    profile.electricity.summary,
    electricityAffectedPlaces,
    activeArea,
  );
  const selectedMapPin = profile.map.pins.find((pin) => pin.id === uiState.selectedMapPinId) || null;
  const mapCenter = selectedMapPin
    ? { x: selectedMapPin.x, y: selectedMapPin.y }
    : profile.map.focus;
  const mapTransform = buildMapTransform(mapCenter, uiState.mapZoom);
  const userMapPoint = userLocationProfile.map.focus;
  const chartInsight = buildChartInsight(profile, uiState.selectedChartPoint);

  function navigateTo(path) {
    goTo(path);
  }

  function handleDrawerNavigate(path) {
    dispatch({ type: 'setMenuDrawer', value: false });
    navigateTo(path);
  }

  function openAccountDrawer() {
    setProfileForm(getEditableProfile());
    setProfileEditOpen(false);
    setProfileError('');
    setProfileSaved('');
    dispatch({ type: 'setAccountDrawer', value: true });
  }

  function toggleProfileEdit() {
    setProfileForm(getEditableProfile());
    setProfileEditOpen((current) => !current);
    setProfileError('');
    setProfileSaved('');
  }

  function handleProfileFieldChange(field, value) {
    setProfileForm((current) => ({ ...current, [field]: value }));
    setProfileError('');
    setProfileSaved('');
  }

  function handleProfileSave(event) {
    event.preventDefault();

    const normalizedFirstName = profileForm.firstName.trim();
    const normalizedLastName = profileForm.lastName.trim();
    const normalizedDistrict = profileForm.district.trim();
    const normalizedCellNumber = profileForm.cellNumber.trim();
    const previousDistrict = getStoredDistrict();

    if (!normalizedFirstName) {
      setProfileSaved('');
      setProfileError('First name is required.');
      return;
    }

    if (!normalizedDistrict) {
      setProfileSaved('');
      setProfileError('District is required.');
      return;
    }

    if (!normalizedCellNumber) {
      setProfileSaved('');
      setProfileError('Cell number is required.');
      return;
    }

    const nextProfile = setStoredProfileDetails({
      firstName: normalizedFirstName,
      lastName: normalizedLastName,
      district: normalizedDistrict,
      cellNumber: normalizedCellNumber,
    });

    if (!currentArea && (!selectedArea || selectedArea === previousDistrict)) {
      setSelectedArea(normalizedDistrict);
    }

    if (!searchQuery.trim() || searchQuery === previousDistrict) {
      setSearchQuery(normalizedDistrict);
    }

    setProfileDetails(nextProfile);
    setUserName(normalizedFirstName);
    setProfileEditOpen(false);
    setProfileError('');
    setProfileSaved('Profile updated successfully.');
  }

  function handleSignOut() {
    localStorage.removeItem('hydro_cellNumber');
    localStorage.removeItem('hydro_last_login');
    dispatch({ type: 'setAccountDrawer', value: false });
    goTo('/welcome');
  }

  return (
    <div className={`dash-page ${isDark ? '' : 'dash-page-light'}`}>
      <DashboardMenuDrawer
        open={uiState.showMenuDrawer}
        items={DRAWER_ITEMS}
        onClose={() => dispatch({ type: 'setMenuDrawer', value: false })}
        onNavigate={handleDrawerNavigate}
      />

      <DashboardAccountDrawer
        open={uiState.showAccountDrawer}
        profileDetails={profileDetails}
        profileForm={profileForm}
        profileEditOpen={profileEditOpen}
        profileSaved={profileSaved}
        profileError={profileError}
        isDark={isDark}
        onClose={() => dispatch({ type: 'setAccountDrawer', value: false })}
        onToggleEdit={toggleProfileEdit}
        onFieldChange={handleProfileFieldChange}
        onSave={handleProfileSave}
        onToggleTheme={toggleTheme}
        onSupport={() => goTo('/support')}
        onSignOut={handleSignOut}
      />

      <DashboardLocationModal
        open={showLocationModal}
        onAllow={allowLocationPrompt}
        onDismiss={dismissLocationPrompt}
      />

      <DashboardDetailModal
        detailType={uiState.detailType}
        utilityDetails={utilityDetails}
        utilityAffectedPlaces={utilityAffectedPlaces}
        onClose={() => dispatch({ type: 'setDetailType', value: '' })}
      />

      <DashboardTopNav
        onOpenMenu={() => dispatch({ type: 'setMenuDrawer', value: true })}
        onFocusSearch={() => searchInputRef.current?.focus()}
        onOpenAccount={openAccountDrawer}
        onNavigateHome={() => goTo('/dashboard')}
      />

      <div className="dash-body">
        {userName ? <p className="dash-greeting">Hey, {userName}</p> : null}

        <DashboardQuickActions />

        <DashboardLocationPanel
          activeArea={activeArea}
          district={profileDetails.district}
          gpsError={gpsError}
          gpsLoading={gpsLoading}
          inputRef={searchInputRef}
          searchError={searchError}
          searchHint={searchHint}
          searchLoading={searchLoading}
          searchOpen={searchOpen}
          searchQuery={searchQuery}
          suggestions={suggestions}
          onDetectLocation={() => detectLocation(false)}
          onSearchBlur={() => window.setTimeout(() => setSearchOpen(false), 100)}
          onSearchChange={handleSearchChange}
          onSearchFocus={() => setSearchOpen(true)}
          onSearchSubmit={handleSearchSubmit}
          onSelectSuggestion={handleSearchSuggestionSelect}
        />

        <DashboardHealthCards
          profile={profile}
          waterReport={waterReport}
          electricityReport={electricityReport}
          onOpenDetail={(detailType) => dispatch({ type: 'setDetailType', value: detailType })}
        />

        <DashboardMapCard
          activeArea={currentArea || activeArea}
          mapStyle={uiState.mapStyle}
          mapTransform={mapTransform}
          profile={profile}
          selectedMapPin={selectedMapPin}
          selectedMapPinId={uiState.selectedMapPinId}
          userMapPoint={userMapPoint}
          onChangeMapStyle={(value) => dispatch({ type: 'setMapStyle', value })}
          onFocusUserPin={() => dispatch({ type: 'focusUserPin', zoom: 1.8 })}
          onResetMap={() => dispatch({ type: 'resetMap' })}
          onSelectMapPin={(pinId) => dispatch({ type: 'selectMapPin', pinId, zoom: 2.05 })}
          onZoomIn={() => dispatch(mapZoomActions.zoomIn)}
          onZoomOut={() => dispatch(mapZoomActions.zoomOut)}
        />

        <DashboardAffectedPlacesCard affectedPlaces={profile.affectedPlaces} />

        <DashboardChartCard
          chartInsight={chartInsight}
          profile={profile}
          selectedChartPoint={uiState.selectedChartPoint}
          onSelectChartPoint={(value) => dispatch({ type: 'setSelectedChartPoint', value })}
        />
      </div>

      <AppBottomNav active="home" />
    </div>
  );
}
