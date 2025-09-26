import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { host, port, type, username } = await request.json()

    // Simulate connection testing
    const delay = Math.random() * 2000 + 1000 // 1-3 seconds

    await new Promise((resolve) => setTimeout(resolve, delay))

    // Simulate different connection results
    const success = Math.random() > 0.3 // 70% success rate for demo

    if (success) {
      return NextResponse.json({
        success: true,
        message: `Successfully connected to ${host}:${port} via ${type.toUpperCase()}`,
        details: {
          host,
          port,
          type,
          username,
          latency: Math.floor(Math.random() * 100) + 10,
          serverInfo: `${type.toUpperCase()} Server v2.1.0`,
        },
      })
    } else {
      return NextResponse.json(
        {
          success: false,
          message: `Failed to connect to ${host}:${port}`,
          error: "Connection timeout or authentication failed",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request data",
        error: "Missing required fields",
      },
      { status: 400 },
    )
  }
}
