
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CreateProfile() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    height: "",
    weight: "",
    goal: "Build a better body",
  });

  const update = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  // BMI calculation
  const heightInMetres = Number(form.height) / 100;

  const bmi =
    heightInMetres > 0 && Number(form.weight) > 0
      ? Number(form.weight) / (heightInMetres * heightInMetres)
      : 0;

  const bmiCategory =
    bmi < 18.5
      ? "Below usual adult range"
      : bmi < 25
      ? "Within usual adult range"
      : bmi < 30
      ? "Above usual adult range"
      : "High adult BMI range";

  // Fitness goals
  const goals = [
    {
      title: "Build a better body",
      description: "Build a toned and stronger body.",
      icon: "💪",
    },
    {
      title: "Look Better",
      description: "Enhance your physical appearance.",
      icon: "✨",
    },
    {
      title: "Improve Health",
      description: "Support your overall wellness.",
      icon: "❤️",
    },
    {
      title: "Release Stress",
      description: "Feel relaxed and refreshed.",
      icon: "🧘",
    },
    {
      title: "Feel Confident",
      description: "Boost your self-confidence.",
      icon: "👍",
    },
  ];

  // Registration form validation
  const nextStep = (e) => {
    e.preventDefault();
    setError("");

    if (step === 1) {
      if (form.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      const existing = localStorage.getItem("userProfile");

      if (existing) {
        const savedProfile = JSON.parse(existing);

        if (
          savedProfile.email?.toLowerCase() ===
          form.email.trim().toLowerCase()
        ) {
          setError(
            "An account with this email already exists. Please log in."
          );
          return;
        }
      }
    }

    if (step === 2) {
      const age = Number(form.age);
      const height = Number(form.height);
      const weight = Number(form.weight);

      if (
        age < 1 ||
        age > 120 ||
        height < 50 ||
        height > 260 ||
        weight < 10 ||
        weight > 500
      ) {
        setError(
          "Please enter valid age, height and weight values."
        );
        return;
      }
    }

    setStep((current) => Math.min(current + 1, 4));
  };

  // Save registration in MySQL through backend API
  const saveProfile = async () => {
    setError("");
    setIsSaving(true);

    const profile = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),
      bmi: Number(bmi.toFixed(1)),
      bmiCategory,
      goal: form.goal,
      activityLevel: "Moderate",
    };

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...profile,
            password: form.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed."
        );
      }

      // Save profile locally for existing frontend features
      localStorage.setItem(
        "userProfile",
        JSON.stringify({
          ...profile,
          userId: data.user.userId,
        })
      );

      // Initialize fitness data
      localStorage.setItem(
        "fitnessData",
        JSON.stringify({
          steps: 0,
          calories: 0,
          workoutMinutes: 0,
          water: 0,
        })
      );

      localStorage.setItem("isLoggedIn", "true");

      navigate("/");
    } catch (error) {
      setError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Page titles
  const titles = [
    "Create your account",
    "Let's know your body",
    "What drives you to stay active?",
    "Your fitness snapshot",
  ];

  const subtitles = [
    "Your journey to a stronger you starts here.",
    "A few details help us personalise your experience.",
    "Choose the reason that motivates you most.",
    "Review your details and get ready to move.",
  ];

  const fieldStyle = {
    marginBottom: 17,
  };

  const labelStyle = {
    display: "block",
    marginBottom: 8,
    color: "#172b4d",
    fontSize: 13,
    fontWeight: 750,
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 15px",
    border: "1px solid #d9dff0",
    borderRadius: 13,
    background: "#fff",
    color: "#172b4d",
    fontSize: 14,
    outlineColor: "#7738ed",
  };

  const primaryStyle = {
    width: "100%",
    padding: "16px 18px",
    marginTop: 10,
    border: "none",
    borderRadius: 14,
    background: "linear-gradient(110deg, #8540f5, #6c2ee6)",
    color: "#fff",
    fontWeight: 800,
    fontSize: 15,
    cursor: "pointer",
    boxShadow: "0 10px 25px #7738ed30",
  };

  return (
    <div className="ft-signup">
      <style>{`
        .ft-signup, .ft-signup * { box-sizing: border-box; }

        .ft-signup {
          min-height: 100vh;
          padding: 25px 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
          color: #172b4d;
          font-family: Inter, Arial, sans-serif;
        }

        .ft-signup-card {
          width: 100%;
          max-width: 1080px;
          display: grid;
          grid-template-columns: .88fr 1.12fr;
          overflow: hidden;
          border: 1px solid #e1e5ef;
          border-radius: 27px;
          background: #fff;
          box-shadow: 0 20px 60px #37206d12;
        }

        .ft-signup-side {
          min-height: 690px;
          padding: 32px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: #fff;
          background:
            linear-gradient(180deg, #11182755 0%, #111827e8 100%),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85")
            center / cover;
        }

        .ft-signup-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ft-signup-logo {
          width: 50px;
          height: 50px;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #7738ed;
          font-size: 25px;
        }

        .ft-signup-brand-name {
          font-size: 26px;
          font-weight: 900;
          letter-spacing: -.8px;
        }

        .ft-signup-brand-caption {
          margin-top: 4px;
          color: #e4d9ff;
          font-size: 10px;
          letter-spacing: 2px;
        }

        .ft-signup-message {
          max-width: 370px;
          margin: 40px 0;
        }

        .ft-signup-kicker {
          display: inline-block;
          padding: 10px 13px;
          border: 1px solid #ffffff55;
          border-radius: 30px;
          background: #ffffff15;
          color: #d7c4ff;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.5px;
        }

        .ft-signup-side h2 {
          margin: 23px 0 15px;
          color: #fff;
          font-size: clamp(31px, 3vw, 43px);
          line-height: 1.12;
          letter-spacing: -1.5px;
        }

        .ft-signup-side h2 span {
          color: #a78bfa;
        }

        .ft-signup-side p {
          color: #e5e8f2;
          font-size: 14px;
          line-height: 1.8;
        }

        .ft-signup-features {
          display: grid;
          gap: 17px;
          margin-top: 28px;
        }

        .ft-signup-feature {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ft-signup-feature-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border-radius: 13px;
          background: #ffffff20;
          font-size: 20px;
        }

        .ft-signup-feature strong {
          display: block;
          margin-bottom: 4px;
          color: #fff;
          font-size: 13px;
        }

        .ft-signup-feature small {
          color: #e1e5f0;
          font-size: 11px;
        }

        .ft-signup-footer {
          color: #d8ddec;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .ft-signup-main {
          min-width: 0;
          align-self: center;
          padding: 38px 45px;
          background: #fff;
        }

        .ft-signup-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1px;
        }

        .ft-signup-top span:first-child {
          color: #7738ed;
        }

        .ft-signup-top span:last-child {
          color: #718096;
          white-space: nowrap;
        }

        .ft-signup-track {
          height: 7px;
          margin: 14px 0 28px;
          overflow: hidden;
          border-radius: 99px;
          background: #eee9f9;
        }

        .ft-signup-track div {
          height: 100%;
          border-radius: 99px;
          background: linear-gradient(90deg, #8540f5, #b39aff);
          transition: width .3s ease;
        }

        .ft-signup-main h1 {
          margin: 0 0 9px;
          color: #172b4d;
          font-size: clamp(25px, 3vw, 34px);
          line-height: 1.2;
          letter-spacing: -1px;
        }

        .ft-signup-subtitle {
          margin: 0 0 25px;
          color: #718096;
          font-size: 13px;
          line-height: 1.7;
        }

        .ft-signup-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0 13px;
        }

        .ft-signup-main input:not([type="radio"]) {
          transition: border-color .2s, box-shadow .2s;
        }

        .ft-signup-main input:focus {
          border-color: #7738ed !important;
          box-shadow: 0 0 0 3px #7738ed15;
          outline: none;
        }

        .ft-goal {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px;
          margin-bottom: 10px;
          border: 1px solid #e1e5ef;
          border-radius: 17px;
          background: #faf9fe;
          cursor: pointer;
          transition: all .2s ease;
        }

        .ft-goal:hover {
          border-color: #b39aff;
          transform: translateY(-1px);
        }

        .ft-goal:has(input:checked) {
          border-color: #7738ed;
          background: #f2ecff;
          box-shadow: 0 0 0 2px #7738ed10;
        }

        .ft-goal input {
          position: absolute;
          opacity: 0;
          pointer-events: none;
        }

        .ft-goal-icon {
          width: 51px;
          height: 51px;
          flex: 0 0 51px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #eee7ff;
          font-size: 24px;
        }

        .ft-goal-copy {
          flex: 1;
          min-width: 0;
        }

        .ft-goal-copy strong {
          display: block;
          margin-bottom: 5px;
          color: #172b4d;
          font-size: 13px;
        }

        .ft-goal-copy small {
          display: block;
          color: #718096;
          font-size: 11px;
          line-height: 1.5;
        }

        .ft-goal-check {
          width: 23px;
          height: 23px;
          flex: 0 0 23px;
          display: grid;
          place-items: center;
          border: 1px solid #c7c0d9;
          border-radius: 50%;
          color: #718096;
          font-size: 12px;
        }

        .ft-goal:has(input:checked) .ft-goal-check {
          border-color: #7738ed;
          background: #7738ed;
          color: white;
        }

        .ft-signup-note {
          margin: 0 0 18px;
          color: #718096;
          font-size: 11px;
          line-height: 1.6;
        }

        .ft-signup-error {
          padding: 12px 14px;
          margin: 12px 0;
          border: 1px solid #f1c8cc;
          border-radius: 12px;
          background: #fff1f2;
          color: #b42332;
          font-size: 13px;
        }

        .ft-signup-back {
          width: 100%;
          padding: 14px;
          margin-top: 10px;
          border: 1px solid #ded2f8;
          border-radius: 13px;
          background: #fff;
          color: #7738ed;
          font-weight: 750;
          cursor: pointer;
        }

        .ft-signup-back:hover {
          background: #f5f0ff;
        }

        .ft-bmi {
          padding: 23px;
          margin: 20px 0;
          border: 1px solid #ded2f8;
          border-radius: 22px;
          background: #f7f3ff;
          text-align: center;
        }

        .ft-bmi-label {
          color: #7738ed;
          font-size: 11px;
          font-weight: 850;
          letter-spacing: 1.3px;
        }

        .ft-bmi strong {
          display: block;
          margin: 8px 0;
          color: #7738ed;
          font-size: 52px;
          letter-spacing: -2px;
        }

        .ft-bmi p {
          color: #718096;
          font-size: 12px;
          line-height: 1.7;
        }

        .ft-summary {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .ft-summary div {
          min-width: 0;
          padding: 13px;
          border: 1px solid #e1e5ef;
          border-radius: 14px;
          background: #faf9fe;
          overflow-wrap: anywhere;
        }

        .ft-summary small {
          display: block;
          margin-bottom: 7px;
          color: #718096;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .ft-summary strong {
          color: #172b4d;
          font-size: 13px;
        }

        @media (max-width: 780px) {
          .ft-signup {
            padding: 14px;
            align-items: flex-start;
          }

          .ft-signup-card {
            max-width: 560px;
            grid-template-columns: 1fr;
            border-radius: 24px;
          }

          .ft-signup-side {
            min-height: 340px;
            padding: 24px;
            background-position: center 42%;
          }

          .ft-signup-message {
            margin: 28px 0 12px;
          }

          .ft-signup-side h2 {
            font-size: 29px;
          }

          .ft-signup-features {
            gap: 12px;
            margin-top: 20px;
          }

          .ft-signup-footer {
            display: none;
          }

          .ft-signup-main {
            padding: 28px 23px;
          }
        }

        @media (max-width: 440px) {
          .ft-signup {
            padding: 8px;
          }

          .ft-signup-fields,
          .ft-summary {
            grid-template-columns: 1fr;
          }

          .ft-signup-main {
            padding: 24px 17px;
          }

          .ft-signup-main h1 {
            font-size: 25px;
          }

          .ft-goal {
            gap: 10px;
            padding: 9px;
          }

          .ft-goal-icon {
            width: 46px;
            height: 46px;
            flex-basis: 46px;
          }
        }
      `}</style>

      {/* LEFT SIDE */}
      <aside className="ft-signup-side">
        <div className="ft-signup-brand">
          <div className="ft-signup-logo">💪</div>

          <div>
            <div className="ft-signup-brand-name">FitTrack</div>

            <div className="ft-signup-brand-caption">
              FITNESS COMPANION
            </div>
          </div>
        </div>

        <div className="ft-signup-message">
          <div className="ft-signup-kicker">
            YOUR JOURNEY STARTS HERE
          </div>

          <h2>
            Stronger every day.
            <br />
            <span>Better every you.</span>
          </h2>

          <p>
            Build healthy habits, discover workouts, and track your activity
            as you move towards a healthier you.
          </p>

          <div className="ft-signup-features">
            <div className="ft-signup-feature">
              <div className="ft-signup-feature-icon">👣</div>

              <div>
                <strong>Track your activity</strong>
                <small>Keep an eye on steps and calories.</small>
              </div>
            </div>

            <div className="ft-signup-feature">
              <div className="ft-signup-feature-icon">🏋️</div>

              <div>
                <strong>Find your workout</strong>
                <small>Explore routines for your fitness level.</small>
              </div>
            </div>

            <div className="ft-signup-feature">
              <div className="ft-signup-feature-icon">📈</div>

              <div>
                <strong>Celebrate your progress</strong>
                <small>Stay motivated as you reach your goals.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="ft-signup-footer">
          FITNESS · CONSISTENCY · PROGRESS
        </div>
      </aside>

      {/* RIGHT SIDE */}
      <main className="ft-signup-main">
        <div className="ft-signup-top">
          <span>LET'S BUILD YOUR ROUTINE</span>

          <span>
            STEP {step} OF 4 · {step * 25}%
          </span>
        </div>

        <div className="ft-signup-track">
          <div style={{ width: `${step * 25}%` }} />
        </div>

        <h1>{titles[step - 1]}</h1>

        <p className="ft-signup-subtitle">
          {subtitles[step - 1]}
        </p>

        {/* STEPS 1, 2 AND 3 */}
        {step < 4 && (
          <form onSubmit={nextStep}>
            {/* STEP 1: ACCOUNT DETAILS */}
            {step === 1 && (
              <>
                <div style={fieldStyle}>
                  <label
                    style={labelStyle}
                    htmlFor="signup-name"
                  >
                    Full name
                  </label>

                  <input
                    id="signup-name"
                    style={inputStyle}
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div style={fieldStyle}>
                  <label
                    style={labelStyle}
                    htmlFor="signup-email"
                  >
                    Email address
                  </label>

                  <input
                    id="signup-email"
                    style={inputStyle}
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={update}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="ft-signup-fields">
                  <div style={fieldStyle}>
                    <label
                      style={labelStyle}
                      htmlFor="signup-password"
                    >
                      Password
                    </label>

                    <input
                      id="signup-password"
                      style={inputStyle}
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={update}
                      minLength={6}
                      placeholder="At least 6 characters"
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label
                      style={labelStyle}
                      htmlFor="signup-confirm"
                    >
                      Confirm password
                    </label>

                    <input
                      id="signup-confirm"
                      style={inputStyle}
                      name="confirmPassword"
                      type="password"
                      value={form.confirmPassword}
                      onChange={update}
                      placeholder="Repeat password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* STEP 2: BODY DETAILS */}
            {step === 2 && (
              <>
                <div style={fieldStyle}>
                  <label
                    style={labelStyle}
                    htmlFor="signup-age"
                  >
                    Age
                  </label>

                  <input
                    id="signup-age"
                    style={inputStyle}
                    name="age"
                    type="number"
                    min="1"
                    max="120"
                    value={form.age}
                    onChange={update}
                    placeholder="Age in years"
                    required
                  />
                </div>

                <div className="ft-signup-fields">
                  <div style={fieldStyle}>
                    <label
                      style={labelStyle}
                      htmlFor="signup-height"
                    >
                      Height (cm)
                    </label>

                    <input
                      id="signup-height"
                      style={inputStyle}
                      name="height"
                      type="number"
                      min="50"
                      max="260"
                      step="0.1"
                      value={form.height}
                      onChange={update}
                      placeholder="e.g. 165"
                      required
                    />
                  </div>

                  <div style={fieldStyle}>
                    <label
                      style={labelStyle}
                      htmlFor="signup-weight"
                    >
                      Weight (kg)
                    </label>

                    <input
                      id="signup-weight"
                      style={inputStyle}
                      name="weight"
                      type="number"
                      min="10"
                      max="500"
                      step="0.1"
                      value={form.weight}
                      onChange={update}
                      placeholder="e.g. 60"
                      required
                    />
                  </div>
                </div>

                <p className="ft-signup-note">
                  BMI is a general screening measure, not a medical diagnosis.
                  For users under 18, BMI is interpreted differently.
                </p>
              </>
            )}

            {/* STEP 3: FITNESS GOAL */}
            {step === 3 && (
              <>
                <label style={labelStyle}>
                  Choose your main motivation
                </label>

                <p className="ft-signup-note">
                  Select the goal that feels most like you.
                </p>

                {goals.map((goal) => (
                  <label
                    className="ft-goal"
                    key={goal.title}
                  >
                    <input
                      type="radio"
                      name="goal"
                      value={goal.title}
                      checked={form.goal === goal.title}
                      onChange={update}
                    />

                    <span className="ft-goal-icon">
                      {goal.icon}
                    </span>

                    <span className="ft-goal-copy">
                      <strong>{goal.title}</strong>
                      <small>{goal.description}</small>
                    </span>

                    <span className="ft-goal-check">
                      {form.goal === goal.title ? "✓" : "○"}
                    </span>
                  </label>
                ))}
              </>
            )}

            {error && (
              <div className="ft-signup-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              style={primaryStyle}
            >
              {step === 3
                ? "Continue to BMI →"
                : "Continue →"}
            </button>

            <button
              type="button"
              className="ft-signup-back"
              onClick={() =>
                step === 1
                  ? navigate("/login")
                  : setStep(step - 1)
              }
            >
              {step === 1
                ? "Back to Login"
                : "← Go Back"}
            </button>
          </form>
        )}

        {/* STEP 4: BMI SUMMARY AND MYSQL REGISTRATION */}
        {step === 4 && (
          <>
            <div className="ft-bmi">
              <span className="ft-bmi-label">
                YOUR BODY MASS INDEX
              </span>

              <strong>{bmi.toFixed(1)}</strong>

              <b>{bmiCategory}</b>

              <p>
                BMI is an approximate screening measure and does not directly
                measure body fat or determine individual health.
              </p>
            </div>

            <div className="ft-summary">
              <div>
                <small>NAME</small>
                <strong>{form.name}</strong>
              </div>

              <div>
                <small>AGE</small>
                <strong>{form.age} years</strong>
              </div>

              <div>
                <small>HEIGHT</small>
                <strong>{form.height} cm</strong>
              </div>

              <div>
                <small>WEIGHT</small>
                <strong>{form.weight} kg</strong>
              </div>

              <div>
                <small>FITNESS GOAL</small>
                <strong>{form.goal}</strong>
              </div>
            </div>

            {/* Registration error */}
            {error && (
              <div className="ft-signup-error" role="alert">
                {error}
              </div>
            )}

            {/* Create account button */}
            <button
              type="button"
              style={{
                ...primaryStyle,
                opacity: isSaving ? 0.7 : 1,
                cursor: isSaving ? "not-allowed" : "pointer",
              }}
              onClick={saveProfile}
              disabled={isSaving}
            >
              {isSaving
                ? "Creating Account..."
                : "Create Account & Open Dashboard →"}
            </button>

            <button
              type="button"
              className="ft-signup-back"
              onClick={() => {
                setError("");
                setStep(3);
              }}
              disabled={isSaving}
            >
              ← Edit My Details
            </button>
          </>
        )}
      </main>
    </div>
  );
}

export default CreateProfile;
