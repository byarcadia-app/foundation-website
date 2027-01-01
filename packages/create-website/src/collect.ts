import { questions, type Answers, type Question } from "./answers.ts";

// Collects the answers: a flag wins; without one the developer is asked, with the question's default
// offered. With no one to ask, a missing answer takes its default or fails with the flag it needs.

/** Asks one question and returns what the developer typed, empty for the default. */
export type Ask = (prompt: string, fallback: string | undefined) => Promise<string>;

/** Where the answers come from, and where they go. */
type Sources = {
  answers: Partial<Answers>;
  given: Readonly<Record<string, string | undefined>>;
  ask: Ask | undefined;
};

/** Settles one question into `answers`; returns its flag when nothing can answer it. */
const answer = async <K extends keyof Answers>(
  question: Question<K>,
  { answers, given, ask }: Sources,
): Promise<string | undefined> => {
  const flag = given[question.flag];
  const fallback = question.fallback?.(answers);
  if (flag !== undefined) {
    const parsed = question.parse(flag);
    if (!parsed.ok) {
      throw new Error(`--${question.flag} ${JSON.stringify(flag)}: ${parsed.error}`);
    }
    answers[question.key] = parsed.value;
    return undefined;
  }
  if (ask === undefined) {
    if (fallback === undefined) {
      return `--${question.flag}`;
    }
    const parsed = question.parse(fallback);
    if (!parsed.ok) {
      throw new Error(`--${question.flag} has no valid default: ${parsed.error}`);
    }
    answers[question.key] = parsed.value;
    return undefined;
  }
  for (;;) {
    const typed = (await ask(question.prompt, fallback)).trim();
    const parsed = question.parse(typed === "" ? (fallback ?? "") : typed);
    if (parsed.ok) {
      answers[question.key] = parsed.value;
      return undefined;
    }
    console.error(`  ${parsed.error}`);
  }
};

/** Every answer, from the flags in `given` and from `ask` for the rest; no `ask` asks nothing. */
export const collectAnswers = async (
  given: Readonly<Record<string, string | undefined>>,
  ask: Ask | undefined,
): Promise<Answers> => {
  const answers: Partial<Answers> = {};
  const missing: string[] = [];
  for (const question of questions) {
    const flag = await answer(question, { answers, given, ask });
    // A default drawn from a missing answer follows once that answer is given: name only the cause.
    if (
      flag !== undefined &&
      (question.from === undefined || answers[question.from] !== undefined)
    ) {
      missing.push(flag);
    }
  }
  if (missing.length > 0) {
    throw new Error(`Missing answers, with no terminal to ask: ${missing.join(", ")}`);
  }
  return complete(answers);
};

const complete = (answers: Partial<Answers>): Answers => {
  const {
    directory,
    appName,
    domain,
    appStoreId,
    providerToken,
    locales,
    contact,
    street,
    locality,
    maker,
    makerUrl,
    appRepository,
    project,
    category,
  } = answers;
  if (
    directory === undefined ||
    appName === undefined ||
    domain === undefined ||
    appStoreId === undefined ||
    providerToken === undefined ||
    locales === undefined ||
    contact === undefined ||
    street === undefined ||
    locality === undefined ||
    maker === undefined ||
    makerUrl === undefined ||
    appRepository === undefined ||
    project === undefined ||
    category === undefined
  ) {
    throw new Error("An answer is missing after every question was asked");
  }
  return {
    directory,
    appName,
    domain,
    appStoreId,
    providerToken,
    locales,
    contact,
    street,
    locality,
    maker,
    makerUrl,
    appRepository,
    project,
    category,
  };
};
