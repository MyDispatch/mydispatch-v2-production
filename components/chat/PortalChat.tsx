'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { supabase } from '@/lib/utils/api-client'
import type { Database } from '@/types/database.types'

interface Message {
  id: string
  content: string
  sender: 'user' | 'bot'
  timestamp: string
  portal: string
}

interface PortalChatProps {
  portal: 'customer' | 'driver' | 'admin' | 'partner'
  userId?: string
}

export function PortalChat({ portal, userId }: PortalChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim()) return

    const userMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      content: input,
      sender: 'user',
      timestamp: new Date().toISOString(),
      portal,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: input,
          portal,
          userId,
        },
      })

      if (error) throw error

      const botMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        content: data.response || 'Entschuldigung, ich konnte keine Antwort generieren.',
        sender: 'bot',
        timestamp: new Date().toISOString(),
        portal,
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        content: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.',
        sender: 'bot',
        timestamp: new Date().toISOString(),
        portal,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const portalNames = {
    customer: 'Kundenservice',
    driver: 'Fahrerunterstützung',
    admin: 'Admin-Hilfe',
    partner: 'Partner-Support',
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <Card className="w-96 h-[500px] flex flex-col shadow-lg">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 rounded-t-lg">
            <h3 className="font-semibold">{portalNames[portal]} Chat</h3>
            <p className="text-sm opacity-90">Wie können wir helfen?</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>Starten Sie das Gespräch!</p>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={\lex \\}
              >
                <div
                  className={\max-w-xs px-4 py-2 rounded-lg \\}
                >
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t p-4 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Geben Sie Ihre Nachricht ein..."
              disabled={loading}
              className="flex-1"
            />
            <Button
              onClick={handleSendMessage}
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? '...' : 'Senden'}
            </Button>
          </div>
        </Card>
      )}

      {/* Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full w-14 h-14 p-0 bg-blue-600 hover:bg-blue-700 shadow-lg"
      >
        {isOpen ? '✕' : '💬'}
      </Button>
    </div>
  )
}
