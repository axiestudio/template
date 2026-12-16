/**
 * API heuristics: REST vs GraphQL vs tRPC vs gRPC, auth, realtime, contracts.
 * Evidence is always a dep name or a concrete path — adaptable to new stacks
 * by adding one row to a table below.
 */

function add(list, name, evidence) {
  if (!evidence) return;
  if (!list.some((x) => x.name === name)) list.push({ name, evidence: String(evidence) });
}

function dep(deps, candidates) {
  const keys = Object.keys(deps).map((k) => k.toLowerCase());
  for (const c of candidates) {
    const hit = keys.find((k) => k === c.toLowerCase() || k.startsWith(`${c.toLowerCase()}/`));
    if (hit) return hit;
  }
  return null;
}

function depPrefix(deps, prefix) {
  return Object.keys(deps).find((k) => k.toLowerCase().startsWith(prefix.toLowerCase())) ?? null;
}

function firstPath(paths, re) {
  return paths.find((p) => re.test(p)) ?? null;
}

// Same noise exclusion as detect-ui: e2e/docs/testdata paths must not be
// API evidence (e.g. ".clj-kondo/.../api/card_test.clj" is not an endpoint).
const NOISE_RE = /(^|\/)(e2e[^/]*|testdata|__tests__|fixtures?|examples?|docs?|host-apps?|node_modules|vendor)\//i;
const isHiddenSegment = (p) => p.split("/").some((seg) => seg.startsWith(".") && seg !== "." && seg.length > 1);

export function detectApi({ paths: allPaths = [], deps = {}, keywordText = "" }) {
  const paths = allPaths.filter((p) => !NOISE_RE.test(p));
  const codePaths = paths.filter(
    (p) => !isHiddenSegment(p) && !/(\.|_)(test|spec)\./i.test(p) && !/_test\./i.test(p) && !/_gen\./i.test(p) && !/(^|\/)generated?\//i.test(p),
  );
  const text = keywordText.toLowerCase();
  const styles = [];
  const auth = [];
  const realtime = [];
  const contracts = [];
  const validation = [];

  // REST (conventional folders / URLs)
  const restPath = firstPath(codePaths, /(^|\/)(api|routes|controllers|handlers|routers|endpoints)(\/|$)/);
  if (restPath || dep(deps, ["express"]) || dep(deps, ["fastify"]) || dep(deps, ["koa"]) || text.includes("fastapi") || text.includes("django rest framework")) {
    add(styles, "REST", restPath ?? dep(deps, ["express", "fastify", "koa"]) ?? "keyword: rest framework");
  }

  // GraphQL
  const gqlPath = firstPath(codePaths, /\.(graphql|gql)$/) || firstPath(codePaths, /(^|\/)schema\.graphql|graphql(\/|$)/i);
  const gqlDep = dep(deps, ["graphql", "@apollo/server", "apollo-server", "@graphql-codegen/cli", "type-graphql", "@nestjs/graphql"]);
  if (gqlPath || gqlDep) add(styles, "GraphQL", gqlPath ?? `dep: ${gqlDep}`);

  // tRPC
  const trpcDep = depPrefix(deps, "@trpc/");
  const trpcPath = firstPath(paths, /trpc/i);
  if (trpcDep || trpcPath) add(styles, "tRPC", trpcDep ?? trpcPath);

  // gRPC / protobuf
  const protoPaths = paths.filter((p) => /\.proto$/i.test(p));
  if (protoPaths.length > 0 || firstPath(codePaths, /buf\.(yaml|gen\.yaml)$/)) {
    add(styles, "gRPC / Protobuf", protoPaths[0] ?? firstPath(codePaths, /buf\.(yaml|gen\.yaml)$/));
    if (protoPaths.length > 1) contracts.push({ name: `${protoPaths.length} .proto files`, evidence: protoPaths[1] });
  }

  // Contracts / docs
  if (firstPath(paths, /(^|\/)openapi\.(ya?ml|json)$/i) || firstPath(paths, /swagger/i)) {
    add(contracts, "OpenAPI / Swagger", firstPath(paths, /openapi|swagger/i));
  }
  if (firstPath(paths, /\.postman_collection\.json$/i)) add(contracts, "Postman collection", firstPath(paths, /\.postman_collection\.json$/i));

  // Auth
  const authMap = [
    ["NextAuth / Auth.js", ["next-auth"]],
    ["Passport", ["passport"]],
    ["Stateless JWT (jsonwebtoken / jose)", ["jsonwebtoken", "jose", "python-jose"]],
    ["Auth0", ["@auth0/", "auth0"]],
    ["Clerk", ["@clerk/clerk-react", "@clerk/nextjs", "@clerk/clerk-sdk-node"]],
    ["Firebase Auth", ["firebase", "firebase-admin"]],
    ["Supabase Auth", ["@supabase/supabase-js", "@supabase/auth-helpers-nextjs"]],
  ];
  for (const [name, candidates] of authMap) {
    let e = null;
    for (const c of candidates) {
      e = c.endsWith("/") ? depPrefix(deps, c) : dep(deps, [c]);
      if (e) break;
    }
    if (e) add(auth, name, `dep: ${e}`);
  }
  if (firstPath(codePaths, /(^|\/)(auth|oauth|session|middleware|guard)(\/|$)/i) && auth.length === 0) {
    add(auth, "Auth/session layer (path evidence)", firstPath(codePaths, /(^|\/)(auth|oauth)(\/|$)/i));
  }
  if (text.includes("django.contrib.auth") || firstPath(paths, /manage\.py$/)) {
    // only claim Django auth when there is also an auth-ish path or keyword
    if (text.includes("contrib.auth")) add(auth, "Django auth", "keyword: django.contrib.auth");
  }

  // Realtime
  if (dep(deps, ["socket.io", "socket.io-client"]) || firstPath(codePaths, /socket/i)) add(realtime, "WebSocket (Socket.IO)", dep(deps, ["socket.io", "socket.io-client"]) ?? firstPath(codePaths, /socket/i));
  else if (depPrefix(deps, "ws") || dep(deps, ["ws"])) add(realtime, "WebSocket (ws)", dep(deps, ["ws"]));
  if (dep(deps, ["pusher", "pusher-js", "ably"])) add(realtime, "Hosted pub/sub (Pusher/Ably)", dep(deps, ["pusher", "ably"]));
  if (firstPath(paths, /text-event-stream|eventsource|\.sse$/i) || text.includes("server-sent") || text.includes("text/event-stream")) add(realtime, "Server-Sent Events", firstPath(paths, /eventsource|\.sse$/i) ?? "keyword: text/event-stream");

  // Validation
  const valMap = [
    ["Zod", ["zod"]],
    ["Joi", ["joi"]],
    ["Yup", ["yup"]],
    ["Pydantic", []],
  ];
  for (const [name, candidates] of valMap) {
    if (candidates.length === 0) {
      if (text.includes("pydantic")) validation.push({ name, evidence: "keyword: pydantic" });
      continue;
    }
    const e = dep(deps, candidates);
    if (e) validation.push({ name, evidence: `dep: ${e}` });
  }

  // Endpoint-ish sample (first few api/route paths, for human spot-checks)
  const endpointHints = codePaths
    .filter((p) => /(^|\/)(api|routes|controllers|handlers|routers)(\/|$)/.test(p) && /\.(ts|tsx|js|py|go|rb|java|php|clj)$/i.test(p))
    .slice(0, 5);

  return { styles, auth, realtime, contracts, validation, endpointHints };
}
