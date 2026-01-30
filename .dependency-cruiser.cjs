/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // physics/ 禁止依赖 app/ 和 game/
    {
      name: 'physics-no-app',
      severity: 'error',
      comment: 'physics/ 是纯函数层，禁止依赖 app/ UI 层',
      from: { path: '^src/physics/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'physics-no-game',
      severity: 'error',
      comment: 'physics/ 是纯函数层，禁止依赖 game/ 逻辑层',
      from: { path: '^src/physics/' },
      to: { path: '^src/game/' },
    },

    // game/ 禁止依赖 app/
    {
      name: 'game-no-app',
      severity: 'error',
      comment: 'game/ 是游戏逻辑层，禁止依赖 app/ UI 层',
      from: { path: '^src/game/' },
      to: { path: '^src/app/' },
    },

    // config/ 禁止依赖 app/ 和 physics/
    {
      name: 'config-no-app',
      severity: 'error',
      comment: 'config/ 是配置层，禁止依赖 app/ UI 层',
      from: { path: '^src/config/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'config-no-physics',
      severity: 'error',
      comment: 'config/ 是配置层，禁止依赖 physics/ 物理层',
      from: { path: '^src/config/' },
      to: { path: '^src/physics/' },
    },

    // utils/ 禁止依赖所有其他层
    {
      name: 'utils-no-app',
      severity: 'error',
      comment: 'utils/ 是工具层，禁止依赖 app/',
      from: { path: '^src/utils/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'utils-no-game',
      severity: 'error',
      comment: 'utils/ 是工具层，禁止依赖 game/',
      from: { path: '^src/utils/' },
      to: { path: '^src/game/' },
    },
    {
      name: 'utils-no-physics',
      severity: 'error',
      comment: 'utils/ 是工具层，禁止依赖 physics/',
      from: { path: '^src/utils/' },
      to: { path: '^src/physics/' },
    },
    {
      name: 'utils-no-config',
      severity: 'error',
      comment: 'utils/ 是工具层，禁止依赖 config/',
      from: { path: '^src/utils/' },
      to: { path: '^src/config/' },
    },

    // 禁止循环依赖
    {
      name: 'no-circular',
      severity: 'error',
      comment: '禁止循环依赖',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
    reporterOptions: {
      dot: {
        collapsePattern: 'node_modules/(@[^/]+/[^/]+|[^/]+)',
      },
      text: {
        highlightFocused: true,
      },
    },
  },
};
