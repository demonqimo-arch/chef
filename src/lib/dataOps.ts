import type { AppData, Dish, ExtraDateInfo, Ingredient, MealPlanEntry, MealSlot } from '../types/appData'

function newId(): string {
  return crypto.randomUUID()
}

// ---------- 菜品目录 ----------

export function addDish(data: AppData, input: { name: string; categories: string[]; note?: string }): AppData {
  const dish: Dish = { id: newId(), createdAt: new Date().toISOString(), ...input }
  return { ...data, dishes: [...data.dishes, dish] }
}

export function updateDish(data: AppData, id: string, patch: Partial<Omit<Dish, 'id' | 'createdAt'>>): AppData {
  return { ...data, dishes: data.dishes.map((d) => (d.id === id ? { ...d, ...patch } : d)) }
}

export function deleteDish(data: AppData, id: string): AppData {
  return {
    ...data,
    dishes: data.dishes.filter((d) => d.id !== id),
    mealPlan: data.mealPlan
      .map((e) => ({
        ...e,
        meals: Object.fromEntries(
          Object.entries(e.meals).map(([slot, ids]) => [slot, (ids ?? []).filter((dishId) => dishId !== id)]),
        ) as MealPlanEntry['meals'],
      }))
      .filter((e) => Object.values(e.meals).some((ids) => ids && ids.length > 0)),
  }
}

export interface ImportDishRow {
  name: string
  categories: string[]
  note?: string
}

// 批量导入菜品：新出现的分类自动加进 dishCategories，不需要提前在界面里建好
export function importDishes(data: AppData, rows: ImportDishRow[]): AppData {
  let next = data
  for (const row of rows) {
    if (!row.name.trim()) continue
    for (const c of row.categories) {
      next = addDishCategory(next, c)
    }
    next = addDish(next, { name: row.name.trim(), categories: row.categories, note: row.note })
  }
  return next
}

export function addDishCategory(data: AppData, name: string): AppData {
  if (!name.trim() || data.dishCategories.includes(name)) return data
  return { ...data, dishCategories: [...data.dishCategories, name] }
}

export function removeDishCategory(data: AppData, name: string): AppData {
  return {
    ...data,
    dishCategories: data.dishCategories.filter((c) => c !== name),
    dishes: data.dishes.map((d) => ({ ...d, categories: d.categories.filter((c) => c !== name) })),
  }
}

// ---------- 排餐计划 / 历史记录 ----------

export function setMealPlanDishes(data: AppData, date: string, slot: MealSlot, dishIds: string[]): AppData {
  const existing = data.mealPlan.find((e) => e.date === date)
  const meals = { ...existing?.meals }
  if (dishIds.length === 0) delete meals[slot]
  else meals[slot] = dishIds

  const rest = data.mealPlan.filter((e) => e.date !== date)
  const hasAnyDish = Object.values(meals).some((ids) => ids && ids.length > 0)
  if (!hasAnyDish) return { ...data, mealPlan: rest }

  const entry: MealPlanEntry = { date, meals }
  return { ...data, mealPlan: [...rest, entry] }
}

// ---------- 食材 ----------

export function addIngredient(
  data: AppData,
  input: Omit<Ingredient, 'id' | 'createdAt' | 'extras'> & { extras?: ExtraDateInfo[] },
): AppData {
  const ingredient: Ingredient = {
    id: newId(),
    createdAt: new Date().toISOString(),
    extras: input.extras ?? [],
    ...input,
  }
  return { ...data, ingredients: [...data.ingredients, ingredient] }
}

export function updateIngredient(
  data: AppData,
  id: string,
  patch: Partial<Omit<Ingredient, 'id' | 'createdAt'>>,
): AppData {
  return { ...data, ingredients: data.ingredients.map((i) => (i.id === id ? { ...i, ...patch } : i)) }
}

export function deleteIngredient(data: AppData, id: string): AppData {
  return { ...data, ingredients: data.ingredients.filter((i) => i.id !== id) }
}

export function adjustIngredientQuantity(data: AppData, id: string, delta: number): AppData {
  return {
    ...data,
    ingredients: data.ingredients.map((i) =>
      i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i,
    ),
  }
}

export function addIngredientCategory(data: AppData, name: string): AppData {
  if (!name.trim() || data.ingredientCategories.includes(name)) return data
  return { ...data, ingredientCategories: [...data.ingredientCategories, name] }
}

export function removeIngredientCategory(data: AppData, name: string): AppData {
  return { ...data, ingredientCategories: data.ingredientCategories.filter((c) => c !== name) }
}
