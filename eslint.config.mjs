import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'public/js/fc-firebase.js', 'node_modules/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
