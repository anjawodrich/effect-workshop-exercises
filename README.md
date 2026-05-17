## USEFUL LINKS

- [Effect API Docs](https://effect-ts.github.io/effect/)
- [Effect Docs](https://effect.website/)
- [Effect Source](https://github.com/Effect-TS/effect)
- [Effect Discord](https://discord.gg/effect-ts)

## REQUIREMENTS:

Choose your runtime:

- Bun (recommended)
- Node >= 23.6 will allow you to run TypeScript without transpiling
- Node < 23.6 with a typescript transpiler (like ts-node or tsx)

https://nodejs.org/en

```bash
npm i -g tsx
```

I'm using bun just because its over twice as fast to run typescript than with `tsx` or `ts-node`
If you want to also use bun you can install it at https://bun.sh/docs/installation

### Install JS Dependecies

```bash
npm i
yarn i
pnpm i
bun i
```

### An editor that supports LSP

Hovering to see types, autocompletion, and go-to-definition are gonna be pretty useful. I'll be using VSCode, but you can use any editor that supports LSP.

### **All of the content is in the `src` folder**

#### `exercises`

This contains typescript files that define some practice exercises for individual concepts. They define test cases that you can check by just running the file.

_Solutions are located in the `solutions` folder_

## Running Files

The two exercise files are prefixed with a number. I have defined a bun of scripts so you don't have to type out the whole file name / path.

They follow this pattern:

```
section = e (exercises)
fileOrFolderNumber = (if folder will run index.ts)

bun run part-section-fileOrFolderNumber
```

To run the first exercise file '1-errors.ts':

```bash
bun run e-1
```

## Cheat Sheet

For quick reference or for review feel free to read [CHEATSHEET.md](./CHEATSHEET.md)

## VSCode Snippets

```json
{
  "Gen Function $": {
    "prefix": "gg",
    "body": ["function* () {\n\t$0\n}"],
    "description": "Generator function"
  },
  "Gen Function $ (wrapped)": {
    "prefix": "egg",
    "body": ["Effect.gen(function* () {\n\t$0\n})"],
    "description": "Effect.gen with Generator function"
  },
  "Gen Yield $": {
    "prefix": "yy",
    "body": ["yield* $0"],
    "description": "Yield generator calling"
  },
  "Gen Yield $ (const)": {
    "prefix": "cyy",
    "body": ["const $1 = yield* $0"],
    "description": "Yield generator calling and assign to const"
  }
}
```
