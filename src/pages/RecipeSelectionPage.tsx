import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import { NavigationHint } from '../components/NavigationHint'
import './RecipeSelectionPage.css'

export const RecipeSelectionPage = () => {
  const navigate = useNavigate()
  const { state, selectRecipe } = useAppContext()
  const { recipes, ingredients } = state

  // Navigation guard: redirect to home if no ingredients
  useEffect(() => {
    if (ingredients.length === 0) {
      navigate('/', { replace: true })
    }
  }, [ingredients, navigate])

  const handleSelectRecipe = (recipe: typeof recipes[0]) => {
    selectRecipe(recipe)
    navigate('/challenge')
  }

  const handleBack = () => {
    navigate('/')
  }

  // If no recipes available, show error state
  if (!recipes || recipes.length === 0) {
    return (
      <div className="recipe-selection-page">
        <NavigationHint currentStep={2} />
        <div className="page-container">
          <div className="empty-state">
            <div className="empty-icon">😕</div>
            <h1>暂无菜谱</h1>
            <p className="subtitle">暂时无法生成菜谱，请尝试添加更多食材</p>
            <button className="back-button" onClick={handleBack}>
              ← 返回食材输入
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="recipe-selection-page">
      <NavigationHint currentStep={2} />
      <div className="page-container">
        <h1>🍳 选择你的菜谱</h1>
        <p className="subtitle">根据你的食材，我们为你推荐了以下菜谱</p>

        <div className="recipes-grid">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="recipe-card">
              <div className="recipe-content">
                <h3 className="recipe-name">{recipe.name}</h3>
                <p className="recipe-description">{recipe.description}</p>
                <div className="recipe-meta">
                  <span className="meta-item">⏱️ {recipe.time}</span>
                  <span className="meta-item">
                    {recipe.difficulty === '简单' ? '⭐' : recipe.difficulty === '中等' ? '⭐⭐' : '⭐⭐⭐'} {recipe.difficulty}
                  </span>
                  <span className="meta-item">
                    📋 {recipe.steps.length} 个步骤
                  </span>
                </div>
                {recipe.ingredients && recipe.ingredients.length > 0 && (
                  <div className="recipe-ingredients">
                    <span className="ingredients-label">🥘 食材：</span>
                    <span className="ingredients-list">{recipe.ingredients.join('、')}</span>
                  </div>
                )}
              </div>
              <button
                className="select-button"
                onClick={() => handleSelectRecipe(recipe)}
              >
                开始挑战 →
              </button>
            </div>
          ))}
        </div>

        <button className="back-button" onClick={handleBack}>
          ← 返回食材输入
        </button>
      </div>
    </div>
  )
}
