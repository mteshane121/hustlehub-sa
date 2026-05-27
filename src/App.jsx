import React from 'react';
import { Navigate, matchPath, useLocation } from 'react-router-dom';
import Entry from './pages/Entry';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import About from './pages/About';
import Location from './pages/Location';
import Support from './pages/Support';
import MenuTable from './pages/MenuTable';
import ReportOutage from './pages/ReportOutage';
import Notices from './pages/Notices';
import Calendar from './pages/Calendar';
import Maps from './pages/Maps';
import StatsHistory from './pages/StatsHistory';
import Insights from './pages/Insights';
import CommunityReports from './pages/CommunityReports';
import Intro from './pages/Intro';

const STATIC_ROUTES = {
  '/': Entry,
  '/intro': Intro,
  '/welcome': Home,
  '/home': Dashboard,
  '/login': Auth,
  '/signup': Auth,
  '/dashboard': Dashboard,
  '/about': About,
  '/location': Location,
  '/support': Support,
  '/report': ReportOutage,
  '/notices': Notices,
  '/calendar': Calendar,
  '/maps': Maps,
  '/stats': StatsHistory,
  '/insights': Insights,
  '/community-reports': CommunityReports,
};

function renderPage(pathname, key) {
  const StaticPage = STATIC_ROUTES[pathname];
  if (StaticPage) {
    return <StaticPage key={key} />;
  }

  if (matchPath('/menu-table/:topic', pathname)) {
    return <MenuTable key={key} />;
  }

  return null;
}

function App() {
  const location = useLocation();
  const pageKey = `${location.pathname}${location.search}${location.hash}`;
  const page = renderPage(location.pathname, pageKey);

  if (!page) {
    return <Navigate to="/" replace />;
  }

  return page;
}

export default App;
