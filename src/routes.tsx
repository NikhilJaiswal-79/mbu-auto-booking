import LoginPage from './pages/LoginPage';
import RoleSelectionPage from './pages/RoleSelectionPage';
import StudentDashboard from './pages/student/StudentDashboard';
import BookRidePage from './pages/student/BookRidePage';
import AddressesPage from './pages/student/AddressesPage';
import RideHistoryPage from './pages/student/RideHistoryPage';
import SubscriptionPage from './pages/student/SubscriptionPage';
import CreditsPage from './pages/student/CreditsPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import TimetableManagement from './pages/student/TimetableManagement';
import OfferRidePage from './pages/student/OfferRidePage';
import MyRidesPage from './pages/student/MyRidesPage';
import BrowseRidesPage from './pages/student/BrowseRidesPage';
import QuizPage from './pages/student/QuizPage';
import ApiTestPage from './pages/ApiTestPage';
import DriverDashboard from './pages/driver/DriverDashboard';
import DriverHistoryPage from './pages/driver/DriverHistoryPage';
import DriverProfilePage from './pages/driver/DriverProfilePage';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Login',
    path: '/login',
    element: <LoginPage />,
  },
  {
    name: 'Role Selection',
    path: '/role-selection',
    element: <RoleSelectionPage />,
  },
  {
    name: 'Student Dashboard',
    path: '/student/dashboard',
    element: <StudentDashboard />,
  },
  {
    name: 'Book Ride',
    path: '/student/book',
    element: <BookRidePage />,
  },
  {
    name: 'Addresses',
    path: '/student/addresses',
    element: <AddressesPage />,
  },
  {
    name: 'Ride History',
    path: '/student/history',
    element: <RideHistoryPage />,
  },
  {
    name: 'Subscription',
    path: '/student/subscription',
    element: <SubscriptionPage />,
  },
  {
    name: 'Credits',
    path: '/student/credits',
    element: <CreditsPage />,
  },
  {
    name: 'Timetable & Auto-Booking',
    path: '/student/timetable',
    element: <TimetableManagement />,
  },
  {
    name: 'Student Profile',
    path: '/student/profile',
    element: <StudentProfilePage />,
  },
  {
    name: 'Offer Ride',
    path: '/student/rides/offer',
    element: <OfferRidePage />,
  },
  {
    name: 'My Rides',
    path: '/student/rides/my-rides',
    element: <MyRidesPage />,
  },
  {
    name: 'Browse Rides',
    path: '/student/rides/browse',
    element: <BrowseRidesPage />,
  },
  {
    name: 'Quiz',
    path: '/student/quiz',
    element: <QuizPage />,
  },
  {
    name: 'API Test',
    path: '/api-test',
    element: <ApiTestPage />,
  },
  {
    name: 'Driver Dashboard',
    path: '/driver/dashboard',
    element: <DriverDashboard />,
  },
  {
    name: 'Driver History',
    path: '/driver/history',
    element: <DriverHistoryPage />,
  },
  {
    name: 'Driver Profile',
    path: '/driver/profile',
    element: <DriverProfilePage />,
  },
];

export default routes;
