import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Login from "./pages/Login";
import CreateProfile from "./pages/CreateProfile";
import Dashboard from "./pages/Dashboard";
import Workouts from "./pages/Workouts";
//import Progress from "./pages/Progress";
import Profile from "./pages/Profile";
//import WorkoutSession from "./components/WorkoutSession";
import NutritionTracker from "./components/NutritionTracker";
import Navbar from "./components/Navbar";

function ProtectedRoute() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");

  if (isLoggedIn !== "true") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}


function AppLayout() {
  return (
    <div className="app-layout">

      {/* LEFT SIDEBAR */}
      <aside className="app-sidebar">
        <Navbar />
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="app-main">
        <Outlet />
      </main>

    </div>
  );
}


function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Create Profile */}
        <Route
          path="/create-profile"
          element={<CreateProfile />}
        />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>

          <Route
            element={<AppLayout />}
          >

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/workouts"
              element={<Workouts />}
            />
            <Route
              path="/nutrition"
              element={<NutritionTracker />}
            />

            {/* IMPORTANT */}
            {/* <Route
              path="/workout/:workoutId"
              element={<WorkoutSession />}
            /> */}

            {/* <Route
              path="/progress"
              element={<Progress />}
            /> */}

            <Route
              path="/profile"
              element={<Profile />}
            />

          </Route>

        </Route>

        {/* Unknown URL */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;