import type { Config } from "tailwindcss";
const config: Config = { darkMode: ["class"], content: ["./src/**/*.{ts,tsx}"], theme: { extend: { colors: { ink: "#090d10", muted: "#91a0a6", line: "#28343a", canvas: "#0e1418", brand: "#27b992", brandDark: "#168c72", mint: "#163a35", amber: "#f6b94a" }, fontFamily: { sans: ["var(--font-inter)", "sans-serif"], display: ["var(--font-manrope)", "sans-serif"] }, boxShadow: { soft: "0 16px 50px rgba(0,0,0,.28)" } } }, plugins: [] };
export default config;
