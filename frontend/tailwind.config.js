/* @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta personalizada SynapTime
        primary: {
          50: '#f0f7ed',
          100: '#dcecd4',
          200: '#b9d9a9',
          300: '#8fc077',
          400: '#69a74d',
          500: '#29661D', // Verde principal
          600: '#235519',
          700: '#1d4415',
          800: '#183611',
          900: '#132c0e',
        },
        accent: {
          50: '#fef9e7',
          100: '#fdf0c4',
          200: '#fbe188',
          300: '#f9d24c',
          400: '#f7c320',
          500: '#C4981C', // Amarillo/Dorado principal
          600: '#a67e17',
          700: '#886513',
          800: '#6a4f0f',
          900: '#4c390b',
        },
        neutral: {
          50: '#FEFEFE',
          100: '#F8F8FB',
          200: '#E8EBED',
          300: '#A6A4A2',
          400: '#8a8886',
          500: '#6e6c6a',
          600: '#52504e',
          700: '#363432',
          800: '#2B2D24',
          900: '#1a1816',
        },
        brown: {
          500: '#573D20',
          600: '#4a3319',
          700: '#3d2915',
        }
      }
    }
  },
  plugins: []
};
