import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'
import * as api from '../services/api'
import { Recipe } from '../types'

// Mock recipes for testing
const mockRecipes: Recipe[] = [
  {
    id: 'fanqie-chaojidan',
    name: '番茄炒蛋',
    description: '经典家常菜，简单易做',
    time: '15分钟',
    difficulty: '简单',
    ingredients: ['鸡蛋', '番茄', '葱'],
    steps: [
      '第1关：将番茄切块，鸡蛋打散',
      '第2关：热锅倒油，炒鸡蛋至凝固盛出',
      '第3关：锅中加油，炒番茄至软烂',
      '第4关：加入鸡蛋翻炒均匀',
      '第5关：加盐调味，撒葱花出锅'
    ],
    tips: '鸡蛋要充分打散，炒出来更嫩滑'
  },
  {
    id: 'qingchao-shicai',
    name: '清炒时蔬',
    description: '健康营养，清爽可口',
    time: '10分钟',
    difficulty: '简单',
    ingredients: ['白菜', '蒜'],
    steps: [
      '第1关：白菜洗净切段，蒜切片',
      '第2关：热锅倒油，爆香蒜片',
      '第3关：加入白菜大火快炒',
      '第4关：加盐调味出锅'
    ]
  }
]

const mockReward = {
  rewardText: '恭喜你完成了番茄炒蛋！🎉',
  achievementTitle: '番茄炒蛋大师',
  encouragement: '继续加油，更多美味等你解锁！'
}

describe('AI Cooking Challenge - Integration Tests', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks()
  })

  describe('Complete User Flow', () => {
    it('should complete the full user journey from ingredient input to completion', async () => {
      const user = userEvent.setup()

      // Mock API calls
      vi.spyOn(api, 'generateRecipes').mockResolvedValue(mockRecipes)
      vi.spyOn(api, 'generateReward').mockResolvedValue(mockReward)

      // Render the app
      render(<App />)

      // Step 1: Ingredient Input Page
      expect(screen.getByRole('heading', { name: /输入食材/i })).toBeInTheDocument()
      
      // Add ingredients
      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      const addButton = screen.getByRole('button', { name: '添加' })

      await user.type(input, '鸡蛋')
      await user.click(addButton)
      expect(screen.getByText('鸡蛋')).toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '番茄')
      await user.click(addButton)
      expect(screen.getByText('番茄')).toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '葱')
      await user.click(addButton)
      expect(screen.getByText('葱')).toBeInTheDocument()

      // Submit ingredients
      const submitButton = screen.getByRole('button', { name: '生成菜谱' })
      await user.click(submitButton)

      // Wait for API call
      await waitFor(() => {
        expect(api.generateRecipes).toHaveBeenCalledWith(['鸡蛋', '番茄', '葱'])
      })

      // Step 2: Recipe Selection Page
      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
      })
      expect(screen.getByText('清炒时蔬')).toBeInTheDocument()
      expect(screen.getByText(/经典家常菜，简单易做/i)).toBeInTheDocument()

      // Select a recipe
      const selectButtons = screen.getAllByRole('button', { name: /开始挑战/i })
      await user.click(selectButtons[0])

      // Step 3: Challenge Step Page
      await waitFor(() => {
        expect(screen.getByText(/第 1\/5 关/i)).toBeInTheDocument()
      })
      expect(screen.getByText(/将番茄切块，鸡蛋打散/i)).toBeInTheDocument()

      // Navigate through steps
      let nextButton = screen.getByRole('button', { name: /下一步/i })
      
      await user.click(nextButton)
      await waitFor(() => {
        expect(screen.getByText(/第 2\/5 关/i)).toBeInTheDocument()
      })
      expect(screen.getByText(/热锅倒油，炒鸡蛋至凝固盛出/i)).toBeInTheDocument()

      nextButton = screen.getByRole('button', { name: /下一步/i })
      await user.click(nextButton)
      await waitFor(() => {
        expect(screen.getByText(/第 3\/5 关/i)).toBeInTheDocument()
      })

      nextButton = screen.getByRole('button', { name: /下一步/i })
      await user.click(nextButton)
      await waitFor(() => {
        expect(screen.getByText(/第 4\/5 关/i)).toBeInTheDocument()
      })

      nextButton = screen.getByRole('button', { name: /下一步/i })
      await user.click(nextButton)
      await waitFor(() => {
        expect(screen.getByText(/第 5\/5 关/i)).toBeInTheDocument()
      })

      // Complete the last step
      const completeButton = screen.getByRole('button', { name: /完成挑战/i })
      await user.click(completeButton)

      // Step 4: Completion Page
      await waitFor(() => {
        expect(screen.getByText(/恭喜完成/i)).toBeInTheDocument()
      })
      expect(screen.getByText(/番茄炒蛋/i)).toBeInTheDocument()

      // Restart the flow
      const restartButton = screen.getByRole('button', { name: /重新开始/i })
      await user.click(restartButton)

      // Should return to ingredient input page
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /输入食材/i })).toBeInTheDocument()
      })
    })
  })

  describe('Page Navigation and State Transfer', () => {
    it('should maintain state when navigating between pages', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'generateRecipes').mockResolvedValue(mockRecipes)

      render(<App />)

      // Add ingredients
      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      const addButton = screen.getByRole('button', { name: '添加' })

      await user.type(input, '鸡蛋')
      await user.click(addButton)
      await user.clear(input)
      await user.type(input, '番茄')
      await user.click(addButton)

      // Submit and navigate to recipe selection
      const submitButton = screen.getByRole('button', { name: '生成菜谱' })
      await user.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
      })

      // Go back to ingredient input
      const backButton = screen.getByRole('button', { name: /返回/i })
      await user.click(backButton)

      // Ingredients should still be there
      await waitFor(() => {
        expect(screen.getByText('鸡蛋')).toBeInTheDocument()
        expect(screen.getByText('番茄')).toBeInTheDocument()
      })
    })

    it('should allow exiting from challenge mode back to recipe selection', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'generateRecipes').mockResolvedValue(mockRecipes)

      render(<App />)

      // Navigate to recipe selection
      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      await user.type(input, '鸡蛋')
      await user.click(screen.getByRole('button', { name: '添加' }))
      await user.click(screen.getByRole('button', { name: '生成菜谱' }))

      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
      })

      // Select recipe and enter challenge
      const selectButtons = screen.getAllByRole('button', { name: /开始挑战/i })
      await user.click(selectButtons[0])

      await waitFor(() => {
        expect(screen.getByText(/第 1\/5 关/i)).toBeInTheDocument()
      })

      // Exit challenge
      const exitButton = screen.getByRole('button', { name: /退出挑战/i })
      await user.click(exitButton)

      // Should return to recipe selection
      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
        expect(screen.getByText('清炒时蔬')).toBeInTheDocument()
      })
    })
  })

  describe('AI API Integration', () => {
    it('should call generateRecipes API with correct ingredients', async () => {
      const user = userEvent.setup()
      const generateRecipesSpy = vi.spyOn(api, 'generateRecipes').mockResolvedValue(mockRecipes)

      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      const addButton = screen.getByRole('button', { name: '添加' })

      await user.type(input, '鸡蛋')
      await user.click(addButton)
      await user.clear(input)
      await user.type(input, '番茄')
      await user.click(addButton)
      await user.clear(input)
      await user.type(input, '葱')
      await user.click(addButton)

      const submitButton = screen.getByRole('button', { name: '生成菜谱' })
      await user.click(submitButton)

      await waitFor(() => {
        expect(generateRecipesSpy).toHaveBeenCalledTimes(1)
        expect(generateRecipesSpy).toHaveBeenCalledWith(['鸡蛋', '番茄', '葱'])
      })
    })

    it('should display recipes returned from API', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'generateRecipes').mockResolvedValue(mockRecipes)

      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      await user.type(input, '鸡蛋')
      await user.click(screen.getByRole('button', { name: '添加' }))
      await user.click(screen.getByRole('button', { name: '生成菜谱' }))

      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
        expect(screen.getByText('清炒时蔬')).toBeInTheDocument()
        expect(screen.getByText(/经典家常菜，简单易做/i)).toBeInTheDocument()
        expect(screen.getByText(/健康营养，清爽可口/i)).toBeInTheDocument()
      })
    })
  })

  describe('Error Handling', () => {
    it('should show error message when submitting empty ingredient list', async () => {
      render(<App />)

      const submitButton = screen.getByRole('button', { name: '生成菜谱' })
      
      // Button should be disabled when no ingredients
      expect(submitButton).toBeDisabled()
    })

    it('should handle API failure gracefully', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'generateRecipes').mockRejectedValue(new Error('网络连接失败'))

      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      await user.type(input, '鸡蛋')
      await user.click(screen.getByRole('button', { name: '添加' }))
      await user.click(screen.getByRole('button', { name: '生成菜谱' }))

      await waitFor(() => {
        expect(screen.getByText(/网络连接失败/i)).toBeInTheDocument()
      })

      // Should show retry button
      expect(screen.getByRole('button', { name: /重试/i })).toBeInTheDocument()
    })

    it('should allow retry after API failure', async () => {
      const user = userEvent.setup()
      const generateRecipesSpy = vi
        .spyOn(api, 'generateRecipes')
        .mockRejectedValueOnce(new Error('网络连接失败'))
        .mockResolvedValueOnce(mockRecipes)

      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      await user.type(input, '鸡蛋')
      await user.click(screen.getByRole('button', { name: '添加' }))
      await user.click(screen.getByRole('button', { name: '生成菜谱' }))

      // Wait for error
      await waitFor(() => {
        expect(screen.getByText(/网络连接失败/i)).toBeInTheDocument()
      })

      // Retry
      const retryButton = screen.getByRole('button', { name: /重试/i })
      await user.click(retryButton)

      // Should succeed on retry
      await waitFor(() => {
        expect(screen.getByText('番茄炒蛋')).toBeInTheDocument()
      })

      expect(generateRecipesSpy).toHaveBeenCalledTimes(2)
    })

    it('should handle empty recipe list from API', async () => {
      const user = userEvent.setup()
      vi.spyOn(api, 'generateRecipes').mockResolvedValue([])

      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      await user.type(input, '鸡蛋')
      await user.click(screen.getByRole('button', { name: '添加' }))
      await user.click(screen.getByRole('button', { name: '生成菜谱' }))

      await waitFor(() => {
        expect(screen.getByText(/暂时无法生成菜谱/i)).toBeInTheDocument()
      })
    })
  })

  describe('Ingredient Management', () => {
    it('should add and remove ingredients correctly', async () => {
      const user = userEvent.setup()
      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i)
      const addButton = screen.getByRole('button', { name: '添加' })

      // Add ingredients
      await user.type(input, '鸡蛋')
      await user.click(addButton)
      expect(screen.getByText('鸡蛋')).toBeInTheDocument()

      await user.clear(input)
      await user.type(input, '番茄')
      await user.click(addButton)
      expect(screen.getByText('番茄')).toBeInTheDocument()

      // Remove ingredient - find the delete button next to 鸡蛋
      const deleteButtons = screen.getAllByText('✕')
      await user.click(deleteButtons[0])

      await waitFor(() => {
        expect(screen.queryByText('鸡蛋')).not.toBeInTheDocument()
      })
      expect(screen.getByText('番茄')).toBeInTheDocument()
    })

    it('should clear input field after adding ingredient', async () => {
      const user = userEvent.setup()
      render(<App />)

      const input = screen.getByPlaceholderText(/例如：鸡蛋、番茄、葱/i) as HTMLInputElement
      const addButton = screen.getByRole('button', { name: '添加' })

      await user.type(input, '鸡蛋')
      await user.click(addButton)

      expect(input.value).toBe('')
    })
  })
})
