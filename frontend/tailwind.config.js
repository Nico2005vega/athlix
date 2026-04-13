/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#f0fdf4',  // Verde muy claro
                    100: '#dcfce7', // Verde claro
                    200: '#bbf7d0', // Verde suave
                    300: '#86efac', // Verde menta
                    400: '#4ade80', // Verde saludable
                    500: '#22c55e', // Verde principal
                    600: '#16a34a', // Verde oscuro suave
                    700: '#15803d', // Verde profundo
                    800: '#166534', // Verde intenso
                    900: '#14532d', // Verde muy oscuro
                },
                accent: {
                    50: '#f0f9ff',  // Azul agua muy claro
                    100: '#e0f2fe', // Azul agua claro
                    200: '#bae6fd', // Azul agua suave
                    300: '#7dd3fc', // Azul cielo
                    400: '#38bdf8', // Azul agua
                    500: '#0ea5e9', // Azul agua principal
                    600: '#0284c7', // Azul agua oscuro
                    700: '#0369a1', // Azul profundo
                    800: '#075985', // Azul intenso
                    900: '#0c4a6e', // Azul muy oscuro
                },
                neutral: {
                    50: '#fafaf9',  // Beige muy claro
                    100: '#f5f5f4', // Beige claro
                    200: '#e7e5e4', // Beige suave
                    300: '#d6d3d1', // Beige
                    400: '#a8a29e', // Gris beige
                    500: '#78716c', // Gris neutro
                    600: '#57534e', // Gris oscuro
                    700: '#44403c', // Gris profundo
                    800: '#292524', // Gris intenso
                    900: '#1c1917', // Gris muy oscuro
                },
                success: '#22c55e', // Verde saludable
                warning: '#f59e0b', // Amarillo suave
                danger: '#ef4444', // Rojo suave
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                heading: ['Inter', 'system-ui', 'sans-serif'],
            },
            minHeight: {
                screen: '100vh',
            },
            spacing: {
                '18': '4.5rem',
                '88': '22rem',
                '112': '28rem',
                '128': '32rem',
            },
        },
    },
    plugins: [],
};