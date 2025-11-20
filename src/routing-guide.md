# 路由和导航指南

## 路由配置

应用使用 React Router v6 实现页面导航，配置在 `src/App.tsx` 中。

### 路由表

| 路径 | 组件 | 页面标题 | 说明 |
|------|------|---------|------|
| `/` | IngredientInputPage | AI 轻厨挑战 - 输入食材 | 食材输入页面（起始页） |
| `/recipes` | RecipeSelectionPage | AI 轻厨挑战 - 选择菜谱 | 菜谱选择页面 |
| `/challenge` | ChallengeStepPage | AI 轻厨挑战 - 烹饪挑战 | 挑战步骤页面 |
| `/completion` | CompletionPage | AI 轻厨挑战 - 完成 | 完成页面 |
| `*` | Navigate to `/` | - | 未匹配路由重定向到首页 |

## 线性流程

应用遵循严格的线性流程，确保用户按正确顺序访问页面：

```
食材输入 (/) → 菜谱选择 (/recipes) → 烹饪挑战 (/challenge) → 完成 (/completion)
```

## 导航守卫

每个页面都实现了导航守卫，确保用户不能跳过必要的步骤：

### 1. 食材输入页 (`/`)
- 无守卫（起始页）
- 用户可以随时访问

### 2. 菜谱选择页 (`/recipes`)
- **守卫条件**: 必须有食材列表
- **失败行为**: 重定向到 `/`（食材输入页）

### 3. 烹饪挑战页 (`/challenge`)
- **守卫条件**: 
  - 必须有食材列表
  - 必须选择了菜谱
- **失败行为**: 
  - 无食材 → 重定向到 `/`
  - 无菜谱 → 重定向到 `/recipes`

### 4. 完成页 (`/completion`)
- **守卫条件**: 
  - 必须有食材列表
  - 必须选择了菜谱
- **失败行为**: 重定向到 `/`

## 数据传递

页面间的数据通过全局状态管理（AppContext）传递：

```typescript
interface AppState {
  ingredients: string[]        // 食材列表
  recipes: Recipe[]           // AI 生成的菜谱
  selectedRecipe: Recipe | null  // 用户选择的菜谱
  currentStepIndex: number    // 当前挑战步骤索引
}
```

### 数据流转

1. **食材输入页** → 设置 `ingredients`，调用 API 设置 `recipes`
2. **菜谱选择页** → 设置 `selectedRecipe`，重置 `currentStepIndex`
3. **烹饪挑战页** → 更新 `currentStepIndex`
4. **完成页** → 调用 `reset()` 清空所有状态

## 导航提示组件

每个页面顶部都显示 `NavigationHint` 组件，展示当前进度：

```
[1 输入食材] → [2 选择菜谱] → [3 烹饪挑战] → [4 完成]
```

- **当前步骤**: 橙色高亮
- **已完成步骤**: 绿色带勾
- **未完成步骤**: 灰色

## 页面标题

页面标题通过 `PageTitleUpdater` 组件自动更新，根据当前路由设置浏览器标签标题。

## 返回和退出功能

- **菜谱选择页**: 提供"返回食材输入"按钮
- **烹饪挑战页**: 提供"退出挑战"按钮（返回菜谱选择）
- **完成页**: 提供"重新开始"按钮（重置状态并返回首页）

## 实现细节

### 使用 React Router Hooks

```typescript
import { useNavigate } from 'react-router-dom'

const navigate = useNavigate()

// 编程式导航
navigate('/recipes')

// 替换当前历史记录（用于守卫重定向）
navigate('/', { replace: true })
```

### 导航守卫实现示例

```typescript
useEffect(() => {
  if (ingredients.length === 0) {
    navigate('/', { replace: true })
  }
}, [ingredients, navigate])
```

## 需求映射

此实现满足以下需求：

- **需求 5.1**: 实现 4 个页面路由
- **需求 5.2**: 按照线性流程组织页面
- **需求 5.3**: 通过 AppContext 在页面间传递数据
- **需求 5.4**: 提供清晰的页面标题和导航提示（NavigationHint 组件）
