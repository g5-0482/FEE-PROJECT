
import { useEffect, useMemo, useState } from "react";
import { useFitness } from "../context/FitnessContext";

const API_URL = "http://localhost:5000/api/nutrition";

const FOOD_STORAGE_KEY = "fittrackCustomFoods";
const LOG_STORAGE_KEY = "nutritionFoodLog";
const GOAL_STORAGE_KEY = "fittrackNutritionGoals";
const WATER_GOAL_KEY = "fittrackWaterGoal";
const GLASS_ML = 250;

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("userProfile") || "{}");
  } catch {
    return {};
  }
}

function getUserKey(baseKey) {
  const profile = getUser();
  const email = profile.email?.trim().toLowerCase();
  return `${baseKey}_${email || "guest"}`;
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

const defaultGoals = {
  calories: 2000,
  protein: 100,
  carbs: 250,
  fat: 65,
};

const dietPlans = [
  {
    id: "vegetarian",
    title: "Vegetarian Balance",
    category: "VEGETARIAN",
    description: "Dal, paneer, vegetables, grains and balanced meals.",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=85",
    meals: [
      ["Breakfast", "Oats, milk and seasonal fruit"],
      ["Lunch", "Dal, roti, rice and vegetables"],
      ["Snack", "Roasted chana or yogurt"],
      ["Dinner", "Paneer, vegetables and roti"],
    ],
  },
  {
    id: "nonveg",
    title: "Non-Veg Balance",
    category: "NON-VEGETARIAN",
    description: "Eggs, chicken, fish and nutritious everyday meals.",
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85",
    meals: [
      ["Breakfast", "Eggs, whole-grain toast and fruit"],
      ["Lunch", "Chicken, rice and vegetables"],
      ["Snack", "Yogurt and nuts"],
      ["Dinner", "Fish or chicken with vegetables"],
    ],
  },
  {
    id: "protein",
    title: "Protein Focus",
    category: "HIGH PROTEIN",
    description: "A mix of protein-rich vegetarian and non-vegetarian foods.",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",
    meals: [
      ["Breakfast", "Eggs or paneer with oats"],
      ["Lunch", "Dal or chicken with rice"],
      ["Snack", "Greek yogurt or roasted chickpeas"],
      ["Dinner", "Tofu, paneer or fish with vegetables"],
    ],
  },
];

function NutritionTracker() {
  const { setFitnessData } = useFitness();

  const user = getUser();
  const userId = user.userId;

  const [selectedDate, setSelectedDate] = useState(today);

  const [customFoods, setCustomFoods] = useState(() => {
    const saved = readStorage(getUserKey(FOOD_STORAGE_KEY), []);
    return Array.isArray(saved) ? saved : [];
  });

  const [foodLog, setFoodLog] = useState(() => {
    const saved = readStorage(getUserKey(LOG_STORAGE_KEY), []);
    return Array.isArray(saved) ? saved : [];
  });

  const [goals, setGoals] = useState(() => ({
    ...defaultGoals,
    ...readStorage(getUserKey(GOAL_STORAGE_KEY), {}),
  }));

  const [waterLog, setWaterLog] = useState(() => {
    const saved = readStorage(getUserKey("fittrackWaterIntake"), {});
    return saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {};
  });

  const [waterGoal, setWaterGoal] = useState(() => {
    const saved = Number(readStorage(getUserKey(WATER_GOAL_KEY), 8));
    return Number.isFinite(saved) && saved >= 1 && saved <= 30 ? saved : 8;
  });

  const [customWater, setCustomWater] = useState("500");

  const [foodForm, setFoodForm] = useState({
    name: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });

  const [editingFoodId, setEditingFoodId] = useState(null);
  const [selectedFoodId, setSelectedFoodId] = useState("");
  const [quantity, setQuantity] = useState("100");
  const [mealType, setMealType] = useState("Breakfast");
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [activePlan, setActivePlan] = useState(0);
  const [showGoals, setShowGoals] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [goalsLoaded, setGoalsLoaded] = useState(false);

  // Helper to send requests to the backend.
  const apiRequest = async (url, options = {}) => {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong. Please try again.");
    }

    return data;
  };

  const formatDatabaseDate = (value) => {
    if (!value) return selectedDate;

    if (typeof value === "string") {
      return value.slice(0, 10);
    }

    if (value instanceof Date) {
      return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
    }

    return String(value).slice(0, 10);
  };

  const mapDatabaseFood = (food) => ({
    id: String(food.food_id),
    dbFoodId: Number(food.food_id),
    name: food.food_name,
    calories: Number(food.calories),
    protein: Number(food.protein),
    carbs: Number(food.carbohydrates),
    fat: Number(food.fats),
  });

  const mapDatabaseLog = (entry) => ({
    id: String(entry.nutrition_id),
    dbLogId: Number(entry.nutrition_id),
    foodId: entry.food_id ? String(entry.food_id) : "",
    name: entry.food_name,
    date: formatDatabaseDate(entry.log_date),
    quantity: Number(entry.quantity),
    mealType: entry.meal_type || "Breakfast",
    calories: Number(entry.calories),
    protein: Number(entry.protein),
    carbs: Number(entry.carbohydrates),
    fat: Number(entry.fats),
  });

  const mapDatabaseWater = (entry) => ({
    id: String(entry.water_id),
    dbWaterId: Number(entry.water_id),
    ml: Number(entry.amount_ml),
  });

  // Load custom foods from MySQL.
  // Old localStorage foods are imported once if they are missing in MySQL.
  useEffect(() => {
    if (!userId) {
      setMessage("Please log in again to access your nutrition data.");
      setLoading(false);
      return;
    }

    const loadFoods = async () => {
      try {
        const localFoods = readStorage(getUserKey(FOOD_STORAGE_KEY), []);

        let data = await apiRequest(`/foods/${userId}`);
        let databaseFoods = data.foods || [];

        for (const food of localFoods) {
          const alreadyExists = databaseFoods.some(
            (item) =>
              item.food_name?.toLowerCase() === food.name?.toLowerCase()
          );

          if (!alreadyExists) {
            try {
              await apiRequest("/foods", {
                method: "POST",
                body: JSON.stringify({
                  userId,
                  name: food.name,
                  calories: food.calories,
                  protein: food.protein,
                  carbs: food.carbs,
                  fat: food.fat,
                }),
              });
            } catch (error) {
              console.error("Food import skipped:", error.message);
            }
          }
        }

        data = await apiRequest(`/foods/${userId}`);
        databaseFoods = data.foods || [];

        setCustomFoods(databaseFoods.map(mapDatabaseFood));
      } catch (error) {
        setMessage(`Unable to load foods: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadFoods();
  }, [userId]);

  // Load food logs and water entries whenever the selected date changes.
  useEffect(() => {
    if (!userId) return;

    const loadDailyData = async () => {
      try {
        const [logData, waterData] = await Promise.all([
          apiRequest(`/logs/${userId}?date=${selectedDate}`),
          apiRequest(`/water/${userId}?date=${selectedDate}`),
        ]);

        const logs = (logData.logs || []).map(mapDatabaseLog);
        const waterEntries = (waterData.water || []).map(mapDatabaseWater);

        setFoodLog((previous) => [
          ...previous.filter((entry) => entry.date !== selectedDate),
          ...logs,
        ]);

        setWaterLog((previous) => ({
          ...previous,
          [selectedDate]: waterEntries,
        }));
      } catch (error) {
        setMessage(`Unable to load daily records: ${error.message}`);
      }
    };

    loadDailyData();
  }, [userId, selectedDate]);

  // Load nutrition goals from MySQL.
  useEffect(() => {
    if (!userId) return;

    const loadGoals = async () => {
      try {
        const data = await apiRequest(`/goals/${userId}`);
        const savedGoals = { ...defaultGoals };

        (data.goals || []).forEach((goal) => {
          const key = String(goal.goal_type).toLowerCase();

          if (Object.prototype.hasOwnProperty.call(savedGoals, key)) {
            savedGoals[key] = Number(goal.target_value);
          }
        });

        setGoals(savedGoals);
      } catch (error) {
        setMessage(`Unable to load goals: ${error.message}`);
      } finally {
        setGoalsLoaded(true);
      }
    };

    loadGoals();
  }, [userId]);

  // Save changed nutrition goals to MySQL.
  useEffect(() => {
    if (!userId || !goalsLoaded) return;

    const saveGoals = async () => {
      try {
        await apiRequest(`/goals/${userId}`, {
          method: "PUT",
          body: JSON.stringify({
            calories: Number(goals.calories),
            protein: Number(goals.protein),
            carbs: Number(goals.carbs),
            fat: Number(goals.fat),
          }),
        });

        localStorage.setItem(
          getUserKey(GOAL_STORAGE_KEY),
          JSON.stringify(goals)
        );
      } catch (error) {
        setMessage(`Unable to save goals: ${error.message}`);
      }
    };

    const timer = setTimeout(saveGoals, 500);
    return () => clearTimeout(timer);
  }, [goals, goalsLoaded, userId]);

  // Water goal is stored locally. Water entries themselves are stored in MySQL.
  useEffect(() => {
    localStorage.setItem(getUserKey(WATER_GOAL_KEY), JSON.stringify(waterGoal));
  }, [waterGoal]);

  // Keep local copies as a backup.
  useEffect(() => {
    localStorage.setItem(
      getUserKey(FOOD_STORAGE_KEY),
      JSON.stringify(customFoods)
    );
  }, [customFoods]);

  useEffect(() => {
    localStorage.setItem(
      getUserKey(LOG_STORAGE_KEY),
      JSON.stringify(foodLog)
    );
  }, [foodLog]);

  useEffect(() => {
    localStorage.setItem(
      getUserKey("fittrackWaterIntake"),
      JSON.stringify(waterLog)
    );
  }, [waterLog]);

  const todaysWaterEntries = Array.isArray(waterLog[selectedDate])
    ? waterLog[selectedDate]
    : [];

  const waterTotal = todaysWaterEntries.reduce(
    (total, entry) => total + (Number(entry.ml) || 0),
    0
  );

  const glassesDrunk = Math.floor(waterTotal / GLASS_ML);

  const waterPercentage = Math.min(
    (waterTotal / (waterGoal * GLASS_ML)) * 100,
    100
  );

  const dashboardWaterTotal = (
    Array.isArray(waterLog[today()]) ? waterLog[today()] : []
  ).reduce((total, entry) => total + (Number(entry.ml) || 0), 0);

  useEffect(() => {
    setFitnessData((previous) => ({
      ...previous,
      water: Number((dashboardWaterTotal / 1000).toFixed(3)),
    }));
  }, [dashboardWaterTotal, setFitnessData]);

  const addWater = async (ml) => {
    const amount = Number(ml);

    if (!Number.isFinite(amount) || amount <= 0 || amount > 10000) {
      setMessage("Enter a valid water amount.");
      return;
    }

    try {
      const data = await apiRequest("/water", {
        method: "POST",
        body: JSON.stringify({
          userId,
          amount,
          date: selectedDate,
        }),
      });

      setWaterLog((previous) => ({
        ...previous,
        [selectedDate]: [
          ...(Array.isArray(previous[selectedDate]) ? previous[selectedDate] : []),
          {
            id: String(data.waterId),
            dbWaterId: Number(data.waterId),
            ml: amount,
          },
        ],
      }));

      setCustomWater("500");
      setMessage("Water intake saved successfully!");
    } catch (error) {
      setMessage(`Unable to save water: ${error.message}`);
    }
  };

  const removeLastWater = async () => {
    if (todaysWaterEntries.length === 0) return;

    try {
      await apiRequest("/water/last", {
        method: "DELETE",
        body: JSON.stringify({
          userId,
          date: selectedDate,
        }),
      });

      const data = await apiRequest(
        `/water/${userId}?date=${selectedDate}`
      );

      setWaterLog((previous) => ({
        ...previous,
        [selectedDate]: (data.water || []).map(mapDatabaseWater),
      }));

      setMessage("Last water entry removed.");
    } catch (error) {
      setMessage(`Unable to remove water entry: ${error.message}`);
    }
  };

  const selectedFood = customFoods.find(
    (food) => food.id === selectedFoodId
  );

  const grams = Math.max(0, Number(quantity) || 0);

  const preview = useMemo(() => {
    if (!selectedFood) {
      return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }

    const multiplier = grams / 100;

    return {
      calories: Math.round(selectedFood.calories * multiplier),
      protein: Number((selectedFood.protein * multiplier).toFixed(1)),
      carbs: Number((selectedFood.carbs * multiplier).toFixed(1)),
      fat: Number((selectedFood.fat * multiplier).toFixed(1)),
    };
  }, [selectedFood, grams]);

  const dailyLog = useMemo(
    () => foodLog.filter((entry) => entry.date === selectedDate),
    [foodLog, selectedDate]
  );

  const totals = useMemo(
    () =>
      dailyLog.reduce(
        (total, entry) => ({
          calories: total.calories + Number(entry.calories || 0),
          protein: total.protein + Number(entry.protein || 0),
          carbs: total.carbs + Number(entry.carbs || 0),
          fat: total.fat + Number(entry.fat || 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [dailyLog]
  );

  const changeFoodField = (event) => {
    const { name, value } = event.target;
    setFoodForm((previous) => ({ ...previous, [name]: value }));
  };

  const resetFoodForm = () => {
    setFoodForm({
      name: "",
      calories: "",
      protein: "",
      carbs: "",
      fat: "",
    });
    setEditingFoodId(null);
  };

  const saveCustomFood = async (event) => {
    event.preventDefault();

    const name = foodForm.name.trim();

    if (!name) {
      setMessage("Please enter a food name.");
      return;
    }

    const nutrition = {
      calories: Number(foodForm.calories),
      protein: Number(foodForm.protein),
      carbs: Number(foodForm.carbs),
      fat: Number(foodForm.fat),
    };

    if (
      Object.values(nutrition).some(
        (value) => !Number.isFinite(value) || value < 0
      )
    ) {
      setMessage("Enter valid, non-negative nutrition values.");
      return;
    }

    if (
      customFoods.some(
        (food) =>
          food.id !== editingFoodId &&
          food.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      setMessage("This food already exists. Please use a different name.");
      return;
    }

    setSaving(true);

    try {
      if (editingFoodId) {
        const food = customFoods.find((item) => item.id === editingFoodId);

        await apiRequest(`/foods/${food.dbFoodId}`, {
          method: "PUT",
          body: JSON.stringify({
            userId,
            name,
            ...nutrition,
          }),
        });

        setCustomFoods((previous) =>
          previous.map((item) =>
            item.id === editingFoodId
              ? { ...item, name, ...nutrition }
              : item
          )
        );

        setMessage("Custom food updated successfully!");
      } else {
        const data = await apiRequest("/foods", {
          method: "POST",
          body: JSON.stringify({
            userId,
            name,
            ...nutrition,
          }),
        });

        const newFood = {
          id: String(data.foodId),
          dbFoodId: Number(data.foodId),
          name,
          ...nutrition,
        };

        setCustomFoods((previous) => [...previous, newFood]);
        setMessage("Custom food saved to MySQL successfully!");
      }

      resetFoodForm();
    } catch (error) {
      setMessage(`Unable to save food: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const startEditingFood = (food) => {
    setEditingFoodId(food.id);

    setFoodForm({
      name: food.name,
      calories: String(food.calories),
      protein: String(food.protein),
      carbs: String(food.carbs),
      fat: String(food.fat),
    });

    document
      .getElementById("custom-food-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const deleteCustomFood = async (food) => {
    const inUse = foodLog.some((entry) => entry.foodId === food.id);

    const confirmed = window.confirm(
      inUse
        ? `${food.name} is used in your food log. Delete it from your food library?`
        : `Delete ${food.name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/foods/${food.dbFoodId}`, {
        method: "DELETE",
        body: JSON.stringify({ userId }),
      });

      setCustomFoods((previous) =>
        previous.filter((item) => item.id !== food.id)
      );

      if (selectedFoodId === food.id) setSelectedFoodId("");
      if (editingFoodId === food.id) resetFoodForm();

      setMessage("Custom food deleted successfully.");
    } catch (error) {
      setMessage(
        `Unable to delete food. It may already be used in saved food logs. ${error.message}`
      );
    }
  };

  const addFoodToLog = async (event) => {
    event.preventDefault();

    if (!selectedFood) {
      setMessage("Create a custom food first, then select it here.");
      return;
    }

    if (!Number.isFinite(grams) || grams <= 0) {
      setMessage("Enter a quantity greater than zero.");
      return;
    }

    const entryData = {
      userId,
      foodId: selectedFood.dbFoodId || null,
      foodName: selectedFood.name,
      quantity: grams,
      calories: preview.calories,
      protein: preview.protein,
      carbs: preview.carbs,
      fat: preview.fat,
      date: selectedDate,
      mealType,
    };

    setSaving(true);

    try {
      if (editingEntryId) {
        const existingEntry = foodLog.find(
          (item) => item.id === editingEntryId
        );

        if (existingEntry?.dbLogId) {
          await apiRequest(`/logs/${existingEntry.dbLogId}`, {
            method: "PUT",
            body: JSON.stringify(entryData),
          });

          setFoodLog((previous) =>
            previous.map((item) =>
              item.id === editingEntryId
                ? {
                    ...item,
                    ...entryData,
                    name: entryData.foodName,
                    foodId: String(entryData.foodId || ""),
                  }
                : item
            )
          );
        } else {
          const data = await apiRequest("/logs", {
            method: "POST",
            body: JSON.stringify(entryData),
          });

          setFoodLog((previous) => [
            ...previous,
            {
              ...entryData,
              id: String(data.nutritionId),
              dbLogId: Number(data.nutritionId),
              name: entryData.foodName,
              foodId: String(entryData.foodId || ""),
            },
          ]);
        }

        setMessage("Food-log entry updated successfully!");
      } else {
        const data = await apiRequest("/logs", {
          method: "POST",
          body: JSON.stringify(entryData),
        });

        setFoodLog((previous) => [
          ...previous,
          {
            ...entryData,
            id: String(data.nutritionId),
            dbLogId: Number(data.nutritionId),
            name: entryData.foodName,
            foodId: String(entryData.foodId || ""),
          },
        ]);

        setMessage("Food saved to your daily log!");
      }

      setEditingEntryId(null);
      setQuantity("100");
    } catch (error) {
      setMessage(`Unable to save food log: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const startEditingEntry = (entry) => {
    setEditingEntryId(entry.id);

    setSelectedFoodId(
      customFoods.some((food) => food.id === entry.foodId)
        ? entry.foodId
        : ""
    );

    setQuantity(String(entry.quantity));
    setMealType(entry.mealType || "Breakfast");

    document
      .getElementById("add-food-to-log")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const deleteLogEntry = async (entryId) => {
    const entry = foodLog.find((item) => item.id === entryId);
    if (!entry) return;

    try {
      if (entry.dbLogId) {
        await apiRequest(`/logs/${entry.dbLogId}`, {
          method: "DELETE",
          body: JSON.stringify({ userId }),
        });
      }

      setFoodLog((previous) =>
        previous.filter((item) => item.id !== entryId)
      );

      if (editingEntryId === entryId) setEditingEntryId(null);
      setMessage("Food-log entry removed.");
    } catch (error) {
      setMessage(`Unable to remove food log: ${error.message}`);
    }
  };

  const movePlan = (direction) => {
    setActivePlan(
      (previous) =>
        (previous + direction + dietPlans.length) % dietPlans.length
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";

    return new Date(`${dateString}T12:00:00`).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const macroCards = [
    { key: "calories", title: "Calories", icon: "🔥", unit: "kcal", color: "purple" },
    { key: "protein", title: "Protein", icon: "💪", unit: "g", color: "pink" },
    { key: "carbs", title: "Carbohydrates", icon: "🌾", unit: "g", color: "orange" },
    { key: "fat", title: "Fats", icon: "🥑", unit: "g", color: "blue" },
  ];

  return (
    <div className="nutrition-page">
      <section className="nutrition-hero">
        <div className="nutrition-hero-copy">
          <span className="nutrition-eyebrow">YOUR FOOD. YOUR GOALS.</span>
          <h1>Fuel Your Fitness 💜</h1>
          <p>
            Create your own food library, track your daily nutrition,
            and discover meal ideas that work for you.
          </p>
          <button
            type="button"
            className="nutrition-purple-btn"
            onClick={() =>
              document.getElementById("custom-food-form")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          >
            + Create Custom Food
          </button>
        </div>

        <div className="nutrition-hero-image">
          <img
            src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=85"
            alt="A colorful balanced meal with fresh vegetables"
          />
          <div className="nutrition-hero-image-label">
            <span>🥗</span>
            <div>
              <strong>Eat well, feel well</strong>
              <small>Your personal nutrition space</small>
            </div>
          </div>
        </div>
      </section>

      <section className="nutrition-date-panel nutrition-panel">
        <div className="nutrition-date-copy">
          <span>YOUR DAILY JOURNAL</span>
          <h2>{formatDate(selectedDate)}</h2>
          <p>Select a date to view or manage that day's food log.</p>
        </div>

        <label className="nutrition-date-input">
          <span>Choose date</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => {
              setSelectedDate(event.target.value);
              setEditingEntryId(null);
              setMessage("");
            }}
          />
        </label>

        <button
          type="button"
          className="nutrition-purple-btn nutrition-secondary-purple"
          onClick={() => {
            setSelectedDate(today());
            setEditingEntryId(null);
          }}
        >
          Today
        </button>
      </section>

      <section className="nutrition-macro-grid">
        {macroCards.map((macro) => {
          const goal = Number(goals[macro.key]) || 0;
          const value = totals[macro.key];
          const percentage = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;

          return (
            <article
              className={`nutrition-macro-card nutrition-macro-${macro.color}`}
              key={macro.key}
            >
              <div className="nutrition-macro-top">
                <span className="nutrition-macro-icon">{macro.icon}</span>
                <span className="nutrition-macro-label">{macro.title}</span>
              </div>
              <h3>
                {macro.key === "calories" ? Math.round(value) : value.toFixed(1)}
                <small> {macro.unit}</small>
              </h3>
              <div className="nutrition-progress-track">
                <div
                  className="nutrition-progress-fill"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="nutrition-progress-caption">
                {goal > 0
                  ? `${Math.round(percentage)}% of ${goal} ${macro.unit} goal`
                  : "Set a daily goal"}
              </span>
            </article>
          );
        })}
      </section>

      <section className="nutrition-panel nutrition-water-panel">
        <div className="nutrition-panel-heading">
          <div>
            <span className="nutrition-eyebrow">STAY HYDRATED</span>
            <h2>💧 Water Intake Tracker</h2>
            <p>Track your glasses of water for {formatDate(selectedDate)}.</p>
          </div>
        </div>

        <div className="nutrition-water-summary">
          <div className="nutrition-water-visual" aria-hidden="true">🥛</div>
          <div className="nutrition-water-progress-content">
            <div className="nutrition-water-progress-labels">
              <strong>{waterTotal.toLocaleString()} ml</strong>
              <span>
                {(waterTotal / 1000).toFixed(2)} L /{" "}
                {((waterGoal * GLASS_ML) / 1000).toFixed(2)} L goal
              </span>
            </div>

            <div
              className="nutrition-water-track"
              role="progressbar"
              aria-label="Daily water intake progress"
              aria-valuenow={Math.round(waterPercentage)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="nutrition-water-fill"
                style={{ width: `${waterPercentage}%` }}
              />
            </div>

            <p>
              🥛 {glassesDrunk} full glass{glassesDrunk === 1 ? "" : "es"} logged
            </p>

            <label className="nutrition-water-goal">
              Daily goal (glasses)
              <input
                type="number"
                min="1"
                max="30"
                value={waterGoal}
                onChange={(event) => {
                  const value = Number(event.target.value);
                  if (event.target.value !== "" && value >= 1 && value <= 30) {
                    setWaterGoal(value);
                  }
                }}
                onBlur={() => {
                  if (!Number.isFinite(Number(waterGoal)) || waterGoal < 1) {
                    setWaterGoal(8);
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="nutrition-water-actions">
          <button
            type="button"
            className="nutrition-purple-btn"
            onClick={() => addWater(GLASS_ML)}
          >
            🥛 +1 Glass <span>250 ml</span>
          </button>
          <button
            type="button"
            className="nutrition-purple-btn"
            onClick={() => addWater(GLASS_ML * 2)}
          >
            💧 +2 Glasses <span>500 ml</span>
          </button>
        </div>

        <div className="nutrition-water-custom">
          <label htmlFor="custom-water-amount">Add custom water amount (ml)</label>
          <div className="nutrition-water-custom-row">
            <input
              id="custom-water-amount"
              type="number"
              min="1"
              max="10000"
              step="50"
              value={customWater}
              onChange={(event) => setCustomWater(event.target.value)}
              placeholder="Enter ml"
            />
            <button
              type="button"
              className="nutrition-purple-btn"
              onClick={() => addWater(customWater)}
              disabled={
                !Number.isFinite(Number(customWater)) ||
                Number(customWater) <= 0 ||
                Number(customWater) > 10000
              }
            >
              + Add
            </button>
          </div>
        </div>

        <div className="nutrition-form-actions">
          <button
            type="button"
            className="nutrition-purple-btn nutrition-secondary-purple"
            onClick={removeLastWater}
            disabled={todaysWaterEntries.length === 0}
          >
            ↩ Undo Last Entry
          </button>
        </div>

        <p className="nutrition-muted">
          One glass = 250 ml. Water entries are saved separately for each selected date.
        </p>
      </section>

      <div className="nutrition-section-actions">
        <button
          type="button"
          className="nutrition-purple-btn nutrition-secondary-purple"
          onClick={() => setShowGoals((previous) => !previous)}
        >
          {showGoals ? "Hide daily goals" : "⚙ Customize daily goals"}
        </button>
      </div>

      {showGoals && (
        <section className="nutrition-panel">
          <div className="nutrition-panel-heading">
            <div>
              <h2>Your daily nutrition goals</h2>
              <p>Choose personal tracking targets.</p>
            </div>
          </div>
          <div className="nutrition-goal-grid">
            {macroCards.map((macro) => (
              <label key={macro.key}>
                {macro.title} ({macro.unit})
                <input
                  type="number"
                  min="0"
                  value={goals[macro.key]}
                  onChange={(event) =>
                    setGoals((previous) => ({
                      ...previous,
                      [macro.key]: Math.max(0, Number(event.target.value) || 0),
                    }))
                  }
                />
              </label>
            ))}
          </div>
        </section>
      )}

      <section className="nutrition-panel" id="custom-food-form">
        <div className="nutrition-panel-heading">
          <div>
            <span className="nutrition-eyebrow">YOUR PERSONAL LIBRARY</span>
            <h2>Custom Food Manager</h2>
            <p>Add your own foods and enter their nutrition values per 100 g.</p>
          </div>
          <span className="nutrition-food-count">{customFoods.length} foods</span>
        </div>

        <form className="nutrition-food-form" onSubmit={saveCustomFood}>
          <label>
            Food name
            <input
              name="name"
              type="text"
              placeholder="e.g. Homemade paneer curry"
              value={foodForm.name}
              onChange={changeFoodField}
              required
            />
          </label>

          <div className="nutrition-form-two">
            {[
              ["calories", "Calories (kcal)", "e.g. 265"],
              ["protein", "Protein (g)", "e.g. 18"],
              ["carbs", "Carbohydrates (g)", "e.g. 12"],
              ["fat", "Fats (g)", "e.g. 14"],
            ].map(([name, label, placeholder]) => (
              <label key={name}>
                {label}
                <input
                  name={name}
                  type="number"
                  min="0"
                  step="any"
                  placeholder={placeholder}
                  value={foodForm[name]}
                  onChange={changeFoodField}
                  required
                />
              </label>
            ))}
          </div>

          <p className="nutrition-muted">
            Values should be for 100 g of the prepared or raw food, consistently with the food you plan to log.
          </p>

          <div className="nutrition-form-actions">
            <button className="nutrition-purple-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingFoodId ? "Save Food Changes" : "+ Add Custom Food"}
            </button>
            {editingFoodId && (
              <button
                type="button"
                className="nutrition-purple-btn nutrition-secondary-purple"
                onClick={resetFoodForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {loading ? (
          <p className="nutrition-muted">Loading your foods...</p>
        ) : customFoods.length === 0 ? (
          <div className="nutrition-empty">
            <span>🥑</span>
            <h3>Your food library starts here</h3>
            <p>Add your first custom food above. You can then log its quantity and calculate its nutrition.</p>
          </div>
        ) : (
          <div className="nutrition-custom-list">
            {customFoods.map((food) => (
              <article className="nutrition-entry-row" key={food.id}>
                <div className="nutrition-custom-food-info">
                  <strong>{food.name}</strong>
                  <span>
                    Per 100 g · {food.calories} kcal · P {food.protein} g · C {food.carbs} g · F {food.fat} g
                  </span>
                </div>
                <div className="nutrition-entry-actions">
                  <button
                    type="button"
                    className="nutrition-purple-btn nutrition-small-btn nutrition-secondary-purple"
                    onClick={() => startEditingFood(food)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="nutrition-purple-btn nutrition-small-btn nutrition-remove-btn"
                    onClick={() => deleteCustomFood(food)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="nutrition-panel" id="add-food-to-log">
        <div className="nutrition-panel-heading">
          <div>
            <span className="nutrition-eyebrow">DAILY FOOD JOURNAL</span>
            <h2>Add Food to Your Day</h2>
            <p>Select a food from your own library to calculate its nutrition.</p>
          </div>
        </div>

        {customFoods.length === 0 ? (
          <div className="nutrition-empty">
            <h3>Create a custom food first</h3>
            <p>Your food selector uses only foods you add to Custom Food Manager. No built-in food chart is included.</p>
            <button
              type="button"
              className="nutrition-purple-btn"
              onClick={() =>
                document.getElementById("custom-food-form")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              Create your first food
            </button>
          </div>
        ) : (
          <form className="nutrition-food-form" onSubmit={addFoodToLog}>
            <label>
              Your custom foods
              <select
                value={selectedFoodId}
                onChange={(event) => setSelectedFoodId(event.target.value)}
                required
              >
                <option value="">Select your custom food</option>
                {customFoods.map((food) => (
                  <option key={food.id} value={food.id}>{food.name}</option>
                ))}
              </select>
            </label>

            <div className="nutrition-form-two">
              <label>
                Quantity (grams)
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  required
                />
              </label>
              <label>
                Meal
                <select value={mealType} onChange={(event) => setMealType(event.target.value)}>
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snacks</option>
                </select>
              </label>
            </div>

            {selectedFood && grams > 0 && (
              <div className="nutrition-preview">
                <h3>Nutrition preview · {grams} g of {selectedFood.name}</h3>
                <div className="nutrition-preview-grid">
                  <div><span>Calories</span><strong>{preview.calories} kcal</strong></div>
                  <div><span>Protein</span><strong>{preview.protein} g</strong></div>
                  <div><span>Carbs</span><strong>{preview.carbs} g</strong></div>
                  <div><span>Fats</span><strong>{preview.fat} g</strong></div>
                </div>
              </div>
            )}

            <button className="nutrition-purple-btn nutrition-wide-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingEntryId ? "Save Food-Log Changes" : "+ Add to Selected Date"}
            </button>

            {editingEntryId && (
              <button
                type="button"
                className="nutrition-purple-btn nutrition-secondary-purple"
                onClick={() => {
                  setEditingEntryId(null);
                  setQuantity("100");
                }}
              >
                Cancel Edit
              </button>
            )}
          </form>
        )}

        {message && <p className="nutrition-status" role="status">{message}</p>}
      </section>

      <section className="nutrition-panel">
        <div className="nutrition-panel-heading">
          <div>
            <span className="nutrition-eyebrow">YOUR DAILY RECORD</span>
            <h2>Food Log</h2>
            <p>{dailyLog.length} entries for {formatDate(selectedDate)}.</p>
          </div>
          <span className="nutrition-food-count">{Math.round(totals.calories)} kcal</span>
        </div>

        {dailyLog.length === 0 ? (
          <div className="nutrition-empty">
            <span>📅</span>
            <h3>No food logged for this date</h3>
            <p>Select one of your custom foods above to start tracking.</p>
          </div>
        ) : (
          <div className="nutrition-entry-manager">
            {["Breakfast", "Lunch", "Dinner", "Snacks"].map((meal) => {
              const entries = dailyLog.filter((entry) => entry.mealType === meal);
              if (entries.length === 0) return null;

              return (
                <div className="nutrition-meal-group" key={meal}>
                  <h3>{meal}</h3>
                  {entries.map((entry) => (
                    <article className="nutrition-entry-row" key={entry.id}>
                      <div>
                        <strong>{entry.name}</strong>
                        <span>{entry.quantity} g</span>
                        <span>P {entry.protein} g · C {entry.carbs} g · F {entry.fat} g</span>
                      </div>
                      <div className="nutrition-entry-values">
                        <strong>{entry.calories} kcal</strong>
                        <div className="nutrition-entry-actions">
                          <button
                            type="button"
                            className="nutrition-purple-btn nutrition-small-btn nutrition-secondary-purple"
                            onClick={() => startEditingEntry(entry)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="nutrition-purple-btn nutrition-small-btn nutrition-remove-btn"
                            onClick={() => deleteLogEntry(entry.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="nutrition-panel nutrition-diet-section">
        <div className="nutrition-panel-heading">
          <div>
            <span className="nutrition-eyebrow">MEAL INSPIRATION</span>
            <h2>Explore Diet Plans</h2>
            <p>Explore vegetarian, non-vegetarian and protein-focused meal ideas. Adjust portions to your own needs.</p>
          </div>
          <div className="nutrition-carousel-controls">
            <button
              type="button"
              className="nutrition-purple-btn nutrition-icon-btn nutrition-secondary-purple"
              onClick={() => movePlan(-1)}
              aria-label="Previous diet plan"
            >
              ‹
            </button>
            <button
              type="button"
              className="nutrition-purple-btn nutrition-icon-btn nutrition-secondary-purple"
              onClick={() => movePlan(1)}
              aria-label="Next diet plan"
            >
              ›
            </button>
          </div>
        </div>

        <div className="nutrition-plan-carousel">
          {[0, 1].map((offset) => {
            const plan = dietPlans[(activePlan + offset) % dietPlans.length];

            return (
              <article className="nutrition-plan-card" key={plan.id}>
                <div className="nutrition-plan-image-wrap">
                  <img src={plan.image} alt={`${plan.title} meal inspiration`} loading="lazy" />
                  <span className="nutrition-plan-badge">{plan.category}</span>
                </div>
                <div className="nutrition-plan-body">
                  <h3>{plan.title}</h3>
                  <p>{plan.description}</p>
                  <button
                    type="button"
                    className="nutrition-purple-btn"
                    onClick={() => setActivePlan(dietPlans.findIndex((item) => item.id === plan.id))}
                  >
                    View meal ideas
                  </button>
                  <div className="nutrition-plan-meals">
                    {plan.meals.map(([meal, description]) => (
                      <div className="nutrition-plan-meal" key={meal}>
                        <span>{meal}</span>
                        <strong>{description}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="nutrition-carousel-dots">
          {dietPlans.map((plan, index) => (
            <button
              key={plan.id}
              type="button"
              className={index === activePlan ? "nutrition-carousel-dot active" : "nutrition-carousel-dot"}
              onClick={() => setActivePlan(index)}
              aria-label={`Show ${plan.title}`}
              aria-current={index === activePlan ? "true" : undefined}
            />
          ))}
        </div>
      </section>

      <p className="nutrition-footer-note">
        Nutrition values depend on the values you enter. Diet plans are general meal ideas, not individualized medical advice.
      </p>
    </div>
  );
}

export default NutritionTracker;
