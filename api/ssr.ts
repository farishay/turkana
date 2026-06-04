import server from "../dist/server/server.js";

const textEncoder = new TextEncoder();

type NodeReq = {
  method?: string;
  url?: string;
  headers: Record<string, string | string[] | undefined>;
  on: (event: "data" | "end" | "error", cb: (chunk?: unknown) => void) => void;
};

type NodeRes = {
  statusCode: number;
  setHeader: (name: string, value: string | string[]) => void;
  end: (body?: Buffer) => void;
};

type ServerRuntime = {
  fetch: (
    request: Request,
    env?: unknown,
    ctx?: unknown,
  ) => Promise<Response> | Response;
};

function buildUrl(req: NodeReq): string {
  const protoHeader = req.headers["x-forwarded-proto"];
  const hostHeader = req.headers["x-forwarded-host"] ?? req.headers.host;
  const protocol = Array.isArray(protoHeader) ? protoHeader[0] : protoHeader;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  const safeProtocol = protocol || "https";
  const safeHost = host || "localhost";
  return `${safeProtocol}://${safeHost}${req.url || "/"}`;
}

function buildHeaders(req: NodeReq): Headers {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    headers.set(name, Array.isArray(value) ? value.join(", ") : value);
  }
  return headers;
}

async function readBody(req: NodeReq): Promise<Buffer | undefined> {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD") return undefined;

  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => {
      const part = Buffer.isBuffer(chunk)
        ? chunk
        : textEncoder.encode(String(chunk));
      chunks.push(Buffer.isBuffer(part) ? part : Buffer.from(part));
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", (error) => reject(error));
  });
}

export default async function handler(
  req: NodeReq,
  res: NodeRes,
): Promise<void> {
  const request = new Request(buildUrl(req), {
    method: req.method || "GET",
    headers: buildHeaders(req),
    body: await readBody(req),
    duplex: "half",
  } as RequestInit);

  const runtime = server as ServerRuntime;
  const response = await runtime.fetch(request, {}, {});

  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  if (!response.body) {
    res.end();
    return;
  }

  const arrayBuffer = await response.arrayBuffer();
  res.end(Buffer.from(arrayBuffer));
}
