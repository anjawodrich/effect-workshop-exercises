import { Schema, type Types } from "effect";
import { ParseError } from "effect/ParseResult";

import * as T from "../testDriver.ts";
import { URL } from "effect/Schema";

type A = {
  readonly bool: boolean;
  readonly num: number;
  readonly str: string;
  readonly sym: symbol;
};
type B = "a" | "b" | "c";
type C = {
  readonly code: `${B}-${B}-${number}`;
  readonly data: readonly [ReadonlyArray<A>, keyof A];
};
type D = {
  readonly value: string;
  readonly next: D | null;
};
type E = {
  readonly ab: A | B;
  readonly partial: Partial<A>;
};

/**
 * # Übung 1:
 *
 * Erstelle ein Schema, das zu jedem der vorgegebenen TypeScript-Typen passt.
 *
 * 💡 Tipps:
 * - `Schema.Struct` entspricht einem TypeScript-Objekt-Typ.
 * - Primitive Typen: `Schema.Boolean`, `Schema.Number`, `Schema.String`, `Schema.Symbol`.
 * - Für Union-Typen (`A | B`) nutze `Schema.Union(A, B)`.
 * - Für Literal-Typen (`"a" | "b"`) nutze `Schema.Literal("a", "b", "c")`.
 * - Template Literals wie `${B}-${B}-${number}` lassen sich mit
 *   `Schema.TemplateLiteral(...)` abbilden.
 * - Für Tupel: `Schema.Tuple(Schema.Array(A), Schema.keyof(A))`.
 * - Für rekursive Typen (wie D) musst du `Schema.suspend(() => D)` verwenden,
 *   damit TypeScript nicht in eine Endlosschleife gerät.
 * - `Schema.partial(A)` macht alle Felder optional – oder du nutzt
 *   `Schema.optionalWith` für einzelne Felder.
 * - `Schema.Null` modelliert den `null`-Typ, `Schema.Union(..., Schema.Null)`
 *   entspricht `T | null`.
 */
const A = Schema.Never;
const B = Schema.Never;
const C = Schema.Never;
const D = Schema.Never;
const E = Schema.Never;

type AllTrue<T extends boolean[]> = T extends [infer First, ...infer Rest]
  ? First extends true
    ? Rest extends boolean[]
      ? AllTrue<Rest>
      : never
    : false
  : true;

type TestA = Types.Equals<A, Schema.Schema.Type<typeof A>>;
type TestB = Types.Equals<B, Schema.Schema.Type<typeof B>>;
type TestC = Types.Equals<C, Schema.Schema.Type<typeof C>>;
type TestD = Types.Equals<D, Schema.Schema.Type<typeof D>>;
type TestE = Types.Equals<E, Schema.Schema.Type<typeof E>>;

/**
 * Test: erwarte, dass `AllTests` true ist!
 */
type AllTests = AllTrue<[TestA, TestB, TestC, TestD, TestE]>;
//  	^?

/**
 * # Übung 2:
 *
 * Schreibe zuerst ein Schema, das einen String in eine `URL` umwandelt.
 * Überlege dabei, wie du mit dem Fehler umgehst, den der URL-Konstruktor werfen kann.
 *
 * 💡 Tipps:
 * - `Schema.transformOrFail` erlaubt Transformationen, die fehlschlagen können.
 *   Es nimmt: Quell-Schema, Ziel-Schema, Decode-Funktion, Encode-Funktion.
 * - `new URL(string)` wirft einen Fehler bei ungültigen URLs – fang das mit
 *   `ParseResult.try({ try: ..., catch: ... })` ab.
 * - `ParseResult.type(ast, input, message)` erstellt einen Parse-Fehler mit
 *   einer benutzerdefinierten Nachricht.
 * - Für den Filter (nur https): `Schema.filter(url => url.protocol === "https:")`.
 * - Die beiden Schemas lassen sich mit `Schema.compose(URLFromString, IsHttps)`
 *   verketten. Der Output des ersten wird zum Input des zweiten.
 */

const URLSchema = Schema.declare((input): input is URL => input instanceof URL);

const URLFromString: Schema.Schema<URL, string> = Schema.Any;

/**
 * Schreib hier ein Schema, das URLs filtert, die nicht https sind
 */
const IsHttps: Schema.Schema<URL, URL> = Schema.Any;

/**
 * Erstelle nun ein Schema, das einen String in eine URL umwandelt und dabei überprüft, dass es sich um eine gültige https-URL handelt
 */
const HttpsURL: Schema.Schema<URL, string> = Schema.Any;

const goodInput = "https://example.com";
const badInput = "http://example.com";
const reallyBadInput = "not a url";

const testOne = Schema.decode(HttpsURL)(goodInput);
const testTwo = Schema.decode(HttpsURL)(badInput);
const testThree = Schema.decode(HttpsURL)(reallyBadInput);

await T.testRunAssert(1, testOne, {
  successIs: (url) => url instanceof URL,
});

await T.testRunAssert(2, testTwo, {
  failureIs: (error) => error instanceof ParseError,
});

await T.testRunAssert(3, testThree, {
  failureIs: (error) => error instanceof ParseError,
});
