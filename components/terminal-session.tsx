"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Download, Settings, Play } from "lucide-react"

interface TerminalSessionProps {
  session: {
    id: string
    name: string
    type: "ssh" | "telnet"
    status: string
    host: string
    port: number
    username: string
  }
}

export function TerminalSession({ session }: TerminalSessionProps) {
  const terminalRef = useRef<HTMLDivElement>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [terminalContent, setTerminalContent] = useState<string[]>([])
  const [currentInput, setCurrentInput] = useState("")
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  useEffect(() => {
    // Simulate connection process
    setTerminalContent([
      `[${new Date().toLocaleTimeString()}] Connecting to ${session.host}:${session.port}...`,
      `[${new Date().toLocaleTimeString()}] Using ${session.type.toUpperCase()} protocol`,
      `[${new Date().toLocaleTimeString()}] Authenticating as ${session.username}...`,
    ])

    const connectTimer = setTimeout(() => {
      setIsConnected(true)
      setTerminalContent((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Connection established successfully!`,
        `Welcome to ${session.host}`,
        `Last login: ${new Date().toLocaleDateString()} from your-ip`,
        "",
        `${session.username}@${session.host}:~$ `,
      ])
    }, 2000)

    return () => clearTimeout(connectTimer)
  }, [session])

  const executeCommand = (command: string) => {
    const cmd = command.trim()
    if (!cmd) return

    // Add to history
    setCommandHistory((prev) => [...prev, cmd])
    setHistoryIndex(-1)

    // Simulate command execution
    const responses: Record<string, string[]> = {
      ls: ["Documents", "Downloads", "Pictures", "Videos", "Desktop"],
      pwd: [`/home/${session.username}`],
      whoami: [session.username],
      date: [new Date().toString()],
      uptime: ["up 5 days, 12:34, 2 users, load average: 0.15, 0.10, 0.05"],
      ps: ["PID TTY TIME CMD", "1234 pts/0 00:00:01 bash", "5678 pts/0 00:00:00 ps"],
      help: ["Available commands: ls, pwd, whoami, date, uptime, ps, clear, exit"],
      clear: ["CLEAR_SCREEN"],
      exit: ["Connection closed by remote host."],
    }

    const response = responses[cmd.toLowerCase()] || [`bash: ${cmd}: command not found`]

    setTimeout(
      () => {
        setTerminalContent((prev) => {
          const newContent = [...prev]
          newContent[newContent.length - 1] += cmd

          if (cmd.toLowerCase() === "clear") {
            return [`${session.username}@${session.host}:~$ `]
          } else if (cmd.toLowerCase() === "exit") {
            setIsConnected(false)
            return [...newContent, ...response, "[Connection closed]"]
          } else {
            return [...newContent, ...response, `${session.username}@${session.host}:~$ `]
          }
        })
      },
      Math.random() * 500 + 200,
    ) // Simulate network delay
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (!isConnected) return

    if (e.key === "Enter") {
      executeCommand(currentInput)
      setCurrentInput("")
    } else if (e.key === "Backspace") {
      setCurrentInput((prev) => prev.slice(0, -1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
        setHistoryIndex(newIndex)
        setCurrentInput(commandHistory[newIndex])
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1)
          setCurrentInput("")
        } else {
          setHistoryIndex(newIndex)
          setCurrentInput(commandHistory[newIndex])
        }
      }
    } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      setCurrentInput((prev) => prev + e.key)
    }
  }

  const copyToClipboard = () => {
    const text = terminalContent.join("\n")
    navigator.clipboard.writeText(text)
  }

  const reconnect = () => {
    setIsConnected(false)
    setTerminalContent([`[${new Date().toLocaleTimeString()}] Reconnecting to ${session.host}:${session.port}...`])

    setTimeout(() => {
      setIsConnected(true)
      setTerminalContent((prev) => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] Reconnected successfully!`,
        `${session.username}@${session.host}:~$ `,
      ])
    }, 1500)
  }

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [terminalContent, currentInput])

  return (
    <div className="h-full flex flex-col bg-terminal">
      {/* Terminal Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">
            {session.name} ({session.type.toUpperCase()}) - {session.host}:{session.port}
          </span>
          <div className={`w-2 h-2 rounded-full ${isConnected ? "bg-accent" : "bg-yellow-500"}`} />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={copyToClipboard} title="Copy terminal content">
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" title="Download session log">
            <Download className="h-4 w-4" />
          </Button>
          {!isConnected && (
            <Button variant="ghost" size="sm" onClick={reconnect} title="Reconnect">
              <Play className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" size="sm" title="Terminal settings">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Terminal Content */}
      <div
        ref={terminalRef}
        className="flex-1 p-4 font-mono text-sm text-terminal-foreground bg-terminal overflow-auto cursor-text"
        tabIndex={0}
        onKeyDown={handleKeyPress}
        onClick={() => terminalRef.current?.focus()}
      >
        {terminalContent.map((line, index) => (
          <div key={index} className="whitespace-pre-wrap">
            {index === terminalContent.length - 1 && isConnected && line.endsWith("$ ") ? (
              <>
                {line}
                {currentInput}
                <span className="bg-terminal-foreground text-terminal animate-pulse">_</span>
              </>
            ) : (
              line
            )}
          </div>
        ))}

        {!isConnected && terminalContent.length > 0 && (
          <div className="mt-4 text-yellow-400">
            Connection lost. Click the reconnect button to restore the session.
          </div>
        )}
      </div>
    </div>
  )
}
