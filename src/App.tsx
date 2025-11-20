import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppProvider } from './context/AppContext'
import { IngredientInputPage } from './pages/IngredientInputPage'
import { RecipeSelectionPage } from './pages/RecipeSelectionPage'
import { ChallengeStepPage } from './pages/ChallengeStepPage'
import { CompletionPage } from './pages/CompletionPage'

// Page title configuration
const pageTitles: Record<string, string> = {
  '/': 'AI 轻厨挑战 - 输入食材',
  '/recipes': 'AI 轻厨挑战 - 选择菜谱',
  '/challenge': 'AI 轻厨挑战 - 烹饪挑战',
  '/completion': 'AI 轻厨挑战 - 完成'
}

// Component to handle page title updates
function PageTitleUpdater() {
  const location = useLocation()
  
  useEffect(() => {
    const title = pageTitles[location.pathname] || 'AI 轻厨挑战'
    document.title = title
  }, [location])
  
  return null
}

function AppRoutes() {
  return (
    <>
      <PageTitleUpdater />
      <Routes>
        <Route path="/" element={<IngredientInputPage />} />
        <Route path="/recipes" element={<RecipeSelectionPage />} />
        <Route path="/challenge" element={<ChallengeStepPage />} />
        <Route path="/completion" element={<CompletionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  )
}

export default App
