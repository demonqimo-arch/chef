// 整个 App 的数据结构，作为一份 JSON 存在 chef-data 这个私有仓库里

export interface Dish {
  id: string
  name: string
  categories: string[] // 从 dishCategories 里选的标签，一个菜可以同时打多个标签（比如"汤"+"中式-江浙"）
  note?: string
  createdAt: string
}

// 排餐计划 + 历史记录是同一份数据：日期在今天及以后算"计划"，之前算"历史记录"
export type MealSlot = 'breakfast' | 'lunch' | 'dinner'
export const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner']
export const MEAL_SLOT_LABELS: Record<MealSlot, string> = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' }

export interface MealPlanEntry {
  date: string // YYYY-MM-DD
  meals: Partial<Record<MealSlot, string[]>>
}

// 三选二互算用的通用日期三元组：生产/开始日期、天数、到期日，知道其中两个能推出第三个
export interface DateTriple {
  startDate?: string // YYYY-MM-DD，比如生产日期、开封日期
  days?: number
  endDate?: string // YYYY-MM-DD，到期日 / Exp Day
}

// "可生食""开封后保质期"这类额外的日期信息，录入食材时可选加一条或多条
export interface ExtraDateInfo extends DateTriple {
  id: string
  label: string
}

export const STORAGE_LOCATIONS = ['冷藏', '冷冻', '常温'] as const
export type StorageLocation = (typeof STORAGE_LOCATIONS)[number]

export interface Ingredient {
  id: string
  name: string
  category: string // 从 ingredientCategories 里选
  storage?: StorageLocation
  quantity: number
  unit: string
  main: DateTriple // 基础的生产日期/保质期天数/到期日
  extras: ExtraDateInfo[]
  createdAt: string
}

export interface AppData {
  dishCategories: string[]
  dishes: Dish[]
  mealPlan: MealPlanEntry[]
  ingredientCategories: string[]
  ingredients: Ingredient[]
}

export const DEFAULT_DISH_CATEGORIES = ['粥', '汤', '甜品', '中式', '西式']
export const DEFAULT_INGREDIENT_CATEGORIES = ['食材', '调味料', '果蔬']

export function emptyAppData(): AppData {
  return {
    dishCategories: [...DEFAULT_DISH_CATEGORIES],
    dishes: [],
    mealPlan: [],
    ingredientCategories: [...DEFAULT_INGREDIENT_CATEGORIES],
    ingredients: [],
  }
}
