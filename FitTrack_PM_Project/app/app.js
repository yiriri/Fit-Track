const STORAGE_KEY = "fittrack_app_state_v1";

const baseFoods = [
  { id: "chicken", name: "鸡胸肉", servingSize: 100, unit: "g", calories: 133, protein: 24, carbs: 0, fat: 3 },
  { id: "oats", name: "燕麦", servingSize: 50, unit: "g", calories: 190, protein: 6, carbs: 34, fat: 4 },
  { id: "yogurt", name: "无糖酸奶", servingSize: 150, unit: "g", calories: 96, protein: 8, carbs: 10, fat: 3 },
  { id: "rice", name: "米饭", servingSize: 100, unit: "g", calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3 },
  { id: "egg", name: "鸡蛋", servingSize: 1, unit: "个", calories: 70, protein: 6, carbs: 0.6, fat: 5 },
  { id: "broccoli", name: "西兰花", servingSize: 100, unit: "g", calories: 36, protein: 4.1, carbs: 4.3, fat: 0.6 },
  { id: "banana", name: "香蕉", servingSize: 1, unit: "根", calories: 93, protein: 1.4, carbs: 22, fat: 0.2 },
  { id: "beef", name: "牛肉", servingSize: 100, unit: "g", calories: 180, protein: 20, carbs: 0, fat: 10 }
];

const exerciseLibrary = ["高位下拉", "杠铃卧推", "深蹲", "硬拉", "坐姿划船", "哑铃推肩", "腿举", "二头弯举", "卷腹"];

const defaultState = {
  goals: null,
  foods: [],
  meals: [],
  workouts: [],
  weights: []
};

let state = loadState();
let selectedMealType = "早餐";
let selectedFood = baseFoods[0];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function uid() {
  return globalThis.crypto && globalThis.crypto.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultState, ...saved } : { ...defaultState };
  } catch {
    return { ...defaultState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function todayISO(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function round(value, digits = 0) {
  const unit = 10 ** digits;
  return Math.round(value * unit) / unit;
}

function getFoods() {
  return [...baseFoods, ...state.foods];
}

function todayMeals() {
  return state.meals.filter((meal) => meal.date === todayISO());
}

function thisWeekStart() {
  const date = new Date();
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  date.setHours(0, 0, 0, 0);
  return date;
}

function isThisWeek(dateString) {
  return new Date(`${dateString}T00:00:00`) >= thisWeekStart();
}

function sumMeals(meals) {
  return meals.reduce((acc, meal) => {
    acc.calories += meal.calories;
    acc.protein += meal.protein;
    acc.carbs += meal.carbs;
    acc.fat += meal.fat;
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function workoutVolume(workout) {
  return workout.sets.reduce((total, set) => total + Number(set.weight || 0) * Number(set.reps || 0), 0);
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1600);
}

function setRoute(route) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === route));
  $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.route === route));
  const titles = {
    dashboard: "首页",
    meals: "饮食记录",
    workouts: "训练记录",
    weight: "体重记录",
    report: "周复盘",
    settings: "目标设置"
  };
  $("#pageTitle").textContent = titles[route] || "FitTrack";
  history.replaceState(null, "", `#${route}`);
}

function renderAll() {
  renderSetupState();
  renderGoalsForm();
  renderFoodSearch();
  renderFrequentFoods();
  renderMeals();
  renderSets();
  renderExerciseList();
  renderWorkouts();
  renderWeights();
  renderDashboard();
  renderReport();
}

function renderSetupState() {
  $("#onboardingBanner").classList.toggle("hidden", Boolean(state.goals));
}

function renderGoalsForm() {
  const goals = state.goals || {
    currentWeight: "",
    targetWeight: "",
    calories: "",
    workouts: "",
    protein: "",
    carbs: "",
    fat: ""
  };
  $("#goalCurrentWeight").value = goals.currentWeight || "";
  $("#goalTargetWeight").value = goals.targetWeight || "";
  $("#goalCaloriesInput").value = goals.calories || "";
  $("#goalWorkouts").value = goals.workouts || "";
  $("#goalProtein").value = goals.protein || "";
  $("#goalCarbs").value = goals.carbs || "";
  $("#goalFat").value = goals.fat || "";
}

function renderDashboard() {
  const goals = state.goals || { calories: 0, protein: 0, carbs: 0, fat: 0, workouts: 0 };
  const totals = sumMeals(todayMeals());
  const caloriePercent = goals.calories ? round((totals.calories / goals.calories) * 100) : 0;

  $("#todayCalories").textContent = round(totals.calories);
  $("#goalCalories").textContent = goals.calories || 0;
  $("#caloriePercent").textContent = `${caloriePercent}%`;
  $("#calorieRing").style.background = `conic-gradient(var(--mint) ${clamp(caloriePercent, 0, 100) * 3.6}deg, rgba(255,255,255,0.16) 0deg)`;
  $("#proteinStat").textContent = `${round(totals.protein, 1)} / ${goals.protein || 0}g`;
  $("#carbStat").textContent = `${round(totals.carbs, 1)} / ${goals.carbs || 0}g`;
  $("#fatStat").textContent = `${round(totals.fat, 1)} / ${goals.fat || 0}g`;

  const weekWorkouts = state.workouts.filter((workout) => isThisWeek(workout.date));
  const volume = weekWorkouts.reduce((total, workout) => total + workoutVolume(workout), 0);
  $("#weeklyWorkoutCount").textContent = weekWorkouts.length;
  $("#weeklyWorkoutGoal").textContent = goals.workouts || 0;
  $("#weeklyVolume").textContent = `${round(volume)} kg`;
  $("#workoutProgress").style.width = `${goals.workouts ? clamp((weekWorkouts.length / goals.workouts) * 100, 0, 100) : 0}%`;
  $("#lastWorkoutText").textContent = state.workouts[0]
    ? `最近一次：${state.workouts[0].part} · ${state.workouts[0].duration} 分钟 · ${state.workouts[0].burn} kcal`
    : "还没有训练记录";

  const latest = state.weights[0];
  $("#latestWeight").textContent = latest ? `${latest.value} kg` : "暂无";
  renderWeightChart();
}

function renderWeightChart() {
  const chart = $("#weightChart");
  const weights = [...state.weights].slice(0, 30).reverse();
  if (!weights.length) {
    chart.innerHTML = '<div class="empty">记录体重后生成趋势图</div>';
    return;
  }
  const values = weights.map((item) => Number(item.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  chart.innerHTML = weights.map((item) => {
    const height = 28 + ((Number(item.value) - min) / range) * 96;
    return `<span class="bar" title="${formatDate(item.date)} ${item.value}kg" style="height:${height}px"></span>`;
  }).join("");
}

function renderFoodSearch() {
  const keyword = $("#foodSearch").value.trim();
  const foods = getFoods().filter((food) => !keyword || food.name.includes(keyword));
  $("#foodResults").innerHTML = foods.slice(0, 6).map((food) => foodButton(food)).join("") || '<div class="empty">没有找到食物，可以创建自定义食物</div>';
  renderNutritionPreview();
}

function foodButton(food) {
  const active = selectedFood && selectedFood.id === food.id ? "active" : "";
  return `
    <button class="result-btn ${active}" type="button" data-food-id="${food.id}">
      <strong>${food.name}</strong>
      <span>${servingLabel(food)} · ${food.calories} kcal · 蛋白质 ${food.protein}g</span>
    </button>
  `;
}

function servingLabel(food) {
  return `${food.servingSize || 100}${food.unit || "g"}`;
}

function foodMultiplier(food, amount) {
  return Number(amount || 0) / Number(food.servingSize || 100);
}

function renderNutritionPreview() {
  const amount = Number($("#mealAmount").value || 0);
  const food = selectedFood || baseFoods[0];
  const multiplier = foodMultiplier(food, amount);
  $("#nutritionPreview").innerHTML = [
    ["热量", `${round(food.calories * multiplier)} kcal`],
    ["蛋白", `${round(food.protein * multiplier, 1)}g`],
    ["碳水", `${round(food.carbs * multiplier, 1)}g`],
    ["脂肪", `${round(food.fat * multiplier, 1)}g`]
  ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join("");
}

function renderFrequentFoods() {
  const counts = state.meals.reduce((acc, meal) => {
    acc[meal.foodId] = (acc[meal.foodId] || 0) + 1;
    return acc;
  }, {});
  const foods = getFoods()
    .map((food) => ({ ...food, count: counts[food.id] || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  $("#frequentFoods").innerHTML = foods.map((food) => `
    <button class="result-btn" type="button" data-food-id="${food.id}">
      <strong>${food.name}</strong>
      <span>${servingLabel(food)} · ${food.calories} kcal${food.count ? ` · 已记录 ${food.count} 次` : ""}</span>
    </button>
  `).join("");
}

function renderMeals() {
  const meals = todayMeals();
  const totals = sumMeals(meals);
  $("#todayMealTotal").textContent = `${round(totals.calories)} kcal`;
  $("#todayMeals").innerHTML = meals.length ? meals.map((meal) => `
    <div class="item">
      <div>
        <strong>${meal.type} · ${meal.name}</strong>
        <span>${meal.amount}${meal.unit} · ${round(meal.calories)} kcal · 蛋白 ${round(meal.protein, 1)}g</span>
      </div>
      <button class="icon-btn" data-delete-meal="${meal.id}" aria-label="删除饮食">×</button>
    </div>
  `).join("") : '<div class="empty">今天还没有饮食记录</div>';
}

function renderExerciseList() {
  $("#exerciseList").innerHTML = exerciseLibrary.map((name) => `<option value="${name}"></option>`).join("");
}

function renderSets() {
  const list = $("#setsList");
  if (!list.dataset.ready) {
    list.dataset.ready = "true";
    list.innerHTML = [1, 2, 3].map((index) => setRow(index, 45, 10)).join("");
  }
  updateVolumePreview();
}

function setRow(index, weight = "", reps = "") {
  return `
    <div class="set-row">
      <span class="set-index">${index}</span>
      <input class="set-weight" type="number" min="0" step="0.5" value="${weight}" />
      <input class="set-reps" type="number" min="1" value="${reps}" />
      <button class="icon-btn delete-set" type="button" aria-label="删除组">×</button>
    </div>
  `;
}

function updateSetIndexes() {
  $$("#setsList .set-index").forEach((node, index) => {
    node.textContent = index + 1;
  });
}

function currentSets() {
  return $$("#setsList .set-row").map((row) => ({
    weight: Number(row.querySelector(".set-weight").value || 0),
    reps: Number(row.querySelector(".set-reps").value || 0)
  })).filter((set) => set.reps > 0);
}

function updateVolumePreview() {
  const volume = currentSets().reduce((total, set) => total + set.weight * set.reps, 0);
  $("#volumePreview").textContent = `${round(volume)} kg`;
}

function renderWorkouts() {
  $("#workoutSummary").textContent = `${state.workouts.length} 次`;
  $("#workoutHistory").innerHTML = state.workouts.length ? state.workouts.map((workout) => `
    <div class="item">
      <div>
        <strong>${formatDate(workout.date)} · ${workout.part} · ${workout.exercise}</strong>
        <span>${workout.duration} 分钟 · ${workout.burn} kcal · 容量 ${round(workoutVolume(workout))} kg</span>
      </div>
      <button class="icon-btn" data-delete-workout="${workout.id}" aria-label="删除训练">×</button>
    </div>
  `).join("") : '<div class="empty">还没有训练记录</div>';
}

function renderWeights() {
  const sorted = state.weights;
  if (sorted.length >= 2) {
    const delta = round(Number(sorted[0].value) - Number(sorted[sorted.length - 1].value), 1);
    $("#weightChange").textContent = `${delta > 0 ? "+" : ""}${delta} kg`;
  } else {
    $("#weightChange").textContent = "暂无趋势";
  }
  $("#weightHistory").innerHTML = sorted.length ? sorted.map((item) => `
    <div class="item">
      <div>
        <strong>${formatDate(item.date)} · ${item.value} kg</strong>
        <span>${[item.bodyFat ? `体脂 ${item.bodyFat}%` : "", item.waist ? `腰围 ${item.waist}cm` : "", item.note || ""].filter(Boolean).join(" · ") || "无备注"}</span>
      </div>
      <button class="icon-btn" data-delete-weight="${item.id}" aria-label="删除体重">×</button>
    </div>
  `).join("") : '<div class="empty">还没有体重记录</div>';
}

function renderReport() {
  const goals = state.goals || { calories: 0, protein: 0, workouts: 0 };
  const weekMeals = state.meals.filter((meal) => isThisWeek(meal.date));
  const weekWorkouts = state.workouts.filter((workout) => isThisWeek(workout.date));
  const weekWeights = state.weights.filter((weight) => isThisWeek(weight.date));
  const totals = sumMeals(weekMeals);
  const activeDays = new Set(weekMeals.map((meal) => meal.date)).size || 1;
  const avgCalories = round(totals.calories / activeDays);
  const proteinAvg = round(totals.protein / activeDays, 1);

  $("#avgCalories").textContent = avgCalories;
  $("#reportWorkoutCount").textContent = weekWorkouts.length;

  let weightDeltaText = "暂无";
  if (weekWeights.length >= 2) {
    const oldest = weekWeights[weekWeights.length - 1].value;
    const newest = weekWeights[0].value;
    const delta = round(newest - oldest, 1);
    weightDeltaText = `${delta > 0 ? "+" : ""}${delta}kg`;
  }
  $("#reportWeightDelta").textContent = weightDeltaText;

  const insights = [];
  if (weekMeals.length) {
    if (goals.calories && avgCalories > goals.calories) insights.push("本周平均热量高于目标，建议优先检查晚餐和加餐。");
    if (goals.calories && avgCalories <= goals.calories) insights.push("本周平均热量控制在目标内，执行稳定。");
    if (goals.protein && proteinAvg < goals.protein * 0.85) insights.push("蛋白质平均完成率偏低，可能影响训练恢复。");
  }
  if (goals.workouts && weekWorkouts.length < goals.workouts) insights.push(`本周训练还差 ${goals.workouts - weekWorkouts.length} 次，可优先补齐大肌群训练。`);
  if (goals.workouts && weekWorkouts.length >= goals.workouts) insights.push("本周训练次数已达标，可以关注训练质量和恢复。");
  if (weekWeights.length >= 2) insights.push("体重已形成周内趋势，建议继续看周平均而不是单日波动。");
  if (!insights.length) insights.push("继续记录饮食、训练和体重后，系统会生成更完整的复盘。");

  $("#insights").innerHTML = insights.map((item) => `<div class="insight">${item}</div>`).join("");
  $("#weeklyConclusion").textContent = buildConclusion(avgCalories, weekWorkouts.length, weightDeltaText);
  $("#nextAdvice").textContent = buildAdvice(avgCalories, proteinAvg, weekWorkouts.length);
}

function buildConclusion(avgCalories, workoutCount, weightDeltaText) {
  if (!state.meals.length && !state.workouts.length && !state.weights.length) {
    return "完成几次记录后，这里会汇总你的饮食、训练和体重变化。";
  }
  return `本周平均热量 ${avgCalories} kcal，训练 ${workoutCount} 次，体重变化 ${weightDeltaText}。`;
}

function buildAdvice(avgCalories, proteinAvg, workoutCount) {
  const goals = state.goals;
  if (!goals) return "先完成目标设置，再开始记录，复盘会更准确。";
  if (goals.protein && proteinAvg < goals.protein * 0.85) return "下周优先提高蛋白质摄入，同时保持当前热量记录节奏。";
  if (goals.workouts && workoutCount < goals.workouts) return "下周优先补齐训练次数，训练中继续记录重量和次数。";
  if (goals.calories && avgCalories > goals.calories) return "下周重点关注晚餐和加餐，减少超出目标的天数。";
  return "继续保持当前节奏，下周可以观察体重趋势和训练容量是否稳定推进。";
}

function addDemoData() {
  state.goals = {
    currentWeight: 68.4,
    targetWeight: 65,
    calories: 1850,
    workouts: 4,
    protein: 130,
    carbs: 180,
    fat: 55
  };
  state.meals = [
    mealFromFood(baseFoods[1], "早餐", 50, "g", todayISO()),
    mealFromFood(baseFoods[0], "午餐", 150, "g", todayISO()),
    mealFromFood(baseFoods[3], "午餐", 120, "g", todayISO()),
    mealFromFood(baseFoods[2], "加餐", 150, "g", todayISO(-1)),
    mealFromFood(baseFoods[4], "早餐", 2, "个", todayISO(-2))
  ];
  state.workouts = [
    { id: uid(), date: todayISO(), part: "背部", exercise: "高位下拉", sets: [{ weight: 45, reps: 10 }, { weight: 45, reps: 10 }, { weight: 50, reps: 8 }], duration: 62, burn: 480 },
    { id: uid(), date: todayISO(-2), part: "腿部", exercise: "深蹲", sets: [{ weight: 60, reps: 8 }, { weight: 60, reps: 8 }, { weight: 65, reps: 6 }], duration: 70, burn: 520 }
  ];
  state.weights = [
    { id: uid(), date: todayISO(), value: 68.4, bodyFat: "", waist: "", note: "早晨空腹" },
    { id: uid(), date: todayISO(-2), value: 68.8, bodyFat: "", waist: "", note: "" },
    { id: uid(), date: todayISO(-5), value: 69.1, bodyFat: "", waist: "", note: "周末聚餐后" }
  ];
  saveState();
  renderAll();
  showToast("示例数据已填充");
}

function mealFromFood(food, type, amount, unit, date) {
  const multiplier = foodMultiplier(food, amount);
  return {
    id: uid(),
    foodId: food.id,
    name: food.name,
    type,
    amount,
    unit,
    date,
    calories: food.calories * multiplier,
    protein: food.protein * multiplier,
    carbs: food.carbs * multiplier,
    fat: food.fat * multiplier
  };
}

function bindEvents() {
  $$(".nav-item").forEach((item) => item.addEventListener("click", () => setRoute(item.dataset.route)));
  $$("[data-route-jump]").forEach((item) => item.addEventListener("click", () => setRoute(item.dataset.routeJump)));

  $("#seedDemoBtn").addEventListener("click", addDemoData);
  $("#clearDataBtn").addEventListener("click", () => {
    if (!confirm("确认清空所有本地记录？")) return;
    state = { ...defaultState, foods: [], meals: [], workouts: [], weights: [] };
    localStorage.removeItem(STORAGE_KEY);
    renderAll();
    showToast("数据已清空");
  });

  $$("#mealTypeGroup button").forEach((button) => {
    button.addEventListener("click", () => {
      selectedMealType = button.dataset.mealType;
      $$("#mealTypeGroup button").forEach((item) => item.classList.toggle("active", item === button));
    });
  });

  $("#foodSearch").addEventListener("input", renderFoodSearch);
  $("#mealAmount").addEventListener("input", renderNutritionPreview);

  document.addEventListener("click", (event) => {
    const foodButtonNode = event.target.closest("[data-food-id]");
    if (foodButtonNode) {
      selectedFood = getFoods().find((food) => food.id === foodButtonNode.dataset.foodId) || selectedFood;
      $("#foodSearch").value = selectedFood.name;
      $("#mealAmount").value = selectedFood.servingSize || 100;
      $("#mealUnit").value = selectedFood.unit || "g";
      renderFoodSearch();
      renderFrequentFoods();
    }

    const mealDelete = event.target.closest("[data-delete-meal]");
    if (mealDelete) {
      state.meals = state.meals.filter((meal) => meal.id !== mealDelete.dataset.deleteMeal);
      saveState();
      renderAll();
      showToast("饮食记录已删除");
    }

    const workoutDelete = event.target.closest("[data-delete-workout]");
    if (workoutDelete) {
      state.workouts = state.workouts.filter((workout) => workout.id !== workoutDelete.dataset.deleteWorkout);
      saveState();
      renderAll();
      showToast("训练记录已删除");
    }

    const weightDelete = event.target.closest("[data-delete-weight]");
    if (weightDelete) {
      state.weights = state.weights.filter((weight) => weight.id !== weightDelete.dataset.deleteWeight);
      saveState();
      renderAll();
      showToast("体重记录已删除");
    }
  });

  $("#mealForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!selectedFood) return;
    state.meals.unshift(mealFromFood(selectedFood, selectedMealType, Number($("#mealAmount").value || 0), $("#mealUnit").value || "g", todayISO()));
    saveState();
    renderAll();
    showToast("饮食记录已保存");
  });

  $("#customFoodBtn").addEventListener("click", () => $("#customFoodDialog").showModal());
  $("#closeFoodDialog").addEventListener("click", () => $("#customFoodDialog").close());
  $("#customFoodForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const food = {
      id: uid(),
      name: $("#customFoodName").value.trim(),
      unit: $("#customFoodUnit").value.trim(),
      servingSize: 100,
      calories: Number($("#customFoodCalories").value || 0),
      protein: Number($("#customFoodProtein").value || 0),
      carbs: Number($("#customFoodCarbs").value || 0),
      fat: Number($("#customFoodFat").value || 0)
    };
    state.foods.push(food);
    selectedFood = food;
    saveState();
    $("#customFoodDialog").close();
    event.target.reset();
    $("#customFoodUnit").value = "g";
    renderAll();
    showToast("自定义食物已保存");
  });

  $("#addSetBtn").addEventListener("click", () => {
    $("#setsList").insertAdjacentHTML("beforeend", setRow($$("#setsList .set-row").length + 1, 45, 10));
    updateVolumePreview();
  });

  $("#setsList").addEventListener("input", updateVolumePreview);
  $("#setsList").addEventListener("click", (event) => {
    if (!event.target.closest(".delete-set")) return;
    if ($$("#setsList .set-row").length <= 1) return;
    event.target.closest(".set-row").remove();
    updateSetIndexes();
    updateVolumePreview();
  });

  $("#workoutForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const sets = currentSets();
    if (!sets.length) {
      showToast("至少保留一组训练数据");
      return;
    }
    state.workouts.unshift({
      id: uid(),
      date: todayISO(),
      part: $("#workoutPart").value,
      exercise: $("#exerciseName").value.trim() || "自定义动作",
      sets,
      duration: Number($("#workoutDuration").value || 0),
      burn: Number($("#workoutBurn").value || 0)
    });
    saveState();
    renderAll();
    showToast("训练记录已保存");
  });

  $("#weightForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const value = Number($("#weightValue").value);
    if (!value) {
      showToast("请输入体重");
      return;
    }
    state.weights = state.weights.filter((item) => item.date !== todayISO());
    state.weights.unshift({
      id: uid(),
      date: todayISO(),
      value,
      bodyFat: $("#bodyFat").value,
      waist: $("#waist").value,
      note: $("#weightNote").value.trim()
    });
    state.weights.sort((a, b) => b.date.localeCompare(a.date));
    saveState();
    renderAll();
    showToast("体重记录已保存");
  });

  $("#goalForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.goals = {
      currentWeight: Number($("#goalCurrentWeight").value),
      targetWeight: Number($("#goalTargetWeight").value),
      calories: Number($("#goalCaloriesInput").value),
      workouts: Number($("#goalWorkouts").value),
      protein: Number($("#goalProtein").value),
      carbs: Number($("#goalCarbs").value),
      fat: Number($("#goalFat").value)
    };
    saveState();
    renderAll();
    showToast("目标已保存");
    setRoute("dashboard");
  });
}

function init() {
  $("#todayLabel").textContent = `${new Date().getMonth() + 1}月${new Date().getDate()}日`;
  bindEvents();
  renderAll();
  const route = location.hash.replace("#", "") || "dashboard";
  setRoute($(`#${route}`) ? route : "dashboard");
}

init();
