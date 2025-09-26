"use client"

import { useState } from "react"
import { Sidebar } from "./sidebar"
import { MainPanel } from "./main-panel"
import { TopBar } from "./top-bar"
import { ConnectionProvider } from "./connection-context"

export function RemoteConnectionManager() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <ConnectionProvider>
      <div className="flex h-screen bg-background text-foreground">
        {/* Top Bar */}
        <TopBar onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)} sidebarCollapsed={sidebarCollapsed} />

        <div className="flex flex-1 pt-14">
          {/* Sidebar */}
          <Sidebar collapsed={sidebarCollapsed} />

          {/* Main Content */}
          <MainPanel />
        </div>
      </div>
    </ConnectionProvider>
  )
}
