import { BASE_ESLINT_TS_CONFIG } from "@vs/configs/eslint/typescript"
import { config } from "@vs/configs/eslint/utils"

import solid from "eslint-plugin-solid/configs/recommended";

export default config(
  BASE_ESLINT_TS_CONFIG,
  {
    files: [ "src/**/*.tsx", "src/**/*.ts" ],
    ...solid,
  },
);
