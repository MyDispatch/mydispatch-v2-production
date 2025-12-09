'use client'

/**
 * MYDISPATCH INTELLIGENTER AI CHATBOT
 *
 * Kontext-bewusster Chatbot für alle Portale:
 * - Lead/Marketing: Preise, Features, Demo
 * - Dashboard: Aufträge, Fahrer, Rechnungen
 * - Fahrer-Portal: Aufträge, Navigation, Status
 * - Kunden-Portal: Buchungen, Stornierung, Zahlung
 *
 * Features:
 * - Automatische Kontexterkennung
 * - Schnellaktionen pro Bereich
 * - Markdown-Rendering
 * - Persistente Unterhaltung
 */

import { useState, useRef, useEffect, FormEvent, ChangeEvent, useCallback, RefObject } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
// import { Badge } from "@/components/ui/badge" - Not currently used
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Loader2,
  HelpCircle,
  CreditCard,
  Car,
  Calendar,
  FileText,
  Settings,
  Phone,
} from 'lucide-react'

// =============================================================================
// TYPEN
// =============================================================================

interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

type ChatContext =
  | 'lead' // Marketing/Pre-Login
  | 'dashboard' // Zentrale
  | 'driver' // Fahrer-Portal
  | 'customer' // Kunden-Portal
  | 'admin' // Admin-Bereich
  | 'billing' // Rechnungen/Preise
  | 'support' // Support-Anfragen

interface QuickAction {
  label: string
  icon: typeof HelpCircle
  prompt: string
}

interface IntelligentChatbotProps {
  context: ChatContext
  userId?: string
  companyId?: string
  userName?: string
  variant?: 'floating' | 'embedded' | 'fullscreen'
  position?: 'bottom-right' | 'bottom-left'
  className?: string
}

// =============================================================================
// KONTEXT-SPEZIFISCHE KONFIGURATION
// =============================================================================

const CONTEXT_CONFIG: Record<
  ChatContext,
  {
    title: string
    subtitle: string
    welcomeMessage: string
    quickActions: QuickAction[]
    systemPrompt: string
  }
> = {
  lead: {
    title: 'MyDispatch Assistent',
    subtitle: 'Fragen zu Preisen & Features',
    welcomeMessage:
      'Hallo! Ich bin Ihr MyDispatch-Assistent. Wie kann ich Ihnen bei Ihrer Entscheidung helfen?',
    quickActions: [
      {
        label: 'Was kostet MyDispatch?',
        icon: CreditCard,
        prompt: 'Was kostet MyDispatch? Welche Tarife gibt es?',
      },
      {
        label: 'Funktionen zeigen',
        icon: Settings,
        prompt: 'Welche Funktionen hat MyDispatch? Was kann die Software?',
      },
      {
        label: 'Demo anfragen',
        icon: Calendar,
        prompt: 'Ich möchte eine Demo von MyDispatch vereinbaren',
      },
      { label: 'Kontakt aufnehmen', icon: Phone, prompt: 'Wie kann ich den Support kontaktieren?' },
    ],
    systemPrompt:
      'Du bist ein hilfsbereiter Vertriebsassistent für MyDispatch. Erkläre Preise (Starter 39€, Business 99€, Enterprise individuell) und Features freundlich und überzeugend.',
  },
  dashboard: {
    title: 'Dispositions-Hilfe',
    subtitle: 'Hilfe für Ihre Zentrale',
    welcomeMessage: 'Wie kann ich Ihnen bei der Disposition helfen?',
    quickActions: [
      {
        label: 'Auftrag erstellen',
        icon: FileText,
        prompt: 'Wie erstelle ich einen neuen Auftrag?',
      },
      {
        label: 'Fahrer zuweisen',
        icon: Car,
        prompt: 'Wie weise ich einem Auftrag einen Fahrer zu?',
      },
      {
        label: 'Rechnung erstellen',
        icon: CreditCard,
        prompt: 'Wie erstelle ich eine Rechnung für einen Kunden?',
      },
      {
        label: 'Einstellungen',
        icon: Settings,
        prompt: 'Wo finde ich die Unternehmenseinstellungen?',
      },
    ],
    systemPrompt:
      'Du bist ein Experte für die MyDispatch Dispositionssoftware. Hilf bei der Verwaltung von Aufträgen, Fahrern, Kunden und Rechnungen.',
  },
  driver: {
    title: 'Fahrer-Hilfe',
    subtitle: 'Unterstützung für unterwegs',
    welcomeMessage: 'Hallo! Wie kann ich Ihnen auf Ihrer Tour helfen?',
    quickActions: [
      { label: 'Auftrag annehmen', icon: FileText, prompt: 'Wie nehme ich einen Auftrag an?' },
      {
        label: 'Navigation starten',
        icon: Car,
        prompt: 'Wie starte ich die Navigation zum Kunden?',
      },
      {
        label: 'Problem melden',
        icon: HelpCircle,
        prompt: 'Ich habe ein Problem mit einem Auftrag',
      },
      { label: 'Schicht beenden', icon: Settings, prompt: 'Wie beende ich meine Schicht?' },
    ],
    systemPrompt:
      'Du bist ein Assistent für Taxi- und Mietwagenfahrer. Hilf bei der Bedienung der MyDispatch Fahrer-App, Navigation und Auftragsannahme.',
  },
  customer: {
    title: 'Kunden-Service',
    subtitle: 'Ihre Fragen, unsere Antworten',
    welcomeMessage: 'Willkommen! Wie kann ich Ihnen bei Ihrer Buchung helfen?',
    quickActions: [
      { label: 'Fahrt buchen', icon: Car, prompt: 'Wie buche ich eine Fahrt?' },
      { label: 'Stornieren', icon: X, prompt: 'Wie kann ich eine Buchung stornieren?' },
      { label: 'Bezahlung', icon: CreditCard, prompt: 'Welche Zahlungsmethoden gibt es?' },
      {
        label: 'Fahrer kontaktieren',
        icon: MessageSquare,
        prompt: 'Wie kontaktiere ich meinen Fahrer?',
      },
    ],
    systemPrompt:
      'Du bist ein freundlicher Kundenservice-Assistent. Hilf Kunden bei Buchungen, Stornierungen und allgemeinen Fragen zur Fahrt.',
  },
  admin: {
    title: 'Admin-Assistent',
    subtitle: 'Technische Unterstützung',
    welcomeMessage: 'Admin-Bereich. Wie kann ich bei der Systemverwaltung helfen?',
    quickActions: [
      {
        label: 'Benutzer verwalten',
        icon: User,
        prompt: 'Wie verwalte ich Benutzer und Berechtigungen?',
      },
      { label: 'API-Einstellungen', icon: Settings, prompt: 'Wo finde ich die API-Schlüssel?' },
      { label: 'Logs prüfen', icon: FileText, prompt: 'Wie prüfe ich die System-Logs?' },
      { label: 'Backup erstellen', icon: HelpCircle, prompt: 'Wie erstelle ich ein Backup?' },
    ],
    systemPrompt:
      'Du bist ein technischer Assistent für MyDispatch-Administratoren. Hilf bei Systemkonfiguration, Benutzerverwaltung und technischen Fragen.',
  },
  billing: {
    title: 'Abrechnungs-Hilfe',
    subtitle: 'Fragen zu Rechnungen',
    welcomeMessage: 'Wie kann ich Ihnen bei Abrechnungsfragen helfen?',
    quickActions: [
      { label: 'Rechnung erstellen', icon: FileText, prompt: 'Wie erstelle ich eine Rechnung?' },
      { label: 'Tarif wechseln', icon: CreditCard, prompt: 'Wie wechsle ich meinen Tarif?' },
      {
        label: 'Zahlungsmethode',
        icon: CreditCard,
        prompt: 'Wie ändere ich meine Zahlungsmethode?',
      },
      {
        label: 'Rechnungsverlauf',
        icon: FileText,
        prompt: 'Wo finde ich meine bisherigen Rechnungen?',
      },
    ],
    systemPrompt:
      'Du bist ein Experte für Abrechnungen in MyDispatch. Hilf bei Rechnungen, Tarifen und Zahlungsfragen.',
  },
  support: {
    title: 'Support-Chat',
    subtitle: 'Technische Unterstützung',
    welcomeMessage: 'Support-Team hier. Wie können wir Ihnen helfen?',
    quickActions: [
      {
        label: 'Technisches Problem',
        icon: HelpCircle,
        prompt: 'Ich habe ein technisches Problem',
      },
      {
        label: 'Feature-Anfrage',
        icon: Sparkles,
        prompt: 'Ich habe einen Vorschlag für ein neues Feature',
      },
      { label: 'Account-Hilfe', icon: User, prompt: 'Ich brauche Hilfe mit meinem Account' },
      { label: 'Kontakt', icon: Phone, prompt: 'Ich möchte mit einem Menschen sprechen' },
    ],
    systemPrompt:
      'Du bist ein freundlicher Support-Mitarbeiter für MyDispatch. Hilf bei technischen Problemen und leite bei Bedarf an den Human-Support weiter.',
  },
}

type ChatConfig = (typeof CONTEXT_CONFIG)[ChatContext]

interface ChatContentProps {
  config: ChatConfig
  messages: ChatMessage[]
  isLoading: boolean
  variant: IntelligentChatbotProps['variant']
  position: IntelligentChatbotProps['position']
  input: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void
  onQuickAction: (action: QuickAction) => void
  onClose?: () => void
  formatMessage: (content: string) => string
  messagesEndRef: RefObject<HTMLDivElement | null>
}

// =============================================================================
// CHAT HOOK
// =============================================================================

function useChat(options: { api: string; context: ChatContext; systemPrompt: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value)
  }

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return

      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: content.trim(),
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setInput('')
      setIsLoading(true)

      try {
        const response = await fetch(options.api, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, userMessage].map((m) => ({
              role: m.role,
              content: m.content,
            })),
            context: options.context,
            systemPrompt: options.systemPrompt,
          }),
        })

        if (!response.ok) throw new Error('API Error')

        const data = await response.json()
        const assistantMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            data.response || data.content || 'Entschuldigung, ich konnte keine Antwort generieren.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, assistantMessage])
      } catch (error) {
        console.error('Chat error:', error)
        const errorMessage: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content:
            'Es tut mir leid, es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder kontaktieren Sie unseren Support.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      } finally {
        setIsLoading(false)
      }
    },
    [messages, isLoading, options]
  )

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    await sendMessage(input)
  }

  const clearMessages = () => {
    setMessages([])
  }

  return {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    sendMessage,
    clearMessages,
  }
}

function ChatContent({
  config,
  messages,
  isLoading,
  variant,
  position: _position,
  input,
  onSubmit,
  onInputChange,
  onQuickAction,
  onClose,
  formatMessage,
  messagesEndRef,
}: ChatContentProps) {
  return (
    <>
      {/* Header */}
      <CardHeader className="px-4 py-3 bg-primary text-primary-foreground rounded-t-xl shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-foreground/20 rounded-full flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">{config.title}</h3>
              <p className="text-xs opacity-90">{config.subtitle}</p>
            </div>
          </div>
          {variant === 'floating' && onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {/* Welcome Message */}
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-2 max-w-[85%]">
                    <p className="text-sm">{config.welcomeMessage}</p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {config.quickActions.map((action, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => onQuickAction(action)}
                      disabled={isLoading}
                      className="justify-start gap-2 h-auto py-2 px-3 text-left"
                    >
                      <action.icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs truncate">{action.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Chat Messages */}
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3',
                  message.role === 'user' && 'flex-row-reverse'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                    message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-primary/10'
                  )}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4 text-primary" />
                  )}
                </div>
                <div
                  className={cn(
                    'rounded-2xl px-4 py-2 max-w-[85%]',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-none'
                      : 'bg-muted rounded-tl-none'
                  )}
                >
                  <p className="text-sm whitespace-pre-wrap">{formatMessage(message.content)}</p>
                </div>
              </div>
            ))}

            {/* Loading */}
            {isLoading && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex gap-1">
                    <div
                      className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: '0ms' }}
                    />
                    <div
                      className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: '150ms' }}
                    />
                    <div
                      className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"
                      style={{ animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <form onSubmit={onSubmit} className="p-4 border-t border-border shrink-0">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={onInputChange}
              placeholder="Nachricht eingeben..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">Powered by MyDispatch AI</p>
        </form>
      </CardContent>
    </>
  )
}

// =============================================================================
// HAUPTKOMPONENTE
// =============================================================================

export function IntelligentChatbot({
  context,
  userId: _userId,
  companyId: _companyId,
  userName: _userName,
  variant = 'floating',
  position = 'bottom-right',
  className,
}: IntelligentChatbotProps) {
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const config = CONTEXT_CONFIG[context]

  const { messages, input, handleInputChange, handleSubmit, isLoading, sendMessage } = useChat({
    api: '/api/ai/chat',
    context,
    systemPrompt: config.systemPrompt,
  })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleQuickAction = (action: QuickAction) => {
    if (!isLoading) {
      sendMessage(action.prompt)
    }
  }

  // Formatiere Nachricht (entferne Markdown)
  const formatMessage = (content: string): string => {
    return content
      .replace(/\*\*\*/g, '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/^#+\s*/gm, '')
      .replace(/^[-•]\s*/gm, '• ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  // Floating Button
  if (variant === 'floating' && !isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className={cn(
          'fixed z-50 h-14 w-14 rounded-full shadow-lg hover:scale-105 transition-transform',
          position === 'bottom-right' ? 'bottom-6 right-6' : 'bottom-6 left-6'
        )}
        aria-label="Chat öffnen"
      >
        <Bot className="w-6 h-6" />
      </Button>
    )
  }

  // Floating Variant
  if (variant === 'floating') {
    return (
      <Card
        className={cn(
          'fixed z-50 w-[380px] h-[500px] flex flex-col shadow-2xl rounded-xl overflow-hidden',
          position === 'bottom-right' ? 'bottom-24 right-6' : 'bottom-24 left-6',
          className
        )}
      >
        <ChatContent
          config={config}
          messages={messages}
          isLoading={isLoading}
          variant={variant}
          position={position}
          input={input}
          onSubmit={handleSubmit}
          onInputChange={handleInputChange}
          onQuickAction={handleQuickAction}
          onClose={() => setIsOpen(false)}
          formatMessage={formatMessage}
          messagesEndRef={messagesEndRef}
        />
      </Card>
    )
  }

  // Embedded Variant
  if (variant === 'embedded') {
    return (
      <Card className={cn('h-full flex flex-col overflow-hidden', className)}>
        <ChatContent
          config={config}
          messages={messages}
          isLoading={isLoading}
          variant={variant}
          position={position}
          input={input}
          onSubmit={handleSubmit}
          onInputChange={handleInputChange}
          onQuickAction={handleQuickAction}
          formatMessage={formatMessage}
          messagesEndRef={messagesEndRef}
        />
      </Card>
    )
  }

  // Fullscreen Variant
  return (
    <div className={cn('fixed inset-0 z-50 bg-background flex flex-col', className)}>
      <Card className="flex-1 flex flex-col m-4 overflow-hidden">
        <ChatContent
          config={config}
          messages={messages}
          isLoading={isLoading}
          variant={variant}
          position={position}
          input={input}
          onSubmit={handleSubmit}
          onInputChange={handleInputChange}
          onQuickAction={handleQuickAction}
          formatMessage={formatMessage}
          messagesEndRef={messagesEndRef}
        />
      </Card>
    </div>
  )
}

// =============================================================================
// EXPORT DEFAULT
// =============================================================================

export default IntelligentChatbot
