"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useConnections } from "../connection-context"

interface ConnectionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ConnectionForm({ open, onOpenChange }: ConnectionFormProps) {
  const { addConnection, groups } = useConnections()
  const [formData, setFormData] = useState({
    name: "",
    host: "",
    port: 22,
    type: "ssh" as "ssh" | "telnet" | "rdp" | "vnc",
    username: "",
    password: "",
    privateKey: "",
    group: "default",
    description: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.host || !formData.username) {
      alert("Please fill in all required fields")
      return
    }

    addConnection(formData)

    // Reset form
    setFormData({
      name: "",
      host: "",
      port: 22,
      type: "ssh",
      username: "",
      password: "",
      privateKey: "",
      group: "default",
      description: "",
    })

    onOpenChange(false)
  }

  const getDefaultPort = (type: string) => {
    switch (type) {
      case "ssh":
        return 22
      case "telnet":
        return 23
      case "rdp":
        return 3389
      case "vnc":
        return 5900
      default:
        return 22
    }
  }

  const handleTypeChange = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      type: type as "ssh" | "telnet" | "rdp" | "vnc",
      port: getDefaultPort(type),
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>New Connection</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Connection Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="My Server"
                required
              />
            </div>

            <div>
              <Label htmlFor="type">Connection Type</Label>
              <Select value={formData.type} onValueChange={handleTypeChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ssh">SSH</SelectItem>
                  <SelectItem value="telnet">Telnet</SelectItem>
                  <SelectItem value="rdp">RDP</SelectItem>
                  <SelectItem value="vnc">VNC</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label htmlFor="host">Host/IP Address *</Label>
              <Input
                id="host"
                value={formData.host}
                onChange={(e) => setFormData((prev) => ({ ...prev, host: e.target.value }))}
                placeholder="192.168.1.100 or server.example.com"
                required
              />
            </div>

            <div>
              <Label htmlFor="port">Port</Label>
              <Input
                id="port"
                type="number"
                value={formData.port}
                onChange={(e) => setFormData((prev) => ({ ...prev, port: Number.parseInt(e.target.value) || 22 }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="username">Username *</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
                placeholder="admin"
                required
              />
            </div>

            <div>
              <Label htmlFor="group">Group</Label>
              <Select
                value={formData.group}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, group: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {(formData.type === "ssh" || formData.type === "rdp") && (
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Leave empty to use SSH key"
              />
            </div>
          )}

          {formData.type === "ssh" && (
            <div>
              <Label htmlFor="privateKey">Private Key (Optional)</Label>
              <Textarea
                id="privateKey"
                value={formData.privateKey}
                onChange={(e) => setFormData((prev) => ({ ...prev, privateKey: e.target.value }))}
                placeholder="-----BEGIN PRIVATE KEY-----"
                rows={3}
              />
            </div>
          )}

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Optional description"
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Connection</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
