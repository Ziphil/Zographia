//


/** `Intl` の各コンストラクタに渡されたロケールの中から、独自に登録されたロケールを探して返します。
 * 要求されたロケールを先頭から順に見ていき、登録されたロケールかネイティブで対応しているロケールに最初に行き当たったところで探すのをやめます。
 * それが登録されたロケールだった場合はそれを返し、ネイティブで対応しているロケールだった場合 (と、どちらにも行き当たらなかった場合) は `undefined` を返します。
 * 登録されたロケールかどうかは、サブタグを末尾から順に削りながら調べます。 */
export function findRegisteredLocale(locales: string | ReadonlyArray<string> | undefined, registeredLocales: {has: (locale: string) => boolean}, nativeConstructor: {supportedLocalesOf: (locale: string) => Array<string>}): string | undefined {
  const requestedLocales = (locales === undefined) ? [] : (typeof locales === "string") ? [locales] : locales;
  const matches = requestedLocales.map((requestedLocale) => ({
    registeredLocale: getCandidateLocales(requestedLocale).find((candidateLocale) => registeredLocales.has(candidateLocale)),
    nativeSupported: nativeConstructor.supportedLocalesOf(requestedLocale).length > 0
  }));
  const firstMatch = matches.find((match) => match.registeredLocale !== undefined || match.nativeSupported);
  return firstMatch?.registeredLocale;
}

/** `"isv-Latn-XX"` に対して `["isv-Latn-XX", "isv-Latn", "isv"]` のように、サブタグを末尾から順に削ったロケールの一覧を返します。 */
function getCandidateLocales(locale: string): Array<string> {
  const subtags = locale.split("-");
  const candidateLocales = subtags.map((subtag, index) => subtags.slice(0, subtags.length - index).join("-"));
  return candidateLocales;
}
