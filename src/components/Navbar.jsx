import { NavLink, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    navigate("/login");
  };

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div
        className="sidebar-logo"
        onClick={() => navigate("/")}
      >
        <div className="sidebar-logo-icon">💪</div>

        <div>
          <h2>FitTrack</h2>
          <span>Fitness Companion</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-links">

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>▦</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/workouts"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>🏋️</span>
          Workouts
        </NavLink>

        <NavLink
          to="/nutrition"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>◐</span>
          Nutrition
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) =>
            isActive ? "sidebar-link active" : "sidebar-link"
          }
        >
          <span>♙</span>
          Profile
        </NavLink>

      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">

        <div className="sidebar-motivation">
          <div>🏆</div>
          <strong>Stay Active!</strong>
          <p>You're doing great!</p>
        </div>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>

      </div>

    </aside>
  );
}

export default Navbar;