const BASE_URL = "https://hist.databento.com/v0";

export class DatabentoError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "DatabentoError";
    this.status = status;
    this.payload = payload;
  }
}

function parseErrorBody(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Databento error body was not JSON: ${text.slice(0, 500)}`);
  }
}

function normalizeIso(value) {
  return new Date(`${value.slice(0, 19)}Z`).toISOString();
}

export function createClient(apiKey) {
  if (!apiKey) {
    throw new Error("DATABENTO_API_KEY is required: run with bun --env-file=.env");
  }
  const authorization = `Basic ${Buffer.from(`${apiKey}:`).toString("base64")}`;

  async function request(path, init) {
    const response = await fetch(`${BASE_URL}${path}`, init);
    if (!response.ok) {
      const payload = parseErrorBody(await response.text());
      const message = payload.detail && payload.detail.message ? payload.detail.message : JSON.stringify(payload);
      throw new DatabentoError(`Databento ${path} failed (${response.status}): ${message}`, response.status, payload);
    }
    return response;
  }

  async function postForm(path, params, accept) {
    const response = await request(path, {
      method: "POST",
      headers: { authorization, "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(params),
    });
    if (accept === "json") {
      return response.json();
    }
    return response.text();
  }

  async function getCost(schema, start, end) {
    return postForm("/metadata.get_cost", {
      dataset: "GLBX.MDP3",
      schema,
      symbols: "GC.v.0",
      stype_in: "continuous",
      start,
      end,
    }, "json");
  }

  return {
    async getDatasetRange() {
      const response = await request(`/metadata.get_dataset_range?dataset=GLBX.MDP3`, {
        headers: { authorization },
      });
      return response.json();
    },

    async getRecordCount(schema, start, end) {
      return postForm("/metadata.get_record_count", {
        dataset: "GLBX.MDP3",
        schema,
        symbols: "GC.v.0",
        stype_in: "continuous",
        start,
        end,
      }, "json");
    },

    getCost,

    async getRangeCsv(schema, start, end) {
      return postForm("/timeseries.get_range", {
        dataset: "GLBX.MDP3",
        schema,
        symbols: "GC.v.0",
        stype_in: "continuous",
        start,
        end,
        encoding: "csv",
      }, "text");
    },

    async resolveAvailableEnd(schema) {
      const range = await this.getDatasetRange();
      const schemaRange = range.schema[schema];
      if (!schemaRange || !schemaRange.end) {
        throw new Error(`Dataset range for GLBX.MDP3 has no end for schema ${schema}`);
      }
      return normalizeIso(schemaRange.end);
    },
  };
}
