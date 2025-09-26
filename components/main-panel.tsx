"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TerminalSession } from "./terminal-session"
import { RDPSession } from "./rdp-session"
import { ConnectionInfo } from "./connection-info"
import { X, Terminal, Monitor } from "lucide-react"
import { useConnections } from "./connection-context"

interface Session {
  id: string
  name: string
  type: "ssh" | "telnet" | "rdp" | "vnc"
  status: "connected" | "connecting" | "disconnected"
  host: string
  port: number
  username: string
}

export function MainPanel() {
  const { connections, activeConnections, disconnect } = useConnections()
  const [sessions, setSessions] = useState<Session[]>([])
  const [activeSession, setActiveSession] = useState("")

  // Update sessions when active connections change
  useEffect(() => {
    const newSessions = activeConnections
      .map((connId) => {
        const connection = connections.find((c) => c.id === connId)
        if (!connection) return null

        return {
          id: connection.id,
          name: connection.name,
          type: connection.type,
          status: "connected" as const,
          host: connection.host,
          port: connection.port,
          username: connection.username,
        }
      })
      .filter(Boolean) as Session[]

    setSessions(newSessions)

    // Set active session to first session if none selected
    if (newSessions.length > 0 && !activeSession) {
      setActiveSession(newSessions[0].id)
    }

    // Clear active session if it's no longer in the list
    if (activeSession && !newSessions.find((s) => s.id === activeSession)) {
      setActiveSession(newSessions[0]?.id || "")
    }
  }, [activeConnections, connections, activeSession])

  const closeSession = (sessionId: string) => {
    disconnect(sessionId)
  }

  const getSessionIcon = (type: string) => {
    switch (type) {
      case "ssh":
      case "telnet":
        return Terminal
      case "rdp":
      case "vnc":
        return Monitor
      default:
        return Terminal
    }
  }

  if (sessions.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <Terminal className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Active Sessions</h3>
          <p className="text-muted-foreground mb-4">Select a connection from the sidebar to start a new session</p>
          <div className="text-sm text-muted-foreground mt-4 max-w-md">
            <p>To get started:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Click "Session" to create a new connection</li>
              <li>Or double-click an existing connection in the sidebar</li>
              <li>Organize connections using Groups</li>
              <li>Store credentials securely for reuse</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      <Tabs value={activeSession} onValueChange={setActiveSession} className="flex-1 flex flex-col">
        {/* Session Tabs */}
        <div className="border-b border-border bg-card">
          <TabsList className="h-auto p-0 bg-transparent">
            {sessions.map((session) => {
              const Icon = getSessionIcon(session.type)
              return (
                <TabsTrigger
                  key={session.id}
                  value={session.id}
                  className="relative px-4 py-3 data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{session.name}</span>
                    <div
                      className={`w-2 h-2 rounded-full ${
                        session.status === "connected"
                          ? "bg-accent"
                          : session.status === "connecting"
                            ? "bg-yellow-500"
                            : "bg-destructive"
                      }`}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-4 w-4 p-0 ml-2 hover:bg-destructive/20"
                      onClick={(e) => {
                        e.stopPropagation()
                        closeSession(session.id)
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </div>

        {/* Session Content */}
        <div className="flex-1">
          {sessions.map((session) => (
            <TabsContent key={session.id} value={session.id} className="h-full m-0">
              <div className="h-full flex">
                {/* Main Session Area */}
                <div className="flex-1">
                  {(session.type === "ssh" || session.type === "telnet") && <TerminalSession session={session} />}
                  {(session.type === "rdp" || session.type === "vnc") && <RDPSession session={session} />}
                </div>

                {/* Connection Info Panel */}
                <ConnectionInfo session={session} />
              </div>
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  )
}
