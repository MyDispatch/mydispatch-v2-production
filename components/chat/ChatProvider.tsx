'use client'

import React, { ReactNode } from 'react'

interface ChatContextType {
  portal: 'customer' | 'driver' | 'admin' | 'partner'
  userId?: string
}

const ChatContext = React.createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({
  children,
  portal,
  userId,
}: {
  children: ReactNode
  portal: 'customer' | 'driver' | 'admin' | 'partner'
  userId?: string
}) {
  return (
    <ChatContext.Provider value={{ portal, userId }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChatContext() {
  const context = React.useContext(ChatContext)
  if (!context) {
    throw new Error('useChatContext must be used within ChatProvider')
  }
  return context
}
