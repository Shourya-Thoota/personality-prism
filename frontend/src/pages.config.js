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
const BigFiveResults = lazy(() => import('./pages/BigFiveResults'));
const BigFiveTest = lazy(() => import('./pages/BigFiveTest'));
const BigFiveTraitDetail = lazy(() => import('./pages/BigFiveTraitDetail'));
const BigFiveTypes = lazy(() => import('./pages/BigFiveTypes'));
const EnneagramResults = lazy(() => import('./pages/EnneagramResults'));
const EnneagramTest = lazy(() => import('./pages/EnneagramTest'));
const EnneagramTypeDetail = lazy(() => import('./pages/EnneagramTypeDetail'));
const EnneagramTypes = lazy(() => import('./pages/EnneagramTypes'));
const Home = lazy(() => import('./pages/Home'));
const Journal = lazy(() => import('./pages/Journal'));
const MBTITest = lazy(() => import('./pages/MBTITest'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Profile = lazy(() => import('./pages/Profile'));
const QuestionAnalysis = lazy(() => import('./pages/QuestionAnalysis'));
const Results = lazy(() => import('./pages/Results'));
const Settings = lazy(() => import('./pages/Settings'));
const TermsOfUse = lazy(() => import('./pages/TermsOfUse'));
const Test = lazy(() => import('./pages/Test'));
const TestHistory = lazy(() => import('./pages/TestHistory'));
const TypeDetail = lazy(() => import('./pages/TypeDetail'));
const Types = lazy(() => import('./pages/Types'));

export const PAGES = {
    "About": About,
    "BigFiveResults": BigFiveResults,
    "BigFiveTest": BigFiveTest,
    "BigFiveTraitDetail": BigFiveTraitDetail,
    "BigFiveTypes": BigFiveTypes,
    "EnneagramResults": EnneagramResults,
    "EnneagramTest": EnneagramTest,
    "EnneagramTypeDetail": EnneagramTypeDetail,
    "EnneagramTypes": EnneagramTypes,
    "Home": Home,
    "Journal": Journal,
    "MBTITest": MBTITest,
    "PrivacyPolicy": PrivacyPolicy,
    "Profile": Profile,
    "QuestionAnalysis": QuestionAnalysis,
    "Results": Results,
    "Settings": Settings,
    "TermsOfUse": TermsOfUse,
    "Test": Test,
    "TestHistory": TestHistory,
    "TypeDetail": TypeDetail,
    "Types": Types,
};

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};