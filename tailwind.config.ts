import type { Config } from "tailwindcss";
const config: Config = { content:["./src/**/*.{js,ts,jsx,tsx,mdx}"],theme:{extend:{colors:{navy:"#0B1F44",royal:"#1463F3",mist:"#EAF2FF",canvas:"#F5F7FC",mint:"#DDF8EE",ink:"#172B4D"},boxShadow:{soft:"0 12px 40px rgba(11,31,68,.08)"},borderRadius:{'2xl':'1.25rem'}}},plugins:[]};
export default config;
