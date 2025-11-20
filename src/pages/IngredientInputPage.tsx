import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { generateRecipes } from '../services/api'
import { NavigationHint } from '../components/NavigationHint'
import './IngredientInputPage.css'

export const IngredientInputPage = () => {
  const { state, setIngredients, setRecipes } = useAppContext()
  const navigate = useNavigate()
  
  const [inputValue, setInputValue] = useState('')
  const [ingredients, setLocalIngredients] = useState<string[]>(state.ingredients)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAddIngredient = () => {
    const trimmedValue = inputValue.trim()
    if (trimmedValue && !ingredients.includes(trimmedValue)) {
      setLocalIngredients([...ingredients, trimmedValue])
      setInputValue('')
      setError('')
    }
  }

  const handleDeleteIngredient = (index: number) => {
    setLocalIngredients(ingredients.filter((_, i) => i !== index))
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleAddIngredient()
    }
  }

  const handleSubmit = async () => {
    // Validate empty list
    if (ingredients.length === 0) {
      setError('请至少添加一个食材')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      // Update global state with ingredients
      setIngredients(ingredients)
      
      // Call AI API to generate recipes
      const recipes = await generateRecipes(ingredients)
      
      // Check if recipes were generated
      if (!recipes || recipes.length === 0) {
        setError('暂时无法生成菜谱，请尝试添加更多食材')
        return
      }
      
      // Update global state with recipes
      setRecipes(recipes)
      
      // Navigate to recipe selection page
      navigate('/recipes')
    } catch (err: any) {
      // Display user-friendly error message
      const errorMessage = err.message || '生成菜谱失败，请重试'
      setError(errorMessage)
      console.error('Failed to generate recipes:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRetry = () => {
    setError('')
    handleSubmit()
  }

  return (
    <div className="ingredient-input-page">
      <NavigationHint currentStep={1} />
      <div className="page-container">
        <h1>输入食材</h1>
        <p className="subtitle">告诉我你冰箱里有什么，我来帮你做菜！</p>

        <div className="input-section">
          <div className="input-group">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="例如：鸡蛋、番茄、葱..."
              className="ingredient-input"
              disabled={isLoading}
            />
            <button 
              onClick={handleAddIngredient}
              className="add-button"
              disabled={isLoading || !inputValue.trim()}
            >
              添加
            </button>
          </div>

          {error && (
            <div className="error-message">
              <span>{error}</span>
              {!isLoading && error.includes('失败') && (
                <button onClick={handleRetry} className="retry-button">
                  重试
                </button>
              )}
            </div>
          )}
        </div>

        <div className="ingredients-list">
          {ingredients.length === 0 ? (
            <p className="empty-message">还没有添加食材，快来添加吧！</p>
          ) : (
            <ul>
              {ingredients.map((ingredient, index) => (
                <li key={index} className="ingredient-item">
                  <span>{ingredient}</span>
                  <button
                    onClick={() => handleDeleteIngredient(index)}
                    className="delete-button"
                    disabled={isLoading}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={handleSubmit}
          className="submit-button"
          disabled={isLoading || ingredients.length === 0}
        >
          {isLoading ? (
            <span className="loading-content">
              <span className="spinner"></span>
              正在生成菜谱...
            </span>
          ) : (
            '生成菜谱'
          )}
        </button>
      </div>
    </div>
  )
}
