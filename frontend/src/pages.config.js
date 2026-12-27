/**
 * pages.config.js - Page routing configuration
 *
 * IMPORTANT: route-level code splitting lives here. Every page is imported
 * with React.lazy() so Vite emits a separate chunk per page. Question banks
 * and reshaping modules imported by a test page travel with that page's
 * chunk and are NOT pulled into the initial entry bundle.
 *
 * The single Suspense boundary in src/App.jsx (<Suspense fallback={...}>)
 * wraps every route, so lazy pages render the accessible loading state while
 * their chunk is fetched.
 *
 * Layout (__Layout) stays a static import because it wraps every route and is
 * needed immediately for the persistent chrome.
 *
 * To change the main page, use find_replace on mainPage below.
 */
import { lazy } from 'react';
import __Layout from './Layout.jsx';

const About = lazy(() => import('./pages/About'));
const Home = lazy(() => import('./pages/Home'));
const Journal = lazy(() => import('./pages/Journal'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Profile = lazy(() => import('./pages/Profile'));
const Settings = lazy(() => import('./pages/Settings'));
const TermsOfUse = lazy(() => import('./pages/TermsOfUse'));
const Test = lazy(() => import('./pages/Test'));
const TestHistory = lazy(() => import('./pages/TestHistory'));

export const PAGES = {
    "About": About,
    "Home": Home,
    "Journal": Journal,
    "PrivacyPolicy": PrivacyPolicy,
    "Profile": Profile,
    "Settings": Settings,
    "TermsOfUse": TermsOfUse,
    "Test": Test,
    "TestHistory": TestHistory,
};

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};
