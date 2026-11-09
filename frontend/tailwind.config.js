/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./src/app/**/*.{js,jsx}", "./src/components/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                cream: "#faf8f6",
                sand: "#fdf1dd",
                peach: "#fbe3c2",
                ink: "#1e2a5e",
                "ink-soft": "#5a6488",
                accent: "#f28c1e",
                "accent-deep": "#dd7a0d",
            },
            fontFamily: {
                display: ["var(--font-display)"],
                body: ["var(--font-body)"],
                hand: ["var(--font-hand)"],
            },
            boxShadow: {
                soft: "0 24px 60px -24px rgba(30,42,94,0.18)",
                lift: "0 32px 70px -20px rgba(30,42,94,0.28)",
            },
        },
    },
    plugins: [],
};
