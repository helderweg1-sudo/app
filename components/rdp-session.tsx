"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Monitor, Maximize, Settings, Copy, Play, Minimize } from "lucide-react"

interface RDPSessionProps {
  session: {
    id: string
    name: string
    type: "rdp" | "vnc"
    status: string
    host: string
    port: number
    username: string
  }
}

export function RDPSession({ session }: RDPSessionProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [connectionLog, setConnectionLog] = useState<string[]>([])

  useEffect(() => {
    setConnectionLog([
      `[${new Date().toLocaleTimeString()}] Initializing ${session.type.toUpperCase()} connection...`,
      `[${new Date().toLocaleTimeString()}] Connecting to ${session.host}:${session.port}`,
      `[${new Date().toLocaleTimeString()}] Authenticating user: ${session.username}`,
    ])

    const connectTimer = setTimeout(() => {
      setIsConnected(true)
      setConnectionLog((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Connection established successfully!`,
        `[${new Date().toLocaleTimeString()}] Remote desktop session active`,
      ])
    }, 3000)

    return () => clearTimeout(connectTimer)
  }, [session])

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const reconnect = () => {
    setIsConnected(false)
    setConnectionLog([`[${new Date().toLocaleTimeString()}] Reconnecting to ${session.host}...`])

    setTimeout(() => {
      setIsConnected(true)
      setConnectionLog((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Reconnected successfully!`])
    }, 2000)
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* RDP Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            {session.name} ({session.type.toUpperCase()}) - {session.host}:{session.port}
          </span>
          <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-accent" : "bg-yellow-500"}`} />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" title="Send Ctrl+Alt+Del">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={toggleFullscreen} title="Toggle fullscreen">
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
          {!isConnected && (
            <Button variant="ghost" size="sm" onClick={reconnect} title="Reconnect">
              <Play className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm" title="Display settings">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* RDP Content Area */}
      <div className="flex-1 bg-slate-800 flex items-center justify-center relative">
        {!isConnected ? (
          <div className="text-center">
            <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <h3 className="text-lg font-semibold text-foreground mb-2">Connecting to Remote Desktop...</h3>
            <div className="bg-card p-4 rounded-lg border border-border max-w-md">
              <div className="text-left space-y-1">
                {connectionLog.map((log, index) => (
                  <div key={index} className="text-sm text-muted-foreground font-mono">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-900 to-blue-800 flex items-center justify-center">
            {/* Simulated Windows Desktop */}
            <div className="w-full h-full relative bg-gradient-to-br from-blue-600 to-blue-800">
              {/* Taskbar */}
              <div className="absolute bottom-0 left-0 right-0 h-12 bg-gray-800 border-t border-gray-600 flex items-center px-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                    <span className="text-white text-xs font-bold">⊞</span>
                  </div>
                  <div className="w-12 h-8 bg-gray-700 rounded flex items-center justify-center">
                    <Monitor className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="flex-1" />
                <div className="text-white text-sm">{new Date().toLocaleTimeString()}</div>
              </div>

              {/* Desktop Icons */}
              <div className="absolute top-4 left-4 space-y-4">
                <div className="flex flex-col items-center gap-1 w-16">
                  <div className="w-8 h-8 bg-yellow-500 rounded"></div>
                  <span className="text-white text-xs text-center">Folder</span>
                </div>
                <div className="flex flex-col items-center gap-1 w-16">
                  <div className="w-8 h-8 bg-blue-500 rounded"></div>
                  <span className="text-white text-xs text-center">App</span>
                </div>
              </div>

              {/* Center message */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black/20 backdrop-blur-sm p-6 rounded-lg text-center">
                  <Monitor className="h-12 w-12 text-white mx-auto mb-4" />
                  <h3 className="text-white text-lg font-semibold mb-2">Remote Desktop Active</h3>
                  <p className="text-white/80 text-sm">
                    Connected to {session.host} as {session.username}
                  </p>
                  <p className="text-white/60 text-xs mt-2">
                    In a real implementation, this would show the actual remote desktop using noVNC or similar
                    technology
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
