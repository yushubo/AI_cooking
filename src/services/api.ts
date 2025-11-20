import { Recipe, RecipeGenerationResponse, RewardData } from '../types'

// API 配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.openai.com/v1/chat/completions'
const API_KEY = import.meta.env.VITE_OPENAI_API_KEY || ''
const MODEL_NAME = import.meta.env.VITE_MODEL_NAME || 'gpt-4'
const REQUEST_TIMEOUT = 60000 // 60 秒超时（硅基流动可能需要更长时间）
const MAX_RETRIES = 1 // 最大重试次数

// System Prompts
const RECIPE_GENERATION_SYSTEM_PROMPT = `你是一个专业的烹饪助手，擅长根据现有食材推荐简单易做的家常菜。你的任务是根据用户提供的食材列表，生成 1 到 3 个适合新手的简单菜谱。

要求：
1. 菜谱必须简单易做，适合烹饪新手
2. 尽量使用用户提供的食材作为主要食材
3. 可以适当添加常见的基础调料（盐、油、酱油等）
4. 每个菜谱包含 4-7 个清晰的烹饪步骤
5. 步骤要具体、可操作，使用游戏化的语言
6. 预估烹饪时间要真实合理
7. 难度评级：简单、中等、困难

重要：你必须只返回纯 JSON 格式，不要包含任何其他文字、markdown 标记或代码块标记。直接返回 JSON 对象。

JSON 格式示例：
{"recipes":[{"id":"fanqie-chaojidan","name":"番茄炒蛋","description":"经典家常菜","time":"15分钟","difficulty":"简单","ingredients":["鸡蛋","番茄"],"steps":["第1关：将番茄切块","第2关：炒鸡蛋"],"tips":"鸡蛋要打散"}]}`

const REWARD_GENERATION_SYSTEM_PROMPT = `你是一个鼓励大师，擅长为完成烹饪挑战的用户生成温暖、有趣的祝贺语和成就称号。你的任务是根据用户完成的菜品，生成一句祝贺评价和一个成就称号。

要求：
1. 祝贺语要温暖、鼓励、积极向上
2. 祝贺语长度：15-30 字
3. 成就称号要有趣、贴合菜品特点
4. 成就称号格式："XXX达人" 或 "XXX大师" 或 "XXX高手"
5. 语言要亲切自然，不要过于正式
6. 可以适当加入 emoji 表情

重要：你必须只返回纯 JSON 格式，不要包含任何其他文字、markdown 标记或代码块标记。

JSON 格式示例：
{"rewardText":"恭喜你完成了番茄炒蛋！🎉","achievementTitle":"番茄炒蛋大师","encouragement":"继续加油！"}`

/**
 * 构建菜谱生成的用户 prompt
 */
function buildRecipeUserPrompt(ingredients: string[]): string {
  return `用户冰箱里有以下食材：
${ingredients.join('、')}

请根据这些食材，为我推荐 1-3 个简单的菜谱。`
}

/**
 * 构建奖励生成的用户 prompt
 */
function buildRewardUserPrompt(recipeName: string): string {
  return `用户刚刚完成了「${recipeName}」的烹饪挑战，请为 TA 生成祝贺语和成就称号。`
}

/**
 * 通用的 AI API 调用函数，带超时和重试机制
 */
async function callAIAPI(
  systemPrompt: string,
  userPrompt: string,
  temperature: number = 0.7,
  retryCount: number = 0
): Promise<any> {
  // 验证 API Key
  if (!API_KEY) {
    throw new Error('API Key 未配置，请在 .env 文件中设置 VITE_OPENAI_API_KEY')
  }

  // 创建超时控制器
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)

  try {
    const requestBody: any = {
      model: MODEL_NAME,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature,
      max_tokens: 2000,
      stream: false
    }

    // 只有 OpenAI 支持 response_format，硅基流动不支持
    if (API_BASE_URL.includes('openai.com')) {
      requestBody.response_format = { type: 'json_object' }
    }

    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    // 处理 HTTP 错误
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        `API 请求失败: ${response.status} ${response.statusText}. ${
          errorData.error?.message || ''
        }`
      )
    }

    const data = await response.json()

    // 验证响应格式
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('API 返回格式错误')
    }

    // 解析 JSON 响应
    let content = data.choices[0].message.content
    
    // 清理可能的 markdown 代码块标记
    content = content.trim()
    if (content.startsWith('```json')) {
      content = content.replace(/^```json\s*/, '').replace(/\s*```$/, '')
    } else if (content.startsWith('```')) {
      content = content.replace(/^```\s*/, '').replace(/\s*```$/, '')
    }
    
    return JSON.parse(content.trim())
  } catch (error: any) {
    clearTimeout(timeoutId)

    // 处理超时错误
    if (error.name === 'AbortError') {
      if (retryCount < MAX_RETRIES) {
        console.warn(`请求超时，正在重试 (${retryCount + 1}/${MAX_RETRIES})...`)
        return callAIAPI(systemPrompt, userPrompt, temperature, retryCount + 1)
      }
      throw new Error('请求超时，请检查网络连接后重试')
    }

    // 处理网络错误并重试
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      if (retryCount < MAX_RETRIES) {
        console.warn(`网络错误，正在重试 (${retryCount + 1}/${MAX_RETRIES})...`)
        // 等待一段时间后重试
        await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)))
        return callAIAPI(systemPrompt, userPrompt, temperature, retryCount + 1)
      }
      throw new Error('网络连接失败，请检查网络后重试')
    }

    // 处理 JSON 解析错误
    if (error instanceof SyntaxError) {
      throw new Error('AI 返回数据格式错误，请重试')
    }

    // 其他错误直接抛出
    throw error
  }
}

/**
 * 生成菜谱
 * @param ingredients 食材列表
 * @returns 菜谱数组
 */
export async function generateRecipes(ingredients: string[]): Promise<Recipe[]> {
  // 验证输入
  if (!ingredients || ingredients.length === 0) {
    throw new Error('请至少提供一个食材')
  }

  try {
    const userPrompt = buildRecipeUserPrompt(ingredients)
    const result: RecipeGenerationResponse = await callAIAPI(
      RECIPE_GENERATION_SYSTEM_PROMPT,
      userPrompt,
      0.7
    )

    // 验证返回数据
    if (!result.recipes || !Array.isArray(result.recipes) || result.recipes.length === 0) {
      throw new Error('未能生成菜谱，请尝试添加更多食材')
    }

    // 验证每个菜谱的必需字段
    result.recipes.forEach((recipe, index) => {
      if (!recipe.id || !recipe.name || !recipe.steps || recipe.steps.length === 0) {
        throw new Error(`菜谱 ${index + 1} 数据不完整`)
      }
    })

    return result.recipes
  } catch (error: any) {
    console.error('生成菜谱失败:', error)
    throw new Error(error.message || '生成菜谱失败，请重试')
  }
}

/**
 * 生成完成奖励
 * @param recipeName 完成的菜谱名称
 * @returns 奖励数据
 */
export async function generateReward(recipeName: string): Promise<RewardData> {
  // 验证输入
  if (!recipeName) {
    throw new Error('菜谱名称不能为空')
  }

  try {
    const userPrompt = buildRewardUserPrompt(recipeName)
    const result: RewardData = await callAIAPI(
      REWARD_GENERATION_SYSTEM_PROMPT,
      userPrompt,
      0.8
    )

    // 验证返回数据
    if (!result.rewardText || !result.achievementTitle) {
      throw new Error('奖励数据不完整')
    }

    return result
  } catch (error: any) {
    console.error('生成奖励失败:', error)
    // 奖励生成失败时返回默认值，不影响用户体验
    return {
      rewardText: `恭喜你完成了「${recipeName}」！🎉`,
      achievementTitle: '烹饪新星',
      encouragement: '继续加油，更多美味等你解锁！'
    }
  }
}
