"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { ChevronRight, ChevronLeft, Info, Activity, Clock, Settings } from "lucide-react"

interface ConnectionInfoProps {
  session: {
    id: string
    name: string
    type: string
    status: string
  }
}

export function ConnectionInfo({ session }: ConnectionInfoProps) {
  const [collapsed, setCollapsed] = useState(false)

  if (collapsed) {
    return (
      <div className="w-8 bg-card border-l border-border flex flex-col items-center py-2">
        <Button variant="ghost" size="sm" onClick={() => setCollapsed(false)} className="h-8 w-8 p-0">
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Connection Info</h3>
        <Button variant="ghost" size="sm" onClick={() => setCollapsed(true)} className="h-8 w-8 p-0">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Connection Status */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Status
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Connection</span>
                <Badge variant="secondary" className="bg-accent/20 text-accent">
                  Connected
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Protocol</span>
                <span className="text-sm text-foreground">{session.type.toUpperCase()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Duration</span>
                <span className="text-sm text-foreground">00:15:32</span>
              </div>
            </div>
          </div>

          {/* Server Details */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Info className="h-4 w-4" />
              Server Details
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Host</span>
                <span className="text-sm text-foreground">192.168.1.100</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Port</span>
                <span className="text-sm text-foreground">
                  {session.type === "ssh" ? "22" : session.type === "rdp" ? "3389" : "23"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">User</span>
                <span className="text-sm text-foreground">admin</span>
              </div>
            </div>
          </div>

          {/* Session Logs */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Recent Activity
            </h4>
            <div className="space-y-2">
              <div className="text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>10:45:23</span>
                  <span>Connection established</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>10:45:25</span>
                  <span>Authentication successful</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                <div className="flex justify-between">
                  <span>10:47:12</span>
                  <span>Command executed: ls -la</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Actions
            </h4>
            <div className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                Save Session
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                Export Logs
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                Connection Settings
              </Button>
              <Button variant="destructive" size="sm" className="w-full justify-start">
                Disconnect
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
