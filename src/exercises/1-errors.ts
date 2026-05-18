import { Array, Effect, Either, Option } from "effect";
import * as T from "../testDriver.ts";

/**
 * # Übung 1:
 *
 * Führe diesen Effect so lange aus, bis er erfolgreich ist, egal wie oft er scheitert!
 *
 * 💡 Tipps:
 * - Effect hat eingebaute Mechanismen zum Wiederholen von Effects bei Fehlern.
 *   Schau dir `Effect.retry` an.
 * - `Effect.retry` akzeptiert entweder ein Schedule-Objekt oder eine Konfiguration
 *   wie `{ times: ... }` oder `{ while: ... }`.
 * - Du kannst auch rekursiv vorgehen: `Effect.matchEffect` erlaubt es, auf Erfolg
 *   und Fehler unterschiedlich zu reagieren. Bei Fehler einfach nochmal aufrufen.
 * - Es gibt sogar eine einzeilige Convenience-Funktion im Effect-Modul. Schau nach
 *   Funktionen, die "eventually" im Namen haben.
 */

let i = 0;
const eventuallySucceeds = Effect.suspend(() =>
  i++ < 100 ? Effect.fail("error") : Effect.succeed(5),
);

const testOne = eventuallySucceeds;

// await T.testRunAssert(1, testOne, { success: 5 });

/**
 * # Übung 2:
 *
 * Anstatt beim ersten Fehler abzubrechen, sammle alle Fehler und schlag mit einem Array davon fehl.
 *
 * 💡 Tipps:
 * - Standardmäßig bricht `Effect.all` beim ersten Fehler ab ("short-circuit").
 *   Das Verhalten lässt sich aber über eine Option steuern.
 * - Schau dir den `mode`-Parameter von `Effect.all` an. Es gibt verschiedene Modi
 *   wie `either` oder `validate`, die alle Effects ausführen.
 * - Im `validate`-Modus werden Fehler als `Option` verpackt: `Some(fehler)` bedeutet
 *   Fehler, `None` bedeutet Erfolg. Du musst also noch filtern.
 * - `Option.isSome` und `.map` helfen dir, nur die tatsächlichen Fehler herauszufiltern.
 */

const maybeFail = (j: number) =>
  j % 2 !== 0 ? Effect.fail(`odd ${j}`) : Effect.succeed(j);
const maybeFailArr = Array.allocate<number>(10)
  .fill(0)
  .map((_, index) => index + 1)
  .map((number) => maybeFail(number));

const testTwo = Effect.all(maybeFailArr);

// await T.testRunAssert(2, testTwo, {
//   failure: ["odd 1", "odd 3", "odd 5", "odd 7", "odd 9"],
// });
