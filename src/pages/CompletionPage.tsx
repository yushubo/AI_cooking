import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useEffect } from 'react'
import { NavigationHint } from '../components/NavigationHint'
import './CompletionPage.css'

export const CompletionPage = () => {
  const navigate = useNavigate()
  const { state, reset } = useAppContext()
  const { selectedRecipe, ingredients } = state

  // Navigation guard: redirect to home if no ingredients or no recipe selected
  useEffect(() => {
    if (ingredients.length === 0 || !selectedRecipe) {
      navigate('/', { replace: true })
    }
  }, [selectedRecipe, ingredients, navigate])

  const handleRestart = () => {
    reset()
    navigate('/')
  }

  if (!selectedRecipe) {
    return null
  }

  return (
    <div className="completion-page">
      <NavigationHint currentStep={4} />
      <div className="page-container">
        <div className="celebration-icon">🎉</div>
        <h1>恭喜完成！</h1>
        <p className="completion-message">
          你已经成功完成了
        </p>
        <div className="recipe-name-display">
          {selectedRecipe.name}
        </div>
        <p className="encouragement">
          太棒了！你已经掌握了这道菜的做法，快去享受美食吧！
        </p>
        
        <button className="restart-button" onClick={handleRestart}>
          🍳 重新开始
        </button>
      </div>
    </div>
  )
}
