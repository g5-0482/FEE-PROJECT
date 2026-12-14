const foodData = [
  // Fruits
  { id: 1, name: "Apple", category: "Fruits", servingSize: 100, calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { id: 2, name: "Banana", category: "Fruits", servingSize: 100, calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  { id: 3, name: "Orange", category: "Fruits", servingSize: 100, calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1 },
  { id: 4, name: "Mango", category: "Fruits", servingSize: 100, calories: 60, protein: 0.8, carbs: 15, fat: 0.4 },
  { id: 5, name: "Papaya", category: "Fruits", servingSize: 100, calories: 43, protein: 0.5, carbs: 10.8, fat: 0.3 },
  { id: 6, name: "Grapes", category: "Fruits", servingSize: 100, calories: 69, protein: 0.7, carbs: 18.1, fat: 0.2 },
  { id: 7, name: "Guava", category: "Fruits", servingSize: 100, calories: 68, protein: 2.6, carbs: 14.3, fat: 1 },
  { id: 8, name: "Watermelon", category: "Fruits", servingSize: 100, calories: 30, protein: 0.6, carbs: 7.6, fat: 0.2 },

  // Vegetables
  { id: 9, name: "Potato Boiled", category: "Vegetables", servingSize: 100, calories: 87, protein: 1.9, carbs: 20.1, fat: 0.1 },
  { id: 10, name: "Sweet Potato Boiled", category: "Vegetables", servingSize: 100, calories: 76, protein: 1.4, carbs: 17.7, fat: 0.1 },
  { id: 11, name: "Spinach Cooked", category: "Vegetables", servingSize: 100, calories: 23, protein: 3, carbs: 3.8, fat: 0.3 },
  { id: 12, name: "Carrot", category: "Vegetables", servingSize: 100, calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2 },
  { id: 13, name: "Cauliflower", category: "Vegetables", servingSize: 100, calories: 25, protein: 1.9, carbs: 5, fat: 0.3 },
  { id: 14, name: "Cucumber", category: "Vegetables", servingSize: 100, calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { id: 15, name: "Tomato", category: "Vegetables", servingSize: 100, calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { id: 16, name: "Broccoli", category: "Vegetables", servingSize: 100, calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4 },

  // Grains and breads
  { id: 17, name: "Cooked Rice", category: "Grains", servingSize: 100, calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3 },
  { id: 18, name: "Brown Rice Cooked", category: "Grains", servingSize: 100, calories: 123, protein: 2.7, carbs: 25.6, fat: 1 },
  { id: 19, name: "Chapati", category: "Grains", servingSize: 100, calories: 297, protein: 9.6, carbs: 55.7, fat: 3.7 },
  { id: 20, name: "Whole Wheat Bread", category: "Grains", servingSize: 100, calories: 247, protein: 13, carbs: 41, fat: 4.2 },
  { id: 21, name: "Oats Dry", category: "Grains", servingSize: 100, calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9 },
  { id: 22, name: "Poha Prepared", category: "Indian Meals", servingSize: 100, calories: 130, protein: 2.5, carbs: 23, fat: 3 },
  { id: 23, name: "Idli", category: "Indian Meals", servingSize: 100, calories: 146, protein: 4.5, carbs: 29, fat: 1 },
  { id: 24, name: "Dosa Plain", category: "Indian Meals", servingSize: 100, calories: 168, protein: 4, carbs: 29, fat: 3.7 },
  { id: 25, name: "Upma Prepared", category: "Indian Meals", servingSize: 100, calories: 150, protein: 4, carbs: 24, fat: 4 },
  { id: 26, name: "Besan Chilla", category: "Indian Meals", servingSize: 100, calories: 180, protein: 7, carbs: 22, fat: 7 },

  // Pulses and legumes
  { id: 27, name: "Cooked Dal", category: "Pulses", servingSize: 100, calories: 116, protein: 9, carbs: 20, fat: 0.4 },
  { id: 28, name: "Chickpeas Boiled", category: "Pulses", servingSize: 100, calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6 },
  { id: 29, name: "Rajma Boiled", category: "Pulses", servingSize: 100, calories: 127, protein: 8.7, carbs: 22.8, fat: 0.5 },
  { id: 30, name: "Moong Beans Cooked", category: "Pulses", servingSize: 100, calories: 105, protein: 7, carbs: 19, fat: 0.4 },
  { id: 31, name: "Black Chana Boiled", category: "Pulses", servingSize: 100, calories: 164, protein: 8.9, carbs: 27, fat: 2.6 },
  { id: 32, name: "Soybeans Boiled", category: "Pulses", servingSize: 100, calories: 172, protein: 18.2, carbs: 8.4, fat: 9 },

  // Dairy and eggs
  { id: 33, name: "Milk", category: "Dairy & Eggs", servingSize: 100, calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { id: 34, name: "Curd Plain", category: "Dairy & Eggs", servingSize: 100, calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3 },
  { id: 35, name: "Paneer", category: "Dairy & Eggs", servingSize: 100, calories: 265, protein: 18.3, carbs: 1.2, fat: 20.8 },
  { id: 36, name: "Cheese", category: "Dairy & Eggs", servingSize: 100, calories: 350, protein: 22, carbs: 2, fat: 28 },
  { id: 37, name: "Boiled Egg", category: "Dairy & Eggs", servingSize: 100, calories: 155, protein: 13, carbs: 1.1, fat: 11 },
  { id: 38, name: "Buttermilk", category: "Dairy & Eggs", servingSize: 100, calories: 40, protein: 3.3, carbs: 4.8, fat: 0.9 },

  // Nuts and seeds
  { id: 39, name: "Almonds", category: "Nuts & Seeds", servingSize: 100, calories: 579, protein: 21.2, carbs: 21.6, fat: 49.9 },
  { id: 40, name: "Peanuts", category: "Nuts & Seeds", servingSize: 100, calories: 567, protein: 25.8, carbs: 16.1, fat: 49.2 },
  { id: 41, name: "Walnuts", category: "Nuts & Seeds", servingSize: 100, calories: 654, protein: 15.2, carbs: 13.7, fat: 65.2 },
  { id: 42, name: "Chia Seeds", category: "Nuts & Seeds", servingSize: 100, calories: 486, protein: 16.5, carbs: 42.1, fat: 30.7 },

  // Other common foods
  { id: 43, name: "Chicken Breast Cooked", category: "Other Foods", servingSize: 100, calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: 44, name: "Fish Cooked", category: "Other Foods", servingSize: 100, calories: 140, protein: 24, carbs: 0, fat: 4 },
  { id: 45, name: "Tofu", category: "Other Foods", servingSize: 100, calories: 76, protein: 8, carbs: 1.9, fat: 4.8 },
  { id: 46, name: "Soya Chunks Dry", category: "Other Foods", servingSize: 100, calories: 345, protein: 52, carbs: 33, fat: 0.5 },
  { id: 47, name: "Cooked Pasta", category: "Other Foods", servingSize: 100, calories: 157, protein: 5.8, carbs: 30.9, fat: 0.9 },
  { id: 48, name: "Vegetable Khichdi", category: "Indian Meals", servingSize: 100, calories: 120, protein: 4, carbs: 20, fat: 3 },
];

export default foodData;