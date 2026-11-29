import { API_BASE } from "@/lib/api";

export interface VerifiedField {
  field: string;
  expected: string;
  extracted: string | null;
  match: boolean;
}

export interface VerifyDocumentResult {
  status: "done" | "failed" | "timeout" | "unavailable";
  allMatch: boolean;
  ocrConfidence: number | null;
  fields: VerifiedField[];
}

export async function verifyRegistrationDocument(
  file: File,
  docType: string,
  expectedFields: Record<string, string>,
): Promise<VerifyDocumentResult> {
  const data = new FormData();
  data.append("File", file);
  data.append("DocType", docType);
  data.append("ExpectedFieldsJson", JSON.stringify(expectedFields));

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api/Auth/verify-document`, { method: "POST", body: data });
  } catch {
    return { status: "unavailable", allMatch: false, ocrConfidence: null, fields: [] };
  }

  if (res.status === 503) {
    return { status: "unavailable", allMatch: false, ocrConfidence: null, fields: [] };
  }

  if (!res.ok) {
    return { status: "failed", allMatch: false, ocrConfidence: null, fields: [] };
  }

  const body = await res.json().catch(() => null);

  if (!body || body.status !== "done") {
    return {
      status: body?.status === "timeout" ? "timeout" : "failed",
      allMatch: false,
      ocrConfidence: null,
      fields: [],
    };
  }

  return {
    status: "done",
    allMatch: !!body.allMatch,
    ocrConfidence: body.ocrConfidence ?? null,
    fields: (body.fields ?? []).map((f: VerifiedField) => ({
      field: f.field,
      expected: f.expected,
      extracted: f.extracted ?? null,
      match: !!f.match,
    })),
  };
}
