// Type definitions for the application

export interface Recipe {
  id: string
  name: string
  description: string
  time: string
  difficulty: '简单' | '中等' | '困难'
  ingredients: string[]
  steps: string[]
  tips?: string
}

export interface RecipeGenerationResponse {
  recipes: Recipe[]
}

export interface RewardData {
  rewardText: string
  achievementTitle: string
  encouragement?: string
}

export interface AppState {
  ingredients: string[]
  recipes: Recipe[]
  selectedRecipe: Recipe | null
  currentStepIndex: number
}
