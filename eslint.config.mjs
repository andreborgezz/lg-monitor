import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  {
    ignores: ["node_modules/**", "lg-monitor-app/dist/**", ".vercel/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["lg-monitor-app/src/**/*.{ts,tsx}"],
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  }
);
