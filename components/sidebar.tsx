"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ChevronRight,
  ChevronDown,
  Server,
  Folder,
  Plus,
  Terminal,
  Monitor,
  Key,
  FileText,
  Users,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useConnections } from "./connection-context"
import { ConnectionForm } from "./forms/connection-form"
import { GroupForm } from "./forms/group-form"
import { CredentialForm } from "./forms/credential-form"
import { DocumentForm } from "./forms/document-form"

interface SidebarProps {
  collapsed: boolean
}

interface TreeNode {
  id: string
  name: string
  type: "folder" | "ssh" | "telnet" | "rdp" | "vnc" | "credential" | "document"
  children?: TreeNode[]
  expanded?: boolean
  data?: any
}

export function Sidebar({ collapsed }: SidebarProps) {
  const { connections, groups, credentials, documents, connectTo } = useConnections()
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["connections", "credentials", "documents"]))

  const [showConnectionForm, setShowConnectionForm] = useState(false)
  const [showGroupForm, setShowGroupForm] = useState(false)
  const [showCredentialForm, setShowCredentialForm] = useState(false)
  const [showDocumentForm, setShowDocumentForm] = useState(false)

  const toggleNode = (nodeId: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId)
      } else {
        newSet.add(nodeId)
      }
      return newSet
    })
  }

  const handleConnectionClick = (connectionId: string) => {
    connectTo(connectionId)
  }

  const buildTreeData = (): TreeNode[] => {
    const tree: TreeNode[] = []

    // Connections section
    const connectionsByGroup = connections.reduce(
      (acc, conn) => {
        const groupId = conn.group || "default"
        if (!acc[groupId]) acc[groupId] = []
        acc[groupId].push(conn)
        return acc
      },
      {} as Record<string, typeof connections>,
    )

    const connectionsNode: TreeNode = {
      id: "connections",
      name: "Connections",
      type: "folder",
      expanded: expandedNodes.has("connections"),
      children: [],
    }

    // Add groups and their connections
    Object.entries(connectionsByGroup).forEach(([groupId, groupConnections]) => {
      const group = groups.find((g) => g.id === groupId)
      const groupName = group?.name || "Default"

      const groupNode: TreeNode = {
        id: `group-${groupId}`,
        name: groupName,
        type: "folder",
        expanded: expandedNodes.has(`group-${groupId}`),
        children: groupConnections.map((conn) => ({
          id: conn.id,
          name: `${conn.name} (${conn.type.toUpperCase()})`,
          type: conn.type,
          data: conn,
        })),
      }

      connectionsNode.children!.push(groupNode)
    })

    tree.push(connectionsNode)

    // Credentials section
    if (credentials.length > 0) {
      tree.push({
        id: "credentials",
        name: "Credentials",
        type: "folder",
        expanded: expandedNodes.has("credentials"),
        children: credentials.map((cred) => ({
          id: cred.id,
          name: cred.name,
          type: "credential",
          data: cred,
        })),
      })
    }

    // Documents section
    if (documents.length > 0) {
      tree.push({
        id: "documents",
        name: "Documents",
        type: "folder",
        expanded: expandedNodes.has("documents"),
        children: documents.map((doc) => ({
          id: doc.id,
          name: doc.name,
          type: "document",
          data: doc,
        })),
      })
    }

    return tree
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "folder":
        return Folder
      case "ssh":
        return Terminal
      case "telnet":
        return Terminal
      case "rdp":
        return Monitor
      case "vnc":
        return Monitor
      case "credential":
        return Key
      case "document":
        return FileText
      default:
        return Server
    }
  }

  const renderTree = (nodes: TreeNode[], level = 0) => {
    return nodes.map((node) => {
      const Icon = getIcon(node.type)
      const hasChildren = node.children && node.children.length > 0

      return (
        <div key={node.id}>
          <div
            className={cn(
              "flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-secondary/50 cursor-pointer rounded-md mx-1",
              level > 0 && "ml-4",
            )}
            onClick={() => {
              if (hasChildren) {
                toggleNode(node.id)
              } else if (node.type !== "folder" && node.data) {
                if (node.type === "ssh" || node.type === "telnet" || node.type === "rdp" || node.type === "vnc") {
                  handleConnectionClick(node.id)
                }
              }
            }}
          >
            {hasChildren && (
              <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                {node.expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
              </Button>
            )}
            {!hasChildren && <div className="w-4" />}

            <Icon
              className={cn(
                "h-4 w-4",
                node.type === "ssh" && "text-accent",
                node.type === "telnet" && "text-blue-400",
                node.type === "rdp" && "text-orange-400",
                node.type === "vnc" && "text-purple-400",
                node.type === "folder" && "text-muted-foreground",
                node.type === "credential" && "text-yellow-400",
                node.type === "document" && "text-green-400",
              )}
            />

            {!collapsed && <span className="text-sidebar-foreground truncate">{node.name}</span>}
          </div>

          {hasChildren && node.expanded && <div className="ml-2">{renderTree(node.children!, level + 1)}</div>}
        </div>
      )
    })
  }

  return (
    <>
      <div className={cn("bg-sidebar border-r border-border transition-all duration-300", collapsed ? "w-16" : "w-80")}>
        {/* Action Buttons */}
        <div className="p-3 border-b border-border">
          <div className={cn("grid gap-2", collapsed ? "grid-cols-1" : "grid-cols-2")}>
            <Button size="sm" className="bg-primary hover:bg-primary/90" onClick={() => setShowConnectionForm(true)}>
              <Plus className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Session</span>}
            </Button>
            {!collapsed && (
              <Button size="sm" variant="secondary" onClick={() => setShowGroupForm(true)}>
                <Folder className="h-4 w-4 mr-2" />
                Group
              </Button>
            )}
          </div>

          {!collapsed && (
            <div className="grid grid-cols-2 gap-2 mt-2">
              <Button size="sm" variant="outline" onClick={() => setShowCredentialForm(true)}>
                <Key className="h-4 w-4 mr-2" />
                Credential
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowDocumentForm(true)}>
                <FileText className="h-4 w-4 mr-2" />
                Document
              </Button>
            </div>
          )}
        </div>

        {/* Tree View */}
        <ScrollArea className="flex-1 p-2">
          <div className="space-y-1">{renderTree(buildTreeData())}</div>
        </ScrollArea>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-border">
          <div className="space-y-1">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
            >
              <Users className="h-4 w-4" />
              {!collapsed && <span className="ml-2">User Management</span>}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
            >
              <Settings className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Data Sources</span>}
            </Button>
          </div>
        </div>
      </div>

      {/* Forms */}
      <ConnectionForm open={showConnectionForm} onOpenChange={setShowConnectionForm} />
      <GroupForm open={showGroupForm} onOpenChange={setShowGroupForm} />
      <CredentialForm open={showCredentialForm} onOpenChange={setShowCredentialForm} />
      <DocumentForm open={showDocumentForm} onOpenChange={setShowDocumentForm} />
    </>
  )
}
