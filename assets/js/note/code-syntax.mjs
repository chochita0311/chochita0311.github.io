import { aliases, embedded, engine, importGrammar } from "../../vendor/highlight/registry.mjs";

const kibanaMethod = /^[ \t]*(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)(?=[ \t]+\/\S*[ \t]*$)/m;

function isKibanaRequest(source) {
  const [request, nextLine = ""] = source.trimStart().split(/\r?\n\s*/, 2);
  // Versionless HTTP-client examples can have headers instead of a Console JSON body.
  return (
    kibanaMethod.test(request) &&
    (!nextLine ||
      nextLine.startsWith("{") ||
      nextLine.startsWith("[") ||
      kibanaMethod.test(nextLine))
  );
}

async function loadNoteGrammar(name) {
  if (name === "kibana-console") {
    const { default: json } = await importGrammar("json");
    return (hljs) => ({
      name: "Kibana Console",
      disableAutodetect: true,
      contains: [
        {
          begin: kibanaMethod,
          beginScope: "keyword",
          end: /$/,
          contains: [{ match: /\/\S*/, scope: "string" }],
        },
        ...json(hljs).contains,
      ],
    });
  }
  const { default: upstream } = await importGrammar(name);
  return (hljs) => {
    const grammar = upstream(hljs);
    if (name === "bash") {
      grammar.contains.push({ match: /(?<!\S)--?[a-zA-Z][\w-]*/, scope: "attr", relevance: 0 });
      return grammar;
    }
    if (name === "yaml") {
      // In a plain scalar, a quote in a later word (Class of '83) is literal.
      // Keep it in the scalar instead of starting a multiline quoted string.
      grammar.contains.splice(-1, 0, {
        scope: "string",
        match: /[^\s[\]{},:#'"][^\s[\]{},:]*(?:[ \t]+(?!#)[^\s[\]{},:]+)+/,
        relevance: 0,
      });
      return grammar;
    }
    if (name !== "java") return grammar;
    // Keep method calls, references and conventional type names visible in Java
    // expression snippets, outside the grammar's string and comment modes.
    const keywords = new Set(
      Object.values(grammar.keywords)
        .flat()
        .map((word) => word.trim()),
    );
    const identifier = /[A-Za-z_$\u0080-\uffff][\w$\u0080-\uffff]*/;
    grammar.contains.push(
      { match: [/::\s*/, identifier], scope: { 2: "title.function" } },
      {
        match: /(?<![\w$\u0080-\uffff])[A-Z\u0080-\uffff][\w$\u0080-\uffff]*/,
        scope: "type",
        relevance: 0,
        "on:begin": (match, response) => {
          if (!/^\p{Lu}/u.test(match[0])) response.ignoreMatch();
        },
      },
      {
        match: new RegExp("(?<![\\w$\\u0080-\\uffff])" + identifier.source + "(?=\\s*\\()"),
        scope: "title.function",
        relevance: 0,
        "on:begin": (match, response) => {
          if (keywords.has(match[0])) response.ignoreMatch();
        },
      },
    );
    return grammar;
  };
}

function collectGrammars(name, needed) {
  if (needed.has(name)) return;
  needed.add(name);
  for (const child of embedded[name] || []) collectGrammars(child, needed);
}

async function register(name) {
  if (engine.getLanguage(name)) return;
  const grammar = await loadNoteGrammar(name);
  if (!engine.getLanguage(name)) engine.registerLanguage(name, grammar);
}

export async function highlightSource(source, label) {
  const hint = label.trim().toLowerCase();
  const key = hint === "mdx" ? "markdown" : hint;
  if (!Object.hasOwn(aliases, key)) return null;
  let language = aliases[key];
  if (language === "plaintext") return null;
  if (language === "http" && isKibanaRequest(source)) {
    language = "kibana-console";
  }
  const needed = new Set();
  collectGrammars(language, needed);
  await Promise.all([...needed].map(register));
  return engine.highlight(source, { language, ignoreIllegals: true }).value;
}
