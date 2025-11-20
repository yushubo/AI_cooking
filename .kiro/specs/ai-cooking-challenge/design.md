# 设计文档

## 概述

「AI 轻厨挑战」是一个单页应用（SPA），采用前端主导的架构，通过 4 个页面组件实现线性的用户流程。系统使用 AI API 根据用户输入的食材生成菜谱建议，并通过游戏化的关卡模式引导用户完成烹饪。

## 架构

### 技术栈
- **前端框架**: React（或 Vue.js）
- **状态管理**: React Context API（轻量级状态共享）
- **路由**: React Router（页面导航）
- **样式**: CSS Modules 或 Tailwind CSS
- **AI 集成**: OpenAI API 或类似的 LLM API

### 系统架构图

```mermaid
graph TB
    A[用户] --> B[前端应用]
    B --> C[食材输入页]
    B --> D[菜谱选择页]
    B --> E[挑战步骤页]
    B --> F[完成页]
    B --> G[状态管理层]
    G --> H[AI API 服务]
```

## 组件和接口

### 页面组件

#### 1. 食材输入页 (IngredientInputPage)

**功能**:
- 输入框：用户输入食材名称
- 添加按钮：将食材添加到列表
- 食材列表：展示已添加的食材，每项带删除按钮
- 提交按钮：发送食材列表到 AI 生成菜谱

**状态**:
```typescript
{
  ingredients: string[],
  inputValue: string,
  isLoading: boolean
}
```

**交互流程**:
1. 用户输入食材 → 点击添加 → 食材加入列表
2. 用户点击删除 → 从列表移除食材
3. 用户点击提交 → 调用 AI API → 跳转到菜谱选择页

#### 2. 菜谱选择页 (RecipeSelectionPage)

**功能**:
- 展示 1-3 个 AI 生成的菜谱卡片
- 每个卡片显示：菜名、简要描述
- 选择按钮：进入该菜谱的挑战模式
- 返回按钮：回到食材输入页

**状态**:
```typescript
{
  recipes: Recipe[],
  selectedRecipe: Recipe | null
}

interface Recipe {
  id: string,
  name: string,
  description: string,
  steps: string[]
}
```

**交互流程**:
1. 页面加载 → 展示 AI 生成的菜谱
2. 用户点击选择 → 保存选中菜谱 → 跳转到挑战步骤页

#### 3. 挑战步骤页 (ChallengeStepPage)

**功能**:
- 显示当前关卡编号（如 "第 1/5 关"）
- 展示当前步骤的烹饪指导文本
- 下一步按钮：进入下一关卡
- 退出按钮：返回菜谱选择页

**状态**:
```typescript
{
  currentStepIndex: number,
  totalSteps: number,
  currentStepText: string
}
```

**交互流程**:
1. 页面加载 → 显示第一个步骤
2. 用户点击下一步 → 步骤索引 +1 → 更新步骤内容
3. 最后一步完成 → 跳转到完成页

#### 4. 完成页 (CompletionPage)

**功能**:
- 祝贺信息（如 "🎉 恭喜完成！"）
- 显示完成的菜品名称
- 重新开始按钮：返回食材输入页

**状态**:
```typescript
{
  completedRecipeName: string
}
```

### 状态管理

使用 React Context 管理全局状态：

```typescript
interface AppState {
  ingredients: string[],
  recipes: Recipe[],
  selectedRecipe: Recipe | null,
  currentStepIndex: number
}

interface AppActions {
  setIngredients: (ingredients: string[]) => void,
  setRecipes: (recipes: Recipe[]) => void,
  selectRecipe: (recipe: Recipe) => void,
  nextStep: () => void,
  reset: () => void
}
```

### AI API 集成

#### API 请求结构

**端点**: `/api/generate-recipes`

**请求**:
```json
{
  "ingredients": ["鸡蛋", "番茄", "葱"]
}
```

**响应**:
```json
{
  "recipes": [
    {
      "id": "1",
      "name": "番茄炒蛋",
      "description": "经典家常菜，简单易做",
      "steps": [
        "将番茄切块，鸡蛋打散",
        "热锅倒油，炒鸡蛋至凝固盛出",
        "锅中加油，炒番茄至软烂",
        "加入鸡蛋翻炒均匀",
        "加盐调味，撒葱花出锅"
      ]
    }
  ]
}
```

#### AI Prompt 设计

```
你是一个烹饪助手。用户提供了以下食材：{ingredients}

请生成 1-3 个简单的菜谱，每个菜谱需要包含：
1. 菜名
2. 简短描述（一句话）
3. 3-7 个简单的烹饪步骤

要求：
- 菜谱必须简单易做，适合新手
- 步骤要清晰具体
- 尽量使用用户提供的食材
- 如果食材不足，可以建议添加常见调料

请以 JSON 格式返回，格式如下：
{
  "recipes": [
    {
      "name": "菜名",
      "description": "描述",
      "steps": ["步骤1", "步骤2", ...]
    }
  ]
}
```

## 数据模型

### Recipe（菜谱）
```typescript
interface Recipe {
  id: string;           // 唯一标识
  name: string;         // 菜名
  description: string;  // 简要描述
  steps: string[];      // 烹饪步骤数组
}
```

### AppState（应用状态）
```typescript
interface AppState {
  ingredients: string[];      // 用户输入的食材列表
  recipes: Recipe[];          // AI 生成的菜谱列表
  selectedRecipe: Recipe | null;  // 用户选中的菜谱
  currentStepIndex: number;   // 当前挑战关卡索引
}
```

## 页面流程图

```mermaid
graph LR
    A[食材输入页] -->|提交食材| B[菜谱选择页]
    B -->|选择菜谱| C[挑战步骤页]
    C -->|完成所有步骤| D[完成页]
    D -->|重新开始| A
    B -->|返回| A
    C -->|退出| B
```

## 错误处理

### AI API 调用失败
- **场景**: 网络错误、API 超时、返回格式错误
- **处理**: 在食材输入页显示错误提示："生成菜谱失败，请重试"
- **用户操作**: 提供重试按钮

### 空食材列表
- **场景**: 用户未添加任何食材就点击提交
- **处理**: 显示提示信息："请至少添加一个食材"
- **用户操作**: 阻止提交，要求用户添加食材

### 无可用菜谱
- **场景**: AI 返回空菜谱列表
- **处理**: 显示提示："暂时无法生成菜谱，请尝试添加更多食材"
- **用户操作**: 提供返回按钮回到食材输入页

## 测试策略

### 单元测试
- 测试状态管理逻辑（添加/删除食材、选择菜谱、步骤导航）
- 测试 AI API 调用函数的请求和响应解析

### 集成测试
- 测试完整的用户流程：食材输入 → 菜谱选择 → 挑战完成
- 测试页面间的数据传递和状态同步

### 用户体验测试
- 验证页面导航的流畅性
- 验证错误提示的清晰度
- 验证移动端响应式布局

## 实现优先级

### MVP 核心功能（必须）
1. 4 个页面的基础 UI 和导航
2. 食材输入和列表管理
3. AI API 集成和菜谱生成
4. 挑战模式的步骤导航
5. 基础错误处理

### 可选增强功能（后续迭代）
- 食材自动补全建议
- 菜谱收藏功能
- 烹饪计时器
- 完成页面的分享功能
- 多语言支持
