
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password: password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem(
        "userProfile",
        JSON.stringify(data.user)
      );

      setLoading(false);
      navigate("/");

    } catch (error) {
      setError("Unable to connect to server. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="ft-login">
      <style>{`
        .ft-login, .ft-login * { box-sizing: border-box; }

        .ft-login {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #fff;
          color: #172b4d;
          font-family: Inter, Arial, sans-serif;
        }

        .ft-left {
          min-height: 100vh;
          padding: 30px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: white;
          background:
            linear-gradient(180deg, #11182755 0%, #111827e8 100%),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=85")
            center / cover;
        }

        .ft-brand {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .ft-logo {
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 16px;
          background: #7738ed;
          font-size: 28px;
        }

        .ft-brand-name {
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -1px;
        }

        .ft-brand-caption {
          margin-top: 4px;
          font-size: 11px;
          letter-spacing: 2px;
          color: #e4d9ff;
        }

        .ft-left-content {
          max-width: 580px;
          margin: 55px 0;
        }

        .ft-kicker {
          display: inline-block;
          padding: 12px 16px;
          border: 1px solid #ffffff55;
          border-radius: 30px;
          background: #ffffff15;
          color: #d7c4ff;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .ft-left h1 {
          margin: 28px 0 20px;
          font-size: clamp(38px, 4.2vw, 64px);
          line-height: 1.12;
          letter-spacing: -2px;
          color: #fff;
        }

        .ft-left h1 span { color: #a78bfa; }

        .ft-left-description {
          max-width: 520px;
          color: #edf0fa;
          font-size: 16px;
          line-height: 1.9;
        }

        .ft-features {
          display: grid;
          gap: 18px;
          margin-top: 38px;
        }

        .ft-feature {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .ft-feature-icon {
          width: 53px;
          height: 53px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 15px;
          background: #ffffff20;
          font-size: 24px;
        }

        .ft-feature strong {
          display: block;
          margin-bottom: 5px;
          font-size: 15px;
          color: white;
        }

        .ft-feature small {
          color: #e2e5f0;
          font-size: 13px;
        }

        .ft-left-footer {
          color: #d8ddec;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .ft-right {
          min-height: 100vh;
          padding: 45px 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          background:
            radial-gradient(ellipse at top right, #f0e9ff 0%, transparent 45%),
            #fff;
        }

        .ft-form-container {
          width: 100%;
          max-width: 490px;
        }

        .ft-welcome-icon {
          width: 74px;
          height: 74px;
          display: grid;
          place-items: center;
          margin-bottom: 26px;
          border-radius: 23px;
          background: #f0e9ff;
          font-size: 35px;
        }

        .ft-right h2 {
          margin: 0 0 12px;
          color: #172b4d;
          font-size: clamp(30px, 3vw, 42px);
          letter-spacing: -1.5px;
        }

        .ft-subtitle {
          margin: 0 0 35px;
          color: #718096;
          font-size: 15px;
          line-height: 1.7;
        }

        .ft-field { margin-bottom: 23px; }

        .ft-field label {
          display: block;
          margin-bottom: 10px;
          color: #172b4d;
          font-size: 14px;
          font-weight: 750;
        }

        .ft-field input {
          width: 100%;
          min-height: 65px;
          padding: 0 19px;
          border: 1px solid #d9dff0;
          border-radius: 15px;
          background: #fff;
          color: #172b4d;
          font-family: inherit;
          font-size: 15px;
          outline: none;
          transition: border .2s, box-shadow .2s;
        }

        .ft-field input:focus {
          border-color: #7738ed;
          box-shadow: 0 0 0 4px #7738ed15;
        }

        .ft-primary, .ft-secondary {
          width: 100%;
          min-height: 65px;
          padding: 14px 20px;
          border-radius: 15px;
          font-family: inherit;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          transition: transform .2s, background .2s;
        }

        .ft-primary {
          border: none;
          background: linear-gradient(110deg, #8540f5, #6c2ee6);
          color: #fff;
          box-shadow: 0 12px 26px #7738ed30;
        }

        .ft-primary:hover {
          background: linear-gradient(110deg, #7631e8, #5920c9);
          transform: translateY(-1px);
        }

        .ft-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .ft-divider {
          display: flex;
          align-items: center;
          gap: 16px;
          margin: 30px 0;
          color: #929db1;
          font-size: 13px;
        }

        .ft-divider::before, .ft-divider::after {
          content: "";
          height: 1px;
          flex: 1;
          background: #e0e5ef;
        }

        .ft-new {
          margin-bottom: 17px;
          text-align: center;
          color: #718096;
          font-size: 15px;
        }

        .ft-secondary {
          border: 1px solid #ded2f8;
          background: #fff;
          color: #7738ed;
        }

        .ft-secondary:hover { background: #f5f0ff; }

        .ft-bottom-note {
          margin-top: 27px;
          text-align: center;
          color: #8792a6;
          font-size: 12px;
        }

        .ft-error {
          padding: 13px 15px;
          margin-bottom: 18px;
          border: 1px solid #f1c8cc;
          border-radius: 12px;
          background: #fff1f2;
          color: #b42332;
          font-size: 13px;
          line-height: 1.5;
        }

        @media (max-width: 850px) {
          .ft-login { grid-template-columns: 1fr; }
          .ft-left { min-height: auto; padding: 25px; }
          .ft-left-content { margin: 45px 0 25px; }
          .ft-left h1 { font-size: 42px; }
          .ft-left-footer { display: none; }
          .ft-right { min-height: auto; padding: 45px 25px; }
          .ft-form-container { max-width: 550px; }
        }

        @media (max-width: 480px) {
          .ft-left { padding: 20px; }
          .ft-left h1 { font-size: 36px; }
          .ft-left-description { font-size: 14px; }
          .ft-right { padding: 35px 20px; }
          .ft-welcome-icon { width: 62px; height: 62px; }
          .ft-field input { min-height: 58px; }
          .ft-primary, .ft-secondary { min-height: 58px; }
        }
      `}</style>

      <section className="ft-left">
        <div className="ft-brand">
          <div className="ft-logo">💪</div>
          <div>
            <div className="ft-brand-name">FitTrack</div>
            <div className="ft-brand-caption">FITNESS COMPANION</div>
          </div>
        </div>

        <div className="ft-left-content">
          <div className="ft-kicker">YOUR JOURNEY STARTS HERE</div>

          <h1>
            Stronger every day.
            <br />
            <span>Better every you.</span>
          </h1>

          <p className="ft-left-description">
            Build healthy habits, discover workouts, track your activity and
            celebrate every step towards a healthier you.
          </p>

          <div className="ft-features">
            <div className="ft-feature">
              <div className="ft-feature-icon">👣</div>
              <div>
                <strong>Track your activity</strong>
                <small>Keep an eye on steps and calories.</small>
              </div>
            </div>

            <div className="ft-feature">
              <div className="ft-feature-icon">🏋️</div>
              <div>
                <strong>Find your workout</strong>
                <small>Explore routines for your fitness level.</small>
              </div>
            </div>

            <div className="ft-feature">
              <div className="ft-feature-icon">📈</div>
              <div>
                <strong>Celebrate your progress</strong>
                <small>Stay motivated as you reach your goals.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="ft-left-footer">
          FITNESS · CONSISTENCY · PROGRESS
        </div>
      </section>

      <section className="ft-right">
        <div className="ft-form-container">
          <div className="ft-welcome-icon">👋</div>

          <h2>Welcome back!</h2>

          <p className="ft-subtitle">
            Log in and keep moving towards your fitness goals.
          </p>

          <form onSubmit={handleLogin}>
            <div className="ft-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="ft-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="ft-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="ft-primary"
              type="submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login to FitTrack →"}
            </button>
          </form>

          <div className="ft-divider">OR</div>

          <div className="ft-new">New to FitTrack?</div>

          <button
            className="ft-secondary"
            type="button"
            onClick={() => navigate("/create-profile")}
          >
            Create your account →
          </button>

          <div className="ft-bottom-note">
            Your fitness journey, one step at a time.
          </div>
        </div>
      </section>
    </div>
  );
}

export default Login;
