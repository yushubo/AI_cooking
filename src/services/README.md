# AI API 服务层

本模块提供与 AI API 交互的功能，用于生成菜谱和完成奖励。

## 功能

### 1. 生成菜谱 (`generateRecipes`)

根据用户提供的食材列表，调用 AI API 生成 1-3 个简单菜谱。

**使用示例：**

```typescript
import { generateRecipes } from './services/api'

const ingredients = ['鸡蛋', '番茄', '葱']
const recipes = await generateRecipes(ingredients)
```

**返回数据结构：**

```typescript
interface Recipe {
  id: string              // 唯一标识符
  name: string            // 菜名
  description: string     // 简短描述
  time: string            // 预估时间（如：15分钟）
  difficulty: '简单' | '中等' | '困难'
  ingredients: string[]   // 所需食材
  steps: string[]         // 烹饪步骤（游戏化语言）
  tips?: string           // 烹饪小贴士（可选）
}
```

### 2. 生成完成奖励 (`generateReward`)

用户完成烹饪挑战后，生成个性化的祝贺语和成就称号。

**使用示例：**

```typescript
import { generateReward } from './services/api'

const reward = await generateReward('番茄炒蛋')
```

**返回数据结构：**

```typescript
interface RewardData {
  rewardText: string          // 祝贺评价文本
  achievementTitle: string    // 成就称号
  encouragement?: string      // 额外鼓励语（可选）
}
```

## 配置

### 环境变量

在项目根目录创建 `.env` 文件，配置 OpenAI API Key：

```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

获取 API Key：https://platform.openai.com/api-keys

### API 配置参数

可以在 `api.ts` 中修改以下配置：

- `API_BASE_URL`: API 端点地址（默认：OpenAI）
- `REQUEST_TIMEOUT`: 请求超时时间（默认：30秒）
- `MAX_RETRIES`: 最大重试次数（默认：2次）

## 错误处理

### 常见错误

1. **API Key 未配置**
   - 错误信息：`API Key 未配置，请在 .env 文件中设置 VITE_OPENAI_API_KEY`
   - 解决方法：创建 `.env` 文件并配置 API Key

2. **请求超时**
   - 错误信息：`请求超时，请检查网络连接后重试`
   - 解决方法：检查网络连接，系统会自动重试

3. **网络连接失败**
   - 错误信息：`网络连接失败，请检查网络后重试`
   - 解决方法：检查网络连接，系统会自动重试

4. **食材列表为空**
   - 错误信息：`请至少提供一个食材`
   - 解决方法：确保传入至少一个食材

5. **未能生成菜谱**
   - 错误信息：`未能生成菜谱，请尝试添加更多食材`
   - 解决方法：添加更多食材或重试

### 重试机制

- 网络错误和超时会自动重试最多 2 次
- 每次重试之间有递增的延迟时间
- 重试失败后会抛出友好的错误信息

## AI Prompt 设计

### 菜谱生成 Prompt

- **Temperature**: 0.7（平衡创意和准确性）
- **Response Format**: JSON Object
- **要求**：
  - 菜谱简单易做，适合新手
  - 步骤使用游戏化语言（"第X关"）
  - 每个菜谱 4-7 个步骤
  - 包含时间、难度、食材等完整信息

### 奖励生成 Prompt

- **Temperature**: 0.8（更有创意和趣味性）
- **Response Format**: JSON Object
- **要求**：
  - 祝贺语温暖、鼓励、积极向上
  - 成就称号有趣、贴合菜品特点
  - 可以包含 emoji 表情

## 性能优化建议

1. **使用 gpt-3.5-turbo**：成本更低，速度更快（适合 MVP）
2. **缓存结果**：对常见食材组合缓存菜谱结果
3. **预设模板**：为奖励生成提供默认模板作为降级方案

## 测试

### 手动测试场景

1. **基础食材**：`['鸡蛋', '米饭', '葱']` → 应生成蛋炒饭等
2. **食材较少**：`['鸡蛋']` → 应生成水煮蛋、煎蛋等
3. **食材丰富**：`['鸡蛋', '番茄', '葱', '土豆', '青椒']` → 应生成多样化菜谱
4. **特殊食材**：`['豆腐', '香菇', '青菜']` → 应生成素食菜谱

### 错误场景测试

1. 空食材列表
2. API Key 未配置
3. 网络断开
4. API 返回格式错误
