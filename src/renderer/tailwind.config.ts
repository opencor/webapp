import type { Config } from 'tailwindcss';

const CONFIG: Config = {
  content: ['index.html', 'src/**/*.{vue,ts}'],
  important: '.opencor',
  theme: {
    extend: {}
  }
};

export default CONFIG;
