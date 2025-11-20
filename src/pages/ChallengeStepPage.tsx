import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useEffect } from 'react'
import { NavigationHint } from '../components/NavigationHint'
import './ChallengeStepPage.css'

export const ChallengeStepPage = () => {
  const navigate = useNavigate()
  const { state, nextStep } = useAppContext()
  const { selectedRecipe, currentStepIndex, ingredients } = state

  // Navigation guard: redirect to home if no ingredients, or to recipes if no recipe selected
  useEffect(() => {
    if (ingredients.length === 0) {
      navigate('/', { replace: true })
    } else if (!selectedRecipe) {
      navigate('/recipes', { replace: true })
    }
  }, [selectedRecipe, ingredients, navigate])

  // Auto-redirect to completion page after last step
  useEffect(() => {
    if (selectedRecipe && currentStepIndex >= selectedRecipe.steps.length) {
      navigate('/completion')
    }
  }, [currentStepIndex, selectedRecipe, navigate])

  if (!selectedRecipe) {
    return null
  }

  const totalSteps = selectedRecipe.steps.length
  const currentStep = currentStepIndex + 1
  const currentStepText = selectedRecipe.steps[currentStepIndex]
  const isLastStep = currentStepIndex === totalSteps - 1

  const handleNext = () => {
    nextStep()
  }

  const handleExit = () => {
    navigate('/recipes')
  }

  return (
    <div className="challenge-step-page">
      <NavigationHint currentStep={3} />
      <div className="page-container">
        <div className="header">
          <h1>🔥 烹饪挑战</h1>
          <h2 className="recipe-name">{selectedRecipe.name}</h2>
        </div>

        <div className="step-indicator">
          <span className="step-number">第 {currentStep}/{totalSteps} 关</span>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        <div className="step-content">
          <div className="step-icon">👨‍🍳</div>
          <p className="step-text">{currentStepText}</p>
        </div>

        <div className="actions">
          <button className="next-button" onClick={handleNext}>
            {isLastStep ? '完成挑战 🎉' : '下一步 →'}
          </button>
          <button className="exit-button" onClick={handleExit}>
            退出挑战
          </button>
        </div>
      </div>
    </div>
  )
}
