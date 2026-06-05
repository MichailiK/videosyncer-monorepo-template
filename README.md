# Turborepo Monorepo "template"

Originally for use in a (now scrapped) project called VideoSyncer, this
Turborepo monorepository serves as an opinionanated template & base for
scaffolding and configuring JavaScript projects (including ones without monorepos.)

The monorepo structure/layour is heavily inspired from
[Turborepo's Basic example repo](<https://github.com/vercel/turborepo/tree/4e88ddd22728317d3828bd21a1b1fad4bb2d5b99/examples/basic>).

## Why Turborepo?

The scope of this monorepository is JavaScript/TypeScript (p)npm projects.
I've found that Turborepo seems to be the best monorepo system for that.
I've also tried Nx, but I believe Turborepo provides the right amount of
granuality. Nx has significantly higher IoC (Inverse of Control) as well as
(too) many features for me to feel comfortable using Nx with.

Though I believe that nearly all the practices and configurations in this
monorepo can be transferred to Nx.

## Structure/Layout

- `apps` - Executable pnpm projects, such as...
  - `server` - The Node.js server of the monorepo
  - `web` - The Solid.js client-side app of the monorepo
- `packages` - Various (usually non-executable) utility pnpm projects:
  - `configs` - Configuration files for various tools, compilers & utilities
    (currently contains ESLint & TSConfig files)
  - `core` - Shared utilities, logic & types for applications.

## Prettier

Prettier has become the de-facto formatter in the JavaScript ecosystem &
should be used across this monorepo as well.

## ESLint

The ESLint configuration is one of the most opinionated parts of this project.

By default, nearly every rule is changed from an error to a warning, due to
the strict nature of the ESLint rules that have been enabled.
This allows ignoring (non-fatal) ESLint errors while raising (fatal) syntax or
TS compiler errors while iterating/developing.

Note that ESLint warnings should be taken seriously & be caught by CI as errors.

### Enabled rules

**The ESLint rules enabled in this project assume highly experienced TypeScript developers.**

The following ESLint rules are enabled by default across all TypeScript projects:

- `eslint`'s recommended rules
- `typescript-eslint`'s [strict-type-checked](https://typescript-eslint.io/users/configs#strict-type-checked)
- `typescript-eslint`'s [stylistic-type-checked](https://typescript-eslint.io/users/configs/#stylistic-type-checked)

Particularly as projects scale, it is difficult for humans to keep track
of code styles & best practices. Letting tools assert the code style (by
enabling the strict & stylistic configurations of `typescript-eslint`) allows
every developer to achieve a very high baseline of code quality & consistency.

See the ESLint configuration [here](./packages/configs/eslint/typescript.ts),
as well as the utility functions that can errors in an ESLint configuration
to a warning [here](./packages/configs/eslint/utils.ts)

### TSConfig

The default TSConfig is also held strict for similar reasons as above. Some
notable rules:

- `"checkJs": true`: The TypeScript compiler should do its best to assert that
  JavaScript code is correct (although JS files should only be made out of
  necessity, this code base heavily discouraged writing JS.)
- `"erasableSyntaxOnly": true`:
  - Node.js can run TypeScript natively, but [only supports "erasable" syntax](https://nodejs.org/api/typescript.html#typescript-features), e.g. no `enum`s or `namespace`s.
  - In a possible future, where [Type annotations](https://github.com/tc39/proposal-type-annotations)
    become a native part of JavaScript, TypeScript's non-erasable syntax may not be supported
  - I personally believe TypeScript should be solely used to add type annotations
    to JavaScript code. `enum`s and `namespace`s can be replicated
    JavaScript + TypeScript's type annotations.
- `"exactOptionalPropertyTypes": true`: This is likely a more unpopular opinion,
  but since functions like `Object.entries` return different values based on
  whether a property is undefined vs. does not exist, I prefer TypeScript
  represent optional types more accurately:

  ```ts
  interface UserPreferences {
    theme?: "dark" | "light" | "system"
  }

  // Both are valid without `exactOptionalPropertyTypes`
  const prefs1: UserPreferences = { theme: undefined };
  const prefs2: UserPreferences = {};

  Object.entries(prefs1); // Array [ ["foo", undefined] ]
  Object.entries(prefs2); // Array []
  "theme" in prefs1; // true
  "theme" in prefs2; // false
  ```
- `"noPropertyAccessFromIndexSignature": true`: I believe the dot syntax
   for accessing an object's properties should only be used for object
   properties which are known/guaranteed to exist. Example:

   ```ts
   interface UserPreferences {
     theme: "dark" | "light" | "system" | undefined;
     name: string;

     [key: string]: string;
   };
   const prefs: UserPreference = getUserPreferences(); // retrieved from e.g. localStorage
   prefs.name // Good
   prefs.emailAddress // BAD, this property must be accessed as prefs["emailAddress"]
   prefs["agreedTermsAt"] // Good
   ```

### Multiple TSConfigs in one project

This is inspired from Vite's and Vue's starter templates.

If you have browsed around the monorepo's source tree, you may have noticed
some projects containing two variants of a `tsconfig.json`, one for node and
another from web. This allows scoping the available APIs/types based on the
path of a TypeScript file.

Consider a web project as an example: There are TypeScript files ran in Node.js
for the bundler and other build-time tools (`eslint.config.ts`, `vite.config.ts`, etc.)
and there are TypeScript files that are ran on the browser. Thus, the project
should have these tsconfig files:

- `tsconfig.node.json` that only includes the Node.js-related files & imports the
  `node` types
- `tsconfig.web.json` that only includes the web-related files & imports the
  `DOM` types
- `tsconfig.json` that references/imports the above two files

This way, IntelliSense/LSP code completion won't be cluttered with DOM types
for Node.js files (& vice-versa for web files) & the TypeScript compiler will
report an error when attempting to use the APIs from the wrong context.
