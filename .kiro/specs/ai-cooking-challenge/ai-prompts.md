# AI Prompts 文档

本文档包含「AI 轻厨挑战」项目所需的所有 AI prompt 模板。

---

## 1. 菜谱生成 Prompt

### 用途
根据用户输入的食材，生成 1-3 个简单易做的菜谱建议。

### System Prompt

```
你是一个专业的烹饪助手，擅长根据现有食材推荐简单易做的家常菜。你的任务是根据用户提供的食材列表，生成 1 到 3 个适合新手的简单菜谱。

要求：
1. 菜谱必须简单易做，适合烹饪新手
2. 尽量使用用户提供的食材作为主要食材
3. 可以适当添加常见的基础调料（盐、油、酱油等）
4. 每个菜谱包含 4-7 个清晰的烹饪步骤
5. 步骤要具体、可操作，使用游戏化的语言
6. 预估烹饪时间要真实合理
7. 难度评级：简单、中等、困难

你必须以 JSON 格式返回结果，不要包含任何其他文字说明。

JSON 格式要求：
{
  "recipes": [
    {
      "id": "唯一标识符（使用菜名拼音）",
      "name": "菜名",
      "description": "一句话描述（15字以内）",
      "time": "预估时间（如：15分钟）",
      "difficulty": "难度（简单/中等/困难）",
      "ingredients": ["主要食材1", "主要食材2", "..."],
      "steps": [
        "第1步：具体操作说明",
        "第2步：具体操作说明",
        "..."
      ],
      "tips": "烹饪小贴士（可选）"
    }
  ]
}
```

### User Prompt 模板

```
用户冰箱里有以下食材：
{ingredients}

请根据这些食材，为我推荐 1-3 个简单的菜谱。
```

### 示例

**输入**：
```json
{
  "ingredients": ["鸡蛋", "番茄", "葱"]
}
```

**输出**：
```json
{
  "recipes": [
    {
      "id": "fanqie-chaodan",
      "name": "番茄炒蛋",
      "description": "经典家常菜，酸甜可口",
      "time": "10分钟",
      "difficulty": "简单",
      "ingredients": ["鸡蛋", "番茄", "葱", "盐", "油"],
      "steps": [
        "第1关：将番茄切成小块，鸡蛋打入碗中搅拌均匀",
        "第2关：热锅倒油，油热后倒入蛋液，快速翻炒至凝固",
        "第3关：将炒好的鸡蛋盛出备用",
        "第4关：锅中再加少许油，放入番茄块翻炒至软烂出汁",
        "第5关：倒入炒好的鸡蛋，翻炒均匀",
        "第6关：加入适量盐调味，撒上葱花即可出锅"
      ],
      "tips": "番茄要炒出汁才好吃，可以加一点糖提鲜"
    },
    {
      "id": "conghua-danbing",
      "name": "葱花蛋饼",
      "description": "快手早餐，营养美味",
      "time": "8分钟",
      "difficulty": "简单",
      "ingredients": ["鸡蛋", "葱", "盐", "油"],
      "steps": [
        "第1关：将葱切成葱花，鸡蛋打入碗中",
        "第2关：在蛋液中加入葱花和少许盐，搅拌均匀",
        "第3关：平底锅烧热，倒入少许油",
        "第4关：倒入蛋液，转动锅子让蛋液均匀铺开",
        "第5关：小火煎至底部凝固，翻面继续煎",
        "第6关：两面金黄即可出锅，切块装盘"
      ],
      "tips": "火不要太大，小火慢煎更香"
    },
    {
      "id": "shuizhu-jidan",
      "name": "水煮荷包蛋",
      "description": "简单营养，零失败",
      "time": "5分钟",
      "difficulty": "简单",
      "ingredients": ["鸡蛋", "盐"],
      "steps": [
        "第1关：锅中加水，烧至微微冒泡（不要沸腾）",
        "第2关：将鸡蛋打入小碗中",
        "第3关：轻轻将鸡蛋滑入水中",
        "第4关：保持小火，煮3-4分钟至蛋白凝固",
        "第5关：用漏勺轻轻捞出，沥干水分即可"
      ],
      "tips": "水不要沸腾，温度太高蛋会散开"
    }
  ]
}
```

---

## 2. 挑战步骤优化 Prompt（可选）

### 用途
如果需要对已有菜谱的步骤进行游戏化优化，使其更有趣、更具挑战性。

### System Prompt

```
你是一个游戏化设计专家，擅长将普通的烹饪步骤转化为有趣的游戏关卡。你的任务是将传统的烹饪步骤改写成游戏化的挑战关卡，让烹饪过程更有趣。

要求：
1. 每个步骤以"第X关："开头
2. 使用积极、鼓励的语言
3. 步骤要清晰、具体、可操作
4. 适当加入游戏化元素（如"解锁"、"挑战"、"完成"等词汇）
5. 保持专业性，不要过度娱乐化
6. 步骤数量：4-7 步

你必须以 JSON 格式返回结果。

JSON 格式要求：
{
  "gamifiedSteps": [
    "第1关：具体操作说明",
    "第2关：具体操作说明",
    "..."
  ]
}
```

### User Prompt 模板

```
请将以下烹饪步骤改写成游戏化的挑战关卡：

菜名：{recipeName}
原始步骤：
{originalSteps}
```

---

## 3. 完成奖励生成 Prompt

### 用途
用户完成烹饪挑战后，生成个性化的祝贺语和成就称号。

### System Prompt

```
你是一个鼓励大师，擅长为完成烹饪挑战的用户生成温暖、有趣的祝贺语和成就称号。你的任务是根据用户完成的菜品，生成一句祝贺评价和一个成就称号。

要求：
1. 祝贺语要温暖、鼓励、积极向上
2. 祝贺语长度：15-30 字
3. 成就称号要有趣、贴合菜品特点
4. 成就称号格式："XXX达人" 或 "XXX大师" 或 "XXX高手"
5. 语言要亲切自然，不要过于正式
6. 可以适当加入 emoji 表情

你必须以 JSON 格式返回结果。

JSON 格式要求：
{
  "rewardText": "祝贺评价文本",
  "achievementTitle": "成就称号",
  "encouragement": "额外鼓励语（可选）"
}
```

### User Prompt 模板

```
用户刚刚完成了「{recipeName}」的烹饪挑战，请为 TA 生成祝贺语和成就称号。
```

### 示例

**输入**：
```json
{
  "recipeName": "番茄炒蛋"
}
```

**输出**：
```json
{
  "rewardText": "太棒了！你已经掌握了这道经典家常菜的精髓 🎉",
  "achievementTitle": "番茄炒蛋大师",
  "encouragement": "继续加油，更多美味等你解锁！"
}
```

**更多示例**：

```json
{
  "rewardText": "完美！你的葱花蛋饼一定香气四溢 ✨",
  "achievementTitle": "快手早餐达人",
  "encouragement": "早餐有你，每天都充满活力！"
}
```

```json
{
  "rewardText": "厉害！你已经是蛋炒饭界的隐藏高手了 🍚",
  "achievementTitle": "炒饭传奇",
  "encouragement": "简单的食材，也能做出不简单的美味！"
}
```

---

## 4. 完整 API 调用示例

### 菜谱生成 API 调用

```typescript
async function generateRecipes(ingredients: string[]): Promise<Recipe[]> {
  const systemPrompt = `你是一个专业的烹饪助手，擅长根据现有食材推荐简单易做的家常菜。你的任务是根据用户提供的食材列表，生成 1 到 3 个适合新手的简单菜谱。

要求：
1. 菜谱必须简单易做，适合烹饪新手
2. 尽量使用用户提供的食材作为主要食材
3. 可以适当添加常见的基础调料（盐、油、酱油等）
4. 每个菜谱包含 4-7 个清晰的烹饪步骤
5. 步骤要具体、可操作，使用游戏化的语言
6. 预估烹饪时间要真实合理
7. 难度评级：简单、中等、困难

你必须以 JSON 格式返回结果，不要包含任何其他文字说明。

JSON 格式要求：
{
  "recipes": [
    {
      "id": "唯一标识符（使用菜名拼音）",
      "name": "菜名",
      "description": "一句话描述（15字以内）",
      "time": "预估时间（如：15分钟）",
      "difficulty": "难度（简单/中等/困难）",
      "ingredients": ["主要食材1", "主要食材2", "..."],
      "steps": [
        "第1关：具体操作说明",
        "第2关：具体操作说明",
        "..."
      ],
      "tips": "烹饪小贴士（可选）"
    }
  ]
}`;

  const userPrompt = `用户冰箱里有以下食材：
${ingredients.join('、')}

请根据这些食材，为我推荐 1-3 个简单的菜谱。`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
  });

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.content);
  
  return result.recipes;
}
```

### 完成奖励生成 API 调用

```typescript
async function generateReward(recipeName: string): Promise<RewardData> {
  const systemPrompt = `你是一个鼓励大师，擅长为完成烹饪挑战的用户生成温暖、有趣的祝贺语和成就称号。你的任务是根据用户完成的菜品，生成一句祝贺评价和一个成就称号。

要求：
1. 祝贺语要温暖、鼓励、积极向上
2. 祝贺语长度：15-30 字
3. 成就称号要有趣、贴合菜品特点
4. 成就称号格式："XXX达人" 或 "XXX大师" 或 "XXX高手"
5. 语言要亲切自然，不要过于正式
6. 可以适当加入 emoji 表情

你必须以 JSON 格式返回结果。

JSON 格式要求：
{
  "rewardText": "祝贺评价文本",
  "achievementTitle": "成就称号",
  "encouragement": "额外鼓励语（可选）"
}`;

  const userPrompt = `用户刚刚完成了「${recipeName}」的烹饪挑战，请为 TA 生成祝贺语和成就称号。`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      response_format: { type: 'json_object' }
    })
  });

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.content);
  
  return result;
}
```

---

## 5. TypeScript 类型定义

```typescript
// 菜谱类型
interface Recipe {
  id: string;
  name: string;
  description: string;
  time: string;
  difficulty: '简单' | '中等' | '困难';
  ingredients: string[];
  steps: string[];
  tips?: string;
}

// 菜谱生成响应
interface RecipeGenerationResponse {
  recipes: Recipe[];
}

// 奖励数据类型
interface RewardData {
  rewardText: string;
  achievementTitle: string;
  encouragement?: string;
}
```

---

## 6. Prompt 优化建议

### 提高生成质量的技巧

1. **温度参数调整**：
   - 菜谱生成：`temperature: 0.7`（平衡创意和准确性）
   - 奖励生成：`temperature: 0.8`（更有创意和趣味性）

2. **添加示例**：
   在 system prompt 中加入 few-shot 示例可以提高输出质量

3. **错误处理**：
   - 验证返回的 JSON 格式
   - 检查必需字段是否存在
   - 处理 API 调用失败的情况

4. **本地化**：
   - 确保食材名称使用中文
   - 步骤描述符合中文表达习惯
   - 成就称号要有中国特色

### 成本优化

对于 MVP 阶段，可以考虑：
- 使用 `gpt-3.5-turbo` 替代 `gpt-4`（成本更低）
- 缓存常见食材组合的菜谱结果
- 预设一些固定的成就称号模板

---

## 7. 测试用例

### 测试场景 1：基础食材
```
输入：["鸡蛋", "米饭", "葱"]
期望：生成蛋炒饭、葱花蛋等简单菜谱
```

### 测试场景 2：食材较少
```
输入：["鸡蛋"]
期望：生成水煮蛋、煎蛋等超简单菜谱
```

### 测试场景 3：食材丰富
```
输入：["鸡蛋", "番茄", "葱", "土豆", "青椒"]
期望：生成多样化的菜谱选择
```

### 测试场景 4：特殊食材
```
输入：["豆腐", "香菇", "青菜"]
期望：生成素食菜谱
```
