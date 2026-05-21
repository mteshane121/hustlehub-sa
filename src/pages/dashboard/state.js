import { clamp } from './utils';

const MAP_ZOOM_STEP = 0.35;
const MIN_MAP_ZOOM = 1;
const MAX_MAP_ZOOM = 2.8;

export const initialDashboardUiState = {
  showMenuDrawer: false,
  showAccountDrawer: false,
  detailType: '',
  mapStyle: 'satellite',
  mapZoom: 1,
  selectedMapPinId: '',
  selectedChartPoint: null,
};

export function dashboardUiReducer(state, action) {
  switch (action.type) {
    case 'setMenuDrawer':
      return {
        ...state,
        showMenuDrawer: action.value,
        showAccountDrawer: action.value ? false : state.showAccountDrawer,
        detailType: action.value ? '' : state.detailType,
      };
    case 'setAccountDrawer':
      return {
        ...state,
        showAccountDrawer: action.value,
        showMenuDrawer: action.value ? false : state.showMenuDrawer,
        detailType: action.value ? '' : state.detailType,
      };
    case 'setDetailType':
      return {
        ...state,
        detailType: action.value,
        showMenuDrawer: action.value ? false : state.showMenuDrawer,
        showAccountDrawer: action.value ? false : state.showAccountDrawer,
      };
    case 'setMapStyle':
      return { ...state, mapStyle: action.value };
    case 'adjustMapZoom':
      return {
        ...state,
        mapZoom: clamp(state.mapZoom + action.delta, MIN_MAP_ZOOM, MAX_MAP_ZOOM),
      };
    case 'resetMap':
      return { ...state, mapZoom: 1, selectedMapPinId: '' };
    case 'focusUserPin':
      return { ...state, selectedMapPinId: '', mapZoom: action.zoom ?? 1.8 };
    case 'selectMapPin':
      return {
        ...state,
        selectedMapPinId: action.pinId,
        mapZoom: action.zoom ?? 2.05,
      };
    case 'setSelectedChartPoint':
      return { ...state, selectedChartPoint: action.value };
    case 'syncProfile':
      return {
        ...state,
        selectedMapPinId: '',
        mapZoom: 1,
        selectedChartPoint: action.value,
      };
    default:
      return state;
  }
}

export const mapZoomActions = {
  zoomIn: { type: 'adjustMapZoom', delta: MAP_ZOOM_STEP },
  zoomOut: { type: 'adjustMapZoom', delta: -MAP_ZOOM_STEP },
};
