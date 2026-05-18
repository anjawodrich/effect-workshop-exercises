## Errors

### Exercise 1

#### Recursive Solution

// Rekursive Variante:
// `Effect.suspend` verzögert die Auswertung, damit die Rekursion nicht sofort
// eine Endlosschleife erzeugt. Bei Fehler ruft sich testOne einfach selbst auf.

```ts
const testOne: Effect.Effect<number> = Effect.suspend(() =>
  Effect.matchEffect(eventuallySuceeds, {
    onSuccess: (_) => Effect.succeed(_),
    onFailure: () => testOne,
  }),
);
```

#### Schedule Solution

// Schedule-Variante:
// `Effect.retry` wiederholt den Effect nach einem Fehler gemäß dem angegebenen Schedule.
// `{ times: Infinity }` = unendlich oft wiederholen
// `{ while: () => true }` = wiederholen, solange die Bedingung true ist
// `Schedule.forever` = eingebautes Schedule für unendliche Wiederholung

```ts
const testOne = Effect.retry(eventuallySuceeds, { times: Infinity });
// or
const testOne = Effect.retry(eventuallySuceeds, { while: () => true });
// or
const testOne = Effect.retry(eventuallySuceeds, Schedule.forever);
```

#### Convient Solution

// Convenient-Variante:
// `Effect.eventually` ist eine eingebaute Hilfsfunktion, die genau das tut:
// einen Effect so lange wiederholen, bis er erfolgreich ist.

```ts
const testOne = Effect.eventually(eventuallySuceeds);
```

### Exercise 2

// `Effect.all` mit `mode: "validate"` führt ALLE Effects aus, auch wenn einige fehlschlagen.
// Fehler werden als `Option.some(fehler)` zurückgegeben, Erfolge als `Option.none()`.
// Mit `mapError` und `filter(Option.isSome)` werden nur die tatsächlichen Fehler
// herausgefiltert, und mit `.map(_ => _.value)` der Option-Wrapper entfernt.

```ts
const testTwo = Effect.all(maybeFailArr, {
  mode: "validate",
}).pipe(
  Effect.mapError((errors) => errors.filter(Option.isSome).map((_) => _.value)),
);
```

---

## Schema

### Exercise 1

```ts
// Schema.Struct bildet TypeScript-Objekte ab. Die primitiven Schemas
// (Boolean, Number, String, Symbol) entsprechen direkt den TS-Typen.
const A = S.struct({
  bool: S.boolean,
  num: S.number,
  str: S.string,
  sym: S.symbol,
});
// Schema.Literal erzeugt einen Union-Typ aus festen Stringwerten ("a" | "b" | "c").
const B = S.literal("a", "b", "c");

// Schema.TemplateLiteral baut Template-Literal-Typen nach (`${B}-${B}-${number}`).
// Schema.Tuple beschreibt ein festes Tupel mit definierten Positionen.
// Schema.keyof(A) erzeugt ein Schema für die Schlüssel von A ("bool" | "num" | "str" | "sym").
const C = S.struct({
  code: S.templateLiteral(B, S.literal("-"), B, S.literal("-"), S.number),
  data: S.tuple(S.array(A), S.keyof(A)),
});

// Für rekursive Typen muss `Schema.suspend` verwendet werden:
// Ohne suspend würde TypeScript versuchen, D sofort auszuwerten, was zu einem
// Fehler führt. suspend verzögert die Auswertung auf Laufzeit.
// Schema.nullable modelliert `null`; zusammen mit Union entsteht `D | null`.
const D: S.Schema<D> = S.struct({
  value: S.string,
  next: S.nullable(S.suspend(() => D)),
});

const E = S.struct({
  ab: S.union(A, B),
  partial: S.partial(A),
});
```

### Exercise 2

```ts
// `Schema.transformOrFail` definiert eine Transformation zwischen zwei Schemas,
// die fehlschlagen kann. Es nimmt:
//   1. Quell-Schema (string)
//   2. Ziel-Schema (URL)
//   3. Decode-Funktion: string → URL (kann fehlschlagen)
//   4. Encode-Funktion: URL → string (hier immer erfolgreich)
//
// `ParseResult.try` kapselt eine Funktion, die einen Fehler werfen kann.
// `ParseResult.type` erstellt einen strukturierten Parse-Fehler mit optionaler Nachricht.

const URLFromString = S.transformOrFail(
  S.string,
  URLSchema,
  (string, _, ast) =>
    ParseResult.try({
      try: () => new URL(string), // wirft bei ungültiger URL
      catch: (e) =>
        ParseResult.type(
          ast,
          string,
          e instanceof Error ? e.message : undefined,
        ),
    }),
  (url) => ParseResult.succeed(url.toString()), // Rückweg: URL → string
);

// `Schema.filter` schränkt ein bestehendes Schema auf Werte ein, die ein Kondition erfüllen.
// Hier: nur URLs mit `protocol === "https:"` sind gültig.
const IsHttps = URLSchema.pipe(S.filter((url) => url.protocol === "https:"));

// `Schema.compose` verkettet zwei Schemas: der Output des ersten (URL) wird zum
// Input des zweiten. So entsteht ein Schema, das direkt von string → https-URL geht.
const HttpsURL = S.compose(URLFromString, IsHttps);
```
