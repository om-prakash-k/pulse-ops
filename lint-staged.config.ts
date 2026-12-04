import type { Configuration } from 'lint-staged';

export default {
  '*.{js,mjs,ts,tsx}': ['eslint --fix --max-warnings=0', 'prettier --write'],
  '*.{css,html,json,md,yaml,yml}': 'prettier --write --ignore-unknown',
} satisfies Configuration;
