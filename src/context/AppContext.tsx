import { createContext, useContext, useState, ReactNode } from 'react'
import { AppState, Recipe } from '../types'

interface AppContextType {
  state: AppState
  setIngredients: (ingredients: string[]) => void
  setRecipes: (recipes: Recipe[]) => void
  selectRecipe: (recipe: Recipe) => void
  nextStep: () => void
  reset: () => void
}

const initialState: AppState = {
  ingredients: [],
  recipes: [],
  selectedRecipe: null,
  currentStepIndex: 0
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(initialState)

  const setIngredients = (ingredients: string[]) => {
    setState(prev => ({ ...prev, ingredients }))
  }

  const setRecipes = (recipes: Recipe[]) => {
    setState(prev => ({ ...prev, recipes }))
  }

  const selectRecipe = (recipe: Recipe) => {
    setState(prev => ({ 
      ...prev, 
      selectedRecipe: recipe,
      currentStepIndex: 0
    }))
  }

  const nextStep = () => {
    setState(prev => ({
      ...prev,
      currentStepIndex: prev.currentStepIndex + 1
    }))
  }

  const reset = () => {
    setState(initialState)
  }

  const value: AppContextType = {
    state,
    setIngredients,
    setRecipes,
    selectRecipe,
    nextStep,
    reset
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider')
  }
  return context
}
