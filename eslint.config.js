import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import importPlugin from 'eslint-plugin-import';
import prettier from 'eslint-config-prettier';

// 圈复杂度白名单
const COMPLEXITY_WHITELIST = [
  'src/app/components/dashboard/Gauge.tsx',
  'src/app/components/LessonOverlay.tsx',
  'src/app/components/MainMenu.tsx',
  'src/app/hooks/useInputControl.ts',
  'src/physics/powertrain.ts',
];

// 函数行数白名单
const MAX_LINES_WHITELIST = [
  'src/app/components/ControlsSettings.tsx',
  'src/app/components/Dashboard.tsx',
  'src/app/components/dashboard/Gauge.tsx',
  'src/app/components/dashboard/HandbrakeLever.tsx',
  'src/app/components/GameCanvas.tsx',
  'src/app/components/LessonOverlay.tsx',
  'src/app/components/MainMenu.tsx',
  'src/app/components/UnitTests.tsx',
  'src/app/hooks/useInputControl.ts',
  'src/physics/chassis.ts',
];

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'coverage', 'scripts'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      import: importPlugin,
    },
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // 禁止 any 类型
      '@typescript-eslint/no-explicit-any': 'error',
      // 圈复杂度限制
      complexity: ['error', { max: 15 }],
      // 函数行数限制
      'max-lines-per-function': [
        'error',
        { max: 80, skipBlankLines: true, skipComments: true },
      ],
      // 禁止 export default
      'import/no-default-export': 'error',
      // import 排序分组
      'import/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
    },
  },
  // Context 文件同时导出 Provider 和 useXxx hooks 是常见模式，禁用 react-refresh 警告
  {
    files: ['**/contexts/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  // App.tsx 允许 default export（React 入口组件）
  {
    files: ['src/app/App.tsx'],
    rules: {
      'import/no-default-export': 'off',
    },
  },
  // 圈复杂度白名单
  {
    files: COMPLEXITY_WHITELIST,
    rules: {
      complexity: 'off',
    },
  },
  // 函数行数白名单
  {
    files: MAX_LINES_WHITELIST,
    rules: {
      'max-lines-per-function': 'off',
    },
  },
  // 测试文件放宽限制
  {
    files: ['src/__tests__/**', 'src/tests/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      complexity: 'off',
      'max-lines-per-function': 'off',
    },
  },
  prettier
);
