tailwind.config = {
    theme: {
        extend: {
            colors: {
                hanlin: {
                    light: '#e8f4fd',
                    DEFAULT: '#005bac',
                    dark: '#003f7a',
                    accent: '#0077e6',
                    surface: '#f4f9ff'
                }
            },
            animation: {
                'fade-in': 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
                'float': 'float 5s ease-in-out infinite',
                'pulse-soft': 'pulseSoft 3s infinite ease-in-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(15px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-12px)' },
                },
                pulseSoft: {
                    '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
                    '50%': { transform: 'scale(1.05)', opacity: '0.5' },
                }
            }
        }
    }
};
