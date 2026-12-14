import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useFitness } from "../context/FitnessContext";
import "./Dashboard.css";

const workoutImages = {
  hiit: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700",
  abs: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=700",
  yoga: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=700",
  strength: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=700",
  nutrition: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700",
  running: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=700",
};

const bodyAreas = [
  { name: "Legs", icon: "🦵" },
  { name: "Arms", icon: "💪" },
  { name: "Core", icon: "🎯" },
  { name: "Back", icon: "🏋️" },
];

const categories = [
  { name: "HIIT", icon: "🏋️" },
  { name: "Yoga", icon: "🧘" },
  { name: "Cardio", icon: "🏃" },
  { name: "Strength", icon: "💪" },
];

const meals = [
  { name: "Breakfast", food: "Oats & Berries Bowl", calories: 320, icon: "🥣" },
  { name: "Lunch", food: "Grilled Chicken Salad", calories: 410, icon: "🥗" },
  { name: "Dinner", food: "Veggie Stir Fry", calories: 350, icon: "🍲" },
];

const weeklyCalories = [220, 310, 380, 340, 180, 290, 360];

const workoutPlan = [
  {
    id: "strength",
    time: "08:00 AM",
    name: "Strength Training",
    duration: 40,
    level: "Intermediate",
    calories: 300,
  },
  {
    id: "yoga",
    time: "10:00 AM",
    name: "Yoga Session",
    duration: 25,
    level: "Beginner",
    calories: 150,
  },
  {
    id: "running",
    time: "06:00 PM",
    name: "Running",
    duration: 30,
    level: "Beginner",
    calories: 250,
  },
];

function getLocalDateKey() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function Dashboard() {
  const {
    fitnessData,
    updateFitness,
    completeWorkout,
  } = useFitness();

  const [userProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("userProfile")) || {};
    } catch {
      return {};
    }
  });

  const name = userProfile.name || "Avni";

  // Separate workout completion data for each user.
  const completionStorageKey = `fittrackCompletedPlans_${
    userProfile.email?.trim().toLowerCase() || "guest"
  }`;

  const [completedPlans, setCompletedPlans] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(completionStorageKey) || "{}"
      );

      return saved && typeof saved === "object" && !Array.isArray(saved)
        ? saved
        : {};
    } catch {
      return {};
    }
  });

  // Save completed workout plans.
  useEffect(() => {
    localStorage.setItem(
      completionStorageKey,
      JSON.stringify(completedPlans)
    );
  }, [completedPlans, completionStorageKey]);

  const todayKey = getLocalDateKey();

  const todaysCompletedPlans = completedPlans[todayKey] || [];

  // Mark a scheduled workout as completed.
  const markWorkoutComplete = (workout) => {
    if (todaysCompletedPlans.includes(workout.id)) {
      return;
    }

    completeWorkout({
      minutes: workout.duration,
      calories: workout.calories,
    });

    setCompletedPlans((previous) => ({
      ...previous,
      [todayKey]: [
        ...(previous[todayKey] || []),
        workout.id,
      ],
    }));
  };

  // Walking tracker.
  const [walking, setWalking] = useState(false);
  const [sessionSteps, setSessionSteps] = useState(0);

  useEffect(() => {
    if (!walking) return;

    const interval = setInterval(() => {
      updateFitness("steps", 1);
      updateFitness("calories", 0.04);
      setSessionSteps((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [walking, updateFitness]);

  const startWalking = () => {
    if (walking) {
      setWalking(false);
      setSessionSteps(0);
    } else {
      setSessionSteps(0);
      setWalking(true);
    }
  };

  // Date and greeting.
  const date = new Date();

  const day = date.toLocaleDateString("en-IN", {
    weekday: "long",
  });

  const month = date.toLocaleDateString("en-IN", {
    month: "short",
  });

  const greeting =
    date.getHours() < 12
      ? "Good morning"
      : date.getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  // Dashboard calculations.
  const progress = Math.min(
    (fitnessData.calories / 500) * 100,
    100
  );

  const totalCalories = Math.round(fitnessData.calories);
  const totalWorkouts = fitnessData.workoutCount || 0;

  const completedCount = todaysCompletedPlans.length;

  return (
    <div className="ft-dashboard">

      {/* TOP GREETING */}

      <section className="ft-welcome">

        <div className="ft-welcome-text">
          <h1>
            {greeting}, <span>{name}!</span> 👋
          </h1>

          <p>Let's crush your fitness goals today!</p>
        </div>

        <div className="ft-date-box">
          <strong>{date.getDate()}</strong>

          <div>
            <b>{month}</b>
            <span>{day}</span>
          </div>
        </div>

        <Link to="/workouts" className="ft-start-main">
          Start my Workout <span>→</span>
        </Link>

      </section>

      {/* FOUR COLUMN DASHBOARD */}

      <div className="ft-dashboard-grid">

        {/* COLUMN 1 */}

        <div className="ft-column">

          {/* SUGGESTED WORKOUTS */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>🏋️ Suggested Workouts</h3>
              <Link to="/workouts">See All →</Link>
            </div>

            <Link to="/workouts" className="ft-suggested-card">

              <img
                src={workoutImages.hiit}
                alt="HIIT workout"
              />

              <div>
                <h4>Full Body HIIT Workout</h4>
                <p>Burn calories & build stamina</p>
              </div>

              <span>›</span>

            </Link>

          </section>

          {/* BODY AREA */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>Browse by Body Area</h3>
              <Link to="/workouts">See All →</Link>
            </div>

            <div className="ft-body-grid">

              {bodyAreas.map((area) => (
                <div
                  className="ft-body-item"
                  key={area.name}
                  aria-disabled="true"
                >
                  <div>{area.icon}</div>
                  <span>{area.name}</span>
                </div>
              ))}

            </div>

          </section>

          {/* MY WORKOUT PLAN - FUNCTIONAL */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>📅 My Workout Plan</h3>

              <span className="ft-plan-progress">
                {completedCount}/{workoutPlan.length} Completed
              </span>
            </div>

            <div className="ft-schedule">

              {workoutPlan.map((workout) => {
                const isCompleted =
                  todaysCompletedPlans.includes(workout.id);

                return (
                  <div
                    className={`ft-schedule-item ${
                      isCompleted ? "workout-completed" : ""
                    }`}
                    key={workout.id}
                  >

                    <span className="ft-timeline-dot" />

                    <time>{workout.time}</time>

                    <div className="ft-schedule-info">

                      <b>{workout.name}</b>

                      <p>
                        {workout.duration} min • {workout.level}
                      </p>

                      <small>
                        🔥 {workout.calories} kcal
                      </small>

                      <div className="ft-plan-actions">

                        <Link to="/workouts">
                          Start Workout →
                        </Link>

                        <button
                          type="button"
                          disabled={isCompleted}
                          onClick={() =>
                            markWorkoutComplete(workout)
                          }
                        >
                          {isCompleted
                            ? "✓ Completed"
                            : "Mark Complete"}
                        </button>

                      </div>

                    </div>

                    <span
                      className={
                        isCompleted
                          ? "ft-check"
                          : "ft-empty-check"
                      }
                    >
                      {isCompleted ? "✓" : ""}
                    </span>

                  </div>
                );
              })}

            </div>

          </section>

          {/* ACTIVE BANNER */}

          <Link to="/workouts" className="ft-active-banner">

            <img
              src={workoutImages.running}
              alt="Running"
            />

            <div>
              <h2>Stay Active</h2>
              <h2>Stay Healthy</h2>
            </div>

            <span>›</span>

          </Link>

        </div>

        {/* COLUMN 2 */}

        <div className="ft-column">

          {/* TRENDING WORKOUTS */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>🔥 Trending Workouts</h3>
              <Link to="/workouts">See All →</Link>
            </div>

            <div className="ft-trending-card">

              <img
                src={workoutImages.abs}
                alt="Trending workout"
              />

              <div className="ft-image-overlay" />

              <div className="ft-trending-content">

                <span className="ft-level">Beginner</span>

                <h2>Abs Blast Workout</h2>

                <p>6 Exercises • 15 Min</p>

                <Link
                  to="/workouts"
                  className="ft-purple-button"
                >
                  Start Workout →
                </Link>

                <div className="ft-workout-meta">
                  <span>🔥 150 kcal</span>
                  <span>▥ Beginner</span>
                </div>

              </div>

            </div>

          </section>

          {/* FEATURED WORKOUT */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>👑 Featured Workout</h3>
            </div>

            <div className="ft-featured-card">

              <img
                src={workoutImages.yoga}
                alt="Featured workout"
              />

              <div className="ft-featured-overlay">

                <span>Intermediate</span>

                <h3>Total Body Workout</h3>

                <p>30 Min • Intermediate</p>

                <b>🔥 300 kcal</b>

              </div>

            </div>

          </section>

          {/* NUTRITION BANNER */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>🍎 Nutrition Section</h3>
            </div>

            <div className="ft-nutrition-banner">

              <img
                src={workoutImages.nutrition}
                alt="Healthy food"
              />

              <div>
                <h3>Nutrition Tracker</h3>

                <p>Track your meals & stay on track!</p>

                <Link
                  to="/nutrition"
                  className="ft-purple-button"
                >
                  Log Food →
                </Link>
              </div>

            </div>

          </section>

        </div>

        {/* COLUMN 3 */}

        <div className="ft-column">

          {/* CATEGORIES */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>Workout Category</h3>
              <Link to="/workouts">See All →</Link>
            </div>

            <div className="ft-category-grid">

              {categories.map((category) => (
                <Link
                  to="/workouts"
                  className="ft-category-item"
                  key={category.name}
                >
                  <div>{category.icon}</div>
                  <span>{category.name}</span>
                </Link>
              ))}

            </div>

          </section>

          {/* FOCUS ON BODY */}

          <section className="ft-card ft-focus-card">

            <div className="ft-card-heading">
              <h3>Focus on Your Body</h3>
            </div>

            <div className="ft-focus-image">

              <img
                src={workoutImages.strength}
                alt="Strength training"
              />

              <div className="ft-focus-content">

                <span>Build Muscle</span>

                <h2>Upper Body Workout</h2>

                <p>Get stronger, faster!</p>

                <Link
                  to="/workouts"
                  className="ft-purple-button"
                >
                  Start Now →
                </Link>

              </div>

            </div>

          </section>

          {/* ACTIVITY PROGRESS */}

          <section className="ft-card ft-activity-card">

            <div className="ft-card-heading">
              <h3>💪 Today's Activity</h3>
            </div>

            <div className="ft-activity-stat">

              <div>
                <span>Steps</span>

                <strong>
                  {Number(fitnessData.steps || 0).toLocaleString()}
                </strong>
              </div>

              <button
                type="button"
                onClick={startWalking}
              >
                {walking ? "Stop Walking" : "Start Walking"}
              </button>

            </div>

            {walking && (
              <p className="ft-walking-message">
                Walking session: {sessionSteps} steps
              </p>
            )}

            <div className="ft-activity-stat">

              <div>
                <span>Workout Minutes</span>

                <strong>
                  {fitnessData.workoutMinutes} min
                </strong>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateFitness("workoutMinutes", 10);
                  updateFitness("calories", 50);
                }}
              >
                +10 min
              </button>

            </div>

          </section>

        </div>

        {/* COLUMN 4 */}

        <div className="ft-column">

          {/* STREAK */}

          <section className="ft-card ft-streak-card">

            <div className="ft-streak-icon">🔥</div>

            <h1>3</h1>

            <h3>day streak this week!</h3>

            <div className="ft-streak-days">

              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                (item, index) => (
                  <div key={item}>
                    <span>{item}</span>

                    <b className={index < 3 ? "completed" : ""}>
                      {index < 3 ? "✓" : ""}
                    </b>
                  </div>
                )
              )}

            </div>

            <div className="ft-total-workouts">

              <strong>{totalWorkouts}</strong>

              <span>Total Workouts</span>

              <p>You're on fire! Keep going! 💪</p>

            </div>

          </section>

          {/* NUTRITION HISTORY */}

          <section className="ft-card">

            <div className="ft-card-heading">
              <h3>Nutrition History</h3>
              <Link to="/nutrition">See All →</Link>
            </div>

            <div className="ft-meal-list">

              {meals.map((meal) => (
                <div className="ft-meal-item" key={meal.name}>

                  <div className="ft-meal-icon">
                    {meal.icon}
                  </div>

                  <div>
                    <b>{meal.name}</b>
                    <p>{meal.food}</p>
                  </div>

                  <span>{meal.calories} Cal</span>

                </div>
              ))}

            </div>

          </section>

          {/* CALORIES CHART */}

          <section className="ft-card ft-calorie-card">

            <div className="ft-card-heading">
              <h3>🔥 Calories Consumed</h3>
            </div>

            <div className="ft-calorie-summary">

              <strong>{totalCalories} kcal</strong>

              <span>Target: 500 kcal</span>

            </div>

            <div className="ft-calorie-track">
              <div style={{ width: `${progress}%` }} />
            </div>

            <div className="ft-calorie-chart">

              {weeklyCalories.map((value, index) => (
                <div
                  className="ft-calorie-bar-column"
                  key={index}
                >

                  <div
                    className="ft-calorie-bar"
                    style={{
                      height: `${(value / 400) * 100}%`,
                    }}
                  />

                  <span>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]}
                  </span>

                </div>
              ))}

            </div>

          </section>

        </div>

      </div>

      {/* FOOTER */}

      <div className="ft-dashboard-footer">
        Every workout counts. Keep moving, {name}! 💜
      </div>

    </div>
  );
}

export default Dashboard;