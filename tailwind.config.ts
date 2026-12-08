import type { Config } from "tailwindcss";
const config: Config = { darkMode: ["class"], content: ["./src/**/*.{ts,tsx}"], theme: { extend: { colors: { ink: "#172026", muted: "#69777d", line: "#e5eceb", canvas: "#f6f8f7", brand: "#168c72", brandDark: "#0d6b56", mint: "#dff5ec", amber: "#f6b94a" }, fontFamily: { sans: ["var(--font-inter)", "sans-serif"], display: ["var(--font-manrope)", "sans-serif"] }, boxShadow: { soft: "0 16px 50px rgba(23,32,38,.07)" } } }, plugins: [] };
export default config;
