// ESLint 9 flat config.
const js = require('@eslint/js');
const globals = require('globals');

// The game itself, as shipped at decisionproblem.com/paperclips. index2.html
// loads these as four classic <script> tags that share one global scope, so
// each file uses hundreds of names the other three define.
const gameFiles = [
  'src/combat.js',
  'src/globals.js',
  'src/main.js',
  'src/projects.js'
];

module.exports = [
  {
    ignores: [
      '**/node_modules/**',
      '**/package.json',
      '**/package-lock.json',
      'dist/**',
      'test/**'
    ]
  },
  js.configs.recommended,
  {
    // The Electron side: main process and preload.
    files: [ 'src/**/*.js' ],
    ignores: gameFiles,
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.commonjs
      }
    },
    rules: {
      'no-redeclare': [ 'warn' ]
    }
  },
  {
    files: gameFiles,
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: {
        ...globals.browser
      }
    },
    rules: {
      // Neither can be judged one file at a time when the scope is shared:
      // a name is defined in one file and used in another.
      'no-undef': 'off',
      'no-unused-vars': 'off',
      // The game's own numbers, written out past what a double holds.
      'no-loss-of-precision': 'off',
      // Real oddities in the original code, reported but left as shipped.
      'no-redeclare': [ 'warn' ],
      'no-self-assign': [ 'warn' ],
      'no-unreachable': [ 'warn' ]
    }
  }
];
