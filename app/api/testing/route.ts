import { NextRequest, NextResponse } from "next/server"
import { GoogleAuth } from "google-auth-library"

const serviceAccount = JSON.parse(process.env.GCP_SERVICE_ACCOUNT || '{}');

async function getIdToken(targetAudience: string): Promise<string> {
  const auth = new GoogleAuth({ credentials: serviceAccount });

  // Obtiene un cliente que sabe generar ID tokens
  const client = await auth.getIdTokenClient(targetAudience);

  const headers = await client.getRequestHeaders();

  const authHeader = headers.get('Authorization') || headers.get('authorization');
  if (!authHeader) throw new Error('No se pudo generar el ID token');

  return authHeader.replace(/^Bearer\s+/, '');
}

export async function POST(request: NextRequest) {
  try {
    const { prompt, activity } = await request.json()

    if (!prompt || !activity) {
      return NextResponse.json(
        { error: "Prompt y activity son requeridos" },
        { status: 400 }
      )
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || ""

    if (!baseUrl) {
      return NextResponse.json(
        { error: "Base URL no configurada" },
        { status: 500 }
      )
    }

    const payload = {
      message: {
        data: "Texto de entrada de prueba para el procesador",
        attributes: {
          type: "test",
          id: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
          config: {
            concepts: ["PIB", "Inflación", "Desempleo"],
            quantity: 10,
            difficulty: "media",
            activity,
          },
        },
      },
      prompt,
    }

    const idToken = await getIdToken(baseUrl)

    const response = await fetch(`${baseUrl}/api/tasks/testing`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Error del servidor externo: ${response.status} ${response.statusText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)

  } catch (error) {
    console.error("Error en API testing:", error)
    
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : "Error interno del servidor"
      },
      { status: 500 }
    )
  }
}