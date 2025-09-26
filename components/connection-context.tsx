"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface Connection {
  id: string
  name: string
  host: string
  port: number
  type: "ssh" | "telnet" | "rdp" | "vnc"
  username: string
  password?: string
  privateKey?: string
  group: string
  description?: string
  createdAt: Date
}

interface Group {
  id: string
  name: string
  description?: string
  parentId?: string
  createdAt: Date
}

interface Credential {
  id: string
  name: string
  username: string
  password: string
  description?: string
  createdAt: Date
}

interface Document {
  id: string
  name: string
  content: string
  type: "text" | "markdown" | "script"
  description?: string
  createdAt: Date
}

interface ConnectionContextType {
  connections: Connection[]
  groups: Group[]
  credentials: Credential[]
  documents: Document[]
  activeConnections: string[]

  // Connection methods
  addConnection: (connection: Omit<Connection, "id" | "createdAt">) => void
  removeConnection: (id: string) => void
  updateConnection: (id: string, updates: Partial<Connection>) => void
  connectTo: (id: string) => void
  disconnect: (id: string) => void

  // Group methods
  addGroup: (group: Omit<Group, "id" | "createdAt">) => void
  removeGroup: (id: string) => void
  updateGroup: (id: string, updates: Partial<Group>) => void

  // Credential methods
  addCredential: (credential: Omit<Credential, "id" | "createdAt">) => void
  removeCredential: (id: string) => void
  updateCredential: (id: string, updates: Partial<Credential>) => void

  // Document methods
  addDocument: (document: Omit<Document, "id" | "createdAt">) => void
  removeDocument: (id: string) => void
  updateDocument: (id: string, updates: Partial<Document>) => void
}

const ConnectionContext = createContext<ConnectionContextType | undefined>(undefined)

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const [connections, setConnections] = useState<Connection[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [credentials, setCredentials] = useState<Credential[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [activeConnections, setActiveConnections] = useState<string[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedConnections = localStorage.getItem("rm-connections")
    const savedGroups = localStorage.getItem("rm-groups")
    const savedCredentials = localStorage.getItem("rm-credentials")
    const savedDocuments = localStorage.getItem("rm-documents")

    if (savedConnections) {
      setConnections(
        JSON.parse(savedConnections).map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
        })),
      )
    }
    if (savedGroups) {
      setGroups(
        JSON.parse(savedGroups).map((g: any) => ({
          ...g,
          createdAt: new Date(g.createdAt),
        })),
      )
    }
    if (savedCredentials) {
      setCredentials(
        JSON.parse(savedCredentials).map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
        })),
      )
    }
    if (savedDocuments) {
      setDocuments(
        JSON.parse(savedDocuments).map((d: any) => ({
          ...d,
          createdAt: new Date(d.createdAt),
        })),
      )
    }
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("rm-connections", JSON.stringify(connections))
  }, [connections])

  useEffect(() => {
    localStorage.setItem("rm-groups", JSON.stringify(groups))
  }, [groups])

  useEffect(() => {
    localStorage.setItem("rm-credentials", JSON.stringify(credentials))
  }, [credentials])

  useEffect(() => {
    localStorage.setItem("rm-documents", JSON.stringify(documents))
  }, [documents])

  // Connection methods
  const addConnection = (connectionData: Omit<Connection, "id" | "createdAt">) => {
    const newConnection: Connection = {
      ...connectionData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }
    setConnections((prev) => [...prev, newConnection])
  }

  const removeConnection = (id: string) => {
    setConnections((prev) => prev.filter((c) => c.id !== id))
    setActiveConnections((prev) => prev.filter((c) => c !== id))
  }

  const updateConnection = (id: string, updates: Partial<Connection>) => {
    setConnections((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)))
  }

  const connectTo = (id: string) => {
    if (!activeConnections.includes(id)) {
      setActiveConnections((prev) => [...prev, id])
    }
  }

  const disconnect = (id: string) => {
    setActiveConnections((prev) => prev.filter((c) => c !== id))
  }

  // Group methods
  const addGroup = (groupData: Omit<Group, "id" | "createdAt">) => {
    const newGroup: Group = {
      ...groupData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }
    setGroups((prev) => [...prev, newGroup])
  }

  const removeGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id))
    // Update connections that belong to this group
    setConnections((prev) => prev.map((c) => (c.group === id ? { ...c, group: "default" } : c)))
  }

  const updateGroup = (id: string, updates: Partial<Group>) => {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)))
  }

  // Credential methods
  const addCredential = (credentialData: Omit<Credential, "id" | "createdAt">) => {
    const newCredential: Credential = {
      ...credentialData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }
    setCredentials((prev) => [...prev, newCredential])
  }

  const removeCredential = (id: string) => {
    setCredentials((prev) => prev.filter((c) => c.id !== id))
  }

  const updateCredential = (id: string, updates: Partial<Credential>) => {
    setCredentials((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)))
  }

  // Document methods
  const addDocument = (documentData: Omit<Document, "id" | "createdAt">) => {
    const newDocument: Document = {
      ...documentData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }
    setDocuments((prev) => [...prev, newDocument])
  }

  const removeDocument = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id))
  }

  const updateDocument = (id: string, updates: Partial<Document>) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)))
  }

  return (
    <ConnectionContext.Provider
      value={{
        connections,
        groups,
        credentials,
        documents,
        activeConnections,
        addConnection,
        removeConnection,
        updateConnection,
        connectTo,
        disconnect,
        addGroup,
        removeGroup,
        updateGroup,
        addCredential,
        removeCredential,
        updateCredential,
        addDocument,
        removeDocument,
        updateDocument,
      }}
    >
      {children}
    </ConnectionContext.Provider>
  )
}

export function useConnections() {
  const context = useContext(ConnectionContext)
  if (context === undefined) {
    throw new Error("useConnections must be used within a ConnectionProvider")
  }
  return context
}
