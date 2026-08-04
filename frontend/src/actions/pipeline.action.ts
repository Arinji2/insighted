"use server";

export async function runFullPipeline(formData: FormData) {
  const file = formData.get("file");
  if (!file) {
    throw new Error("No file uploaded");
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";

  try {
    const response = await fetch(`${backendUrl}/api/pipeline/run`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Failed to process pipeline");
    }

    const data = await response.json();
    return data;
  } catch (error: any) {
    console.error("Pipeline Error:", error);
    throw new Error(error.message || "An unexpected error occurred");
  }
}
