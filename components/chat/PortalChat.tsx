'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { supabase } from '@/lib/utils/api-client'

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
      id: crypto.randomUUID(),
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
        body: { message: input, portal, userId },
      })

      if (error) throw error

      const botMessage: Message = {
        id: crypto.randomUUID(),
        content: data?.response || 'Entschuldigung, ich konnte keine Antwort generieren.',
        sender: 'bot',
        timestamp: new Date().toISOString(),
        portal,
      }

      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        content: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es spaeter erneut.',
        sender: 'bot',
        timestamp: new Date().toISOString(),
        portal,
      }])
    } finally {
      setLoading(false)
    }
  }

  const portalNames = {
    customer: 'Kundenservice',
    driver: 'Fahrerunterstuetzung',
    admin: 'Admin-Hilfe',
    partner: 'Partner-Support',
  }

  const getMessageClasses = (sender: string) => {
    return sender === 'user' 
      ? 'flex justify-end' 
      : 'flex justify-start'
  }

  const getBubbleClasses = (sender: string) => {
    return sender === 'user'
      ? 'max-w-xs px-4 py-2 rounded-lg bg-primary text-white'
      : 'max-w-xs px-4 py-2 rounded-lg bg-gray-100 text-gray-800'
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <Card className="w-96 h-[500px] flex flex-col shadow-lg mb-4">
          <div className="bg-primary text-white p-4 rounded-t-lg">
            <h3 className="font-semibold">{portalNames[portal]} Chat</h3>
            <p className="text-sm opacity-90">Wie koennen wir helfen?</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
            {messages.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>Starten Sie das Gespraech!</p>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={getMessageClasses(msg.sender)}>
                <div className={getBubbleClasses(msg.sender)}>
                  <p className="text-sm">{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t p-4 flex gap-2 bg-white rounded-b-lg">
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
              className="bg-primary hover:bg-primary/90"
            >
              {loading ? '...' : 'Senden'}
            </Button>
          </div>
        </Card>
      )}

      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full w-14 h-14 p-0 bg-primary hover:bg-primary/90 shadow-lg"
        aria-label={isOpen ? 'Chat schliessen' : 'Chat oeffnen'}
      >
        {isOpen ? 'X' : 'Chat'}
      </Button>
    </div>
  )
}
