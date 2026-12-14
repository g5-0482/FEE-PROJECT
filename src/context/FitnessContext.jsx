
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

const FitnessContext = createContext(null);

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const defaultFitnessData = {
  steps: 0,
  calories: 0,
  workoutMinutes: 0,
  water: 0,
  workoutCount: 0,
};

const defaultDailyData = {
  steps: 0,
  calories: 0,
  workoutMinutes: 0,
  water: 0,
  workoutCount: 0,
};

function getCurrentUserKey() {
  try {
    const profile = JSON.parse(
      localStorage.getItem("userProfile") || "{}"
    );

    const email = String(profile.email || "")
      .trim()
      .toLowerCase();

    return email ? encodeURIComponent(email) : "guest";
  } catch {
    return "guest";
  }
}

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    if (
      parsed === null ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      return fallback;
    }

    return {
      ...fallback,
      ...parsed,
    };
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return fallback;
  }
}

export function FitnessProvider({ children }) {
  const userKey = getCurrentUserKey();

  const FITNESS_STORAGE_KEY = `fitnessData_${userKey}`;
  const WEEKLY_STORAGE_KEY = `weeklyData_${userKey}`;

  const [fitnessData, setFitnessDataState] = useState(() =>
    readStorage(FITNESS_STORAGE_KEY, defaultFitnessData)
  );

  const [weeklyData, setWeeklyData] = useState(() =>
    readStorage(WEEKLY_STORAGE_KEY, {})
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Prevent database saving before today's data is loaded.
  const [dbLoaded, setDbLoaded] = useState(false);

  // Get the logged-in user's ID.
  const getUserId = () => {
    try {
      const profile = JSON.parse(
        localStorage.getItem("userProfile") || "{}"
      );

      return profile.userId;
    } catch {
      return null;
    }
  };

  // Save fitness data in localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(
        FITNESS_STORAGE_KEY,
        JSON.stringify(fitnessData)
      );
    } catch (error) {
      console.error("Fitness data saving failed:", error);
      setError("Unable to save fitness data.");
    }
  }, [fitnessData, FITNESS_STORAGE_KEY]);

  // Save weekly data in localStorage.
  useEffect(() => {
    try {
      localStorage.setItem(
        WEEKLY_STORAGE_KEY,
        JSON.stringify(weeklyData)
      );
    } catch (error) {
      console.error("Weekly data saving failed:", error);
      setError("Unable to save weekly activity.");
    }
  }, [weeklyData, WEEKLY_STORAGE_KEY]);

  // Load today's activity from MySQL.
  useEffect(() => {
    let cancelled = false;

    const loadDailyActivity = async () => {
      const userId = getUserId();

      if (!userId) {
        setDbLoaded(true);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/activity/${userId}?date=${getToday()}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to load daily activity."
          );
        }

        if (cancelled) return;

        if (result.activity) {
          const activity = result.activity;

          const dailyValues = {
            steps: Number(activity.steps) || 0,
            calories: Number(activity.calories_burned) || 0,
            workoutMinutes:
              Number(activity.workout_minutes) || 0,
          };

          setFitnessDataState((previous) => ({
            ...previous,
            ...dailyValues,
          }));

          setWeeklyData((previous) => ({
            ...previous,
            [getToday()]: {
              ...defaultDailyData,
              ...(previous[getToday()] || {}),
              ...dailyValues,
            },
          }));
        }

      } catch (error) {
        console.error("Activity loading failed:", error);
        setError(error.message);
      } finally {
        if (!cancelled) {
          setDbLoaded(true);
        }
      }
    };

    loadDailyActivity();

    return () => {
      cancelled = true;
    };
  }, []);

  // Save today's activity to MySQL.
  // Debouncing prevents a database request every walking second.
  useEffect(() => {
    if (!dbLoaded) return;

    const userId = getUserId();

    if (!userId) return;

    const saveTimer = setTimeout(async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/activity/${userId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              activityDate: getToday(),
              steps: fitnessData.steps,
              calories: fitnessData.calories,
              workoutMinutes: fitnessData.workoutMinutes,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Unable to save daily activity."
          );
        }

        setError(null);

      } catch (error) {
        console.error("Activity saving failed:", error);
        setError(error.message);
      }
    }, 1500);

    return () => clearTimeout(saveTimer);
  }, [
    fitnessData.steps,
    fitnessData.calories,
    fitnessData.workoutMinutes,
    dbLoaded,
  ]);

  // Replace or update fitness data.
  const setFitnessData = useCallback((update) => {
    setFitnessDataState((previous) => {
      const updated =
        typeof update === "function"
          ? update(previous)
          : update;

      return {
        ...defaultFitnessData,
        ...updated,
      };
    });

    setError(null);
  }, []);

  // Update an individual fitness statistic.
  const updateFitness = useCallback((type, amount) => {
    const validTypes = Object.keys(defaultFitnessData);

    if (!validTypes.includes(type)) {
      setError(`Invalid fitness category: ${type}`);
      return;
    }

    const safeAmount = Number(amount);

    if (!Number.isFinite(safeAmount)) {
      setError("Please enter a valid number.");
      return;
    }

    setFitnessDataState((previous) => ({
      ...previous,
      [type]: Number(previous[type] || 0) + safeAmount,
    }));

    setWeeklyData((previous) => {
      const today = getToday();

      const todayData = {
        ...defaultDailyData,
        ...(previous[today] || {}),
      };

      return {
        ...previous,
        [today]: {
          ...todayData,
          [type]: Number(todayData[type] || 0) + safeAmount,
        },
      };
    });

    setError(null);
  }, []);

  // Complete a workout.
  const completeWorkout = useCallback(
    ({ minutes = 0, calories = 0 } = {}) => {
      const safeMinutes = Math.max(0, Number(minutes) || 0);
      const safeCalories = Math.max(0, Number(calories) || 0);

      setFitnessDataState((previous) => ({
        ...previous,
        workoutMinutes:
          Number(previous.workoutMinutes || 0) + safeMinutes,
        calories:
          Number(previous.calories || 0) + safeCalories,
        workoutCount:
          Number(previous.workoutCount || 0) + 1,
      }));

      setWeeklyData((previous) => {
        const today = getToday();

        const todayData = {
          ...defaultDailyData,
          ...(previous[today] || {}),
        };

        return {
          ...previous,
          [today]: {
            ...todayData,
            workoutMinutes:
              Number(todayData.workoutMinutes || 0) +
              safeMinutes,
            calories:
              Number(todayData.calories || 0) + safeCalories,
            workoutCount:
              Number(todayData.workoutCount || 0) + 1,
          },
        };
      });

      setError(null);
    },
    []
  );

  // Reload data from localStorage.
  const refreshFitnessData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const savedFitness = readStorage(
        FITNESS_STORAGE_KEY,
        defaultFitnessData
      );

      const savedWeekly = readStorage(
        WEEKLY_STORAGE_KEY,
        {}
      );

      setFitnessDataState(savedFitness);
      setWeeklyData(savedWeekly);

    } catch (error) {
      console.error("Unable to refresh fitness data:", error);
      setError("Unable to load fitness data.");
    } finally {
      setIsLoading(false);
    }
  }, [FITNESS_STORAGE_KEY, WEEKLY_STORAGE_KEY]);

  // Reset current user's fitness data.
  const resetFitnessData = useCallback(() => {
    setFitnessDataState({ ...defaultFitnessData });
    setWeeklyData({});
    setError(null);
  }, []);

  return (
    <FitnessContext.Provider
      value={{
        fitnessData,
        setFitnessData,
        weeklyData,
        updateFitness,
        completeWorkout,
        refreshFitnessData,
        resetFitnessData,
        isLoading,
        error,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const context = useContext(FitnessContext);

  if (!context) {
    throw new Error(
      "useFitness must be used inside FitnessProvider"
    );
  }

  return context;
}
