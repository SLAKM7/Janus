前端开发项目规范 v1.0
1. 概述 (Overview)
本规范旨在为前端团队提供一套统一的开发标准、代码风格和最佳实践。所有团队成员均需严格遵守本规范，以实现以下核心目标：

提高代码质量：编写可读、可维护、健壮且高效的代码。

保证UI一致性：通过系统化的组件构建，确保产品视觉和交互体验的统一。

提升开发与协作效率：减少沟通成本，方便团队成员相互理解和接手代码。

2. 核心设计原则 (Core Principles)
单一职责原则 (SRP)：每个组件、每个函数只做一件事。

不重复自己 (DRY)：抽象可复用的逻辑和UI，避免复制粘贴。

保持简洁 (KISS)：选择最简单直接的方案，避免过度工程化。

3. 代码规范 (Coding Style)
代码风格的统一将通过工具强制执行，以保证一致性。

命名规范:

变量/函数: 使用小驼峰命名法 (camelCase)。例：userProfile, calculatePrice()。

常量: 使用全大写蛇形命名法 (SNAKE_CASE)。例：MAX_LOGIN_ATTEMPTS。

组件/类: 使用大驼峰命名法 (PascalCase)。例：UserProfile, ButtonComponent。

文件/目录: 使用小写字母，单词间用连字符 - 分隔。例：user-profile.vue, use-request.ts。

代码格式化:

工具: 项目集成 Prettier。所有代码提交前必须格式化。

配置: 团队统一使用项目根目录下的 .prettierrc 配置文件。

代码质量检查 (Linter):

工具: 项目集成 ESLint。

规则: 遵循业界推荐的规则集（如 eslint:recommended, plugin:vue/vue3-recommended, Airbnb Style Guide 等），并根据项目需要进行微调。

4. UI开发与组件架构规范
本项目遵循 原子设计 (Atomic Design) 方法论进行UI组件的拆分与组织。

组件目录结构: 所有可复用组件应存放在 src/components/ 目录下，并按原子层级划分：

src/
└── components/
    ├── atoms/
    │   ├── Button.vue
    │   ├── Input.tsx
    │   └── Icon.vue
    ├── molecules/
    │   ├── SearchForm.vue  (由 Input 和 Button 组成)
    │   └── NavLinks.vue
    └── organisms/
    │   ├── TheHeader.vue   (由 Logo, NavLinks, SearchForm 组成)
    │   └── ProductList.vue
组件设计规则:

展示与逻辑分离: 优先创建纯展示型组件（接收props，发出events）。复杂的业务逻辑、API请求等应抽离到容器组件或自定义Hooks (use- hooks)中。

清晰的Props API:

必须使用 TypeScript 或 PropTypes 为组件的Props提供明确的类型定义。

Props命名应清晰易懂。

为非必需的Props提供合理的默认值。

高度灵活性: 优先使用 插槽 (Slot / props.children) 来实现组件内容的自定义，而不是通过繁多的props来控制。

5. 状态管理 (State Management)
全局状态: 选用 [Vuex / Pinia / Redux / Zustand 等] 作为全局状态管理方案。所有跨组件、跨页面的共享状态必须通过此方案进行管理。

局部状态: 组件内部的私有状态（如表单的输入值、开关状态等）应保留在组件自身。

6. API请求与数据处理 (API & Data Handling)
统一封装: 所有API请求应使用 axios (或其他指定库) 进行统一封装，置于 src/api/ 或 src/services/ 目录下。

请求/响应拦截: 在封装层统一处理请求头（如Token）、错误处理、Loading状态等。

数据模型: 为API返回的数据定义清晰的TypeScript接口 (Interface)。

7. 文档规范 (Documentation)
项目文档: 项目根目录下的 README.md 必须包含项目简介、技术栈、本地开发启动步骤、以及部署说明。

组件文档:

强烈推荐使用 Storybook 为原子(Atoms)和分子(Molecules)组件创建文档和用例。

复杂的组件或函数，需在其源文件中通过JSDoc等形式添加必要的注释，说明其用途、参数和返回值。