"use server";

export async function runFullPipeline(formData: FormData) {
  const file = formData.get("file");
  if (!file) throw new Error("No file uploaded");

  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

  const response = await fetch(`${backendUrl}/api/pipeline/run`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to process pipeline");
  }

  return await response.json();
}

export async function generateWorksheetAction(insight: any) {
  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

  const response = await fetch(`${backendUrl}/api/pipeline/worksheet`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(insight),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to generate worksheet");
  }

  const data = await response.json();
  if (!data || !data.questions) {
    throw new Error("Backend returned an incomplete worksheet.");
  }
  return data;
}
