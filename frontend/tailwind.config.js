/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Kutch Premium Color System
        saltWhite:   '#F8F7F2',
        softSand:    '#E8C98A',
        desertGold:  '#D4891A',
        kutchEarth:  '#B76E32',
        deepIndigo:  '#243B53',
        ajrakhBlue:  '#2F5D7C',
        ecoGreen:    '#3D7A5D',
        softSage:    '#DCE8E1',
        warningAmber:'#F59E0B',
        criticalRed: '#C94C4C',

        // Legacy rann palette (keep for backward compat)
        rann: {
          50:  '#fdf8f0',
          100: '#faefd9',
          200: '#f4dba3',
          300: '#ebc25e',
          400: '#e5a830',
          500: '#d4891a',
          600: '#b86b12',
          700: '#954f12',
          800: '#7a3e15',
          900: '#663415',
        },
        eco: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'kutch': '0 1px 3px rgba(36,59,83,0.08), 0 4px 16px rgba(36,59,83,0.06)',
        'kutch-md': '0 4px 12px rgba(36,59,83,0.12), 0 1px 3px rgba(36,59,83,0.08)',
      },
    },
  },
  plugins: [],
}
