"use client"

/**
 * MYDISPATCH - DSGVO Chat Consent Dialog
 *
 * Einmaliger Zustimmungsbildschirm für Kunde-Fahrer-Kommunikation
 * gemäß Art. 6 Abs. 1 lit. a DSGVO
 */

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Shield, MessageSquare, Clock, Lock, Trash2, Info } from "lucide-react"
import { DSGVO_CONSENT_TEXT, ConsentDialogProps } from "@/lib/communication/types"
import { saveConsent } from "@/lib/communication/chat-permissions"
import { toast } from "sonner"
import Link from "next/link"

export function ChatConsentDialog({
  bookingId,
  userId,
  userType,
  partnerName,
  onAccept,
  onDecline
}: ConsentDialogProps) {
  const [accepted, setAccepted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(true)

  const handleAccept = async () => {
    if (!accepted) {
      toast.error("Bitte bestätigen Sie die Zustimmung")
      return
    }

    setLoading(true)
    try {
      const success = await saveConsent(userId, userType, bookingId, true)

      if (success) {
        toast.success("Zustimmung gespeichert")
        setOpen(false)
        onAccept()
      } else {
        toast.error("Fehler beim Speichern der Zustimmung")
      }
    } catch (error) {
      console.error("Consent error:", error)
      toast.error("Ein Fehler ist aufgetreten")
    } finally {
      setLoading(false)
    }
  }

  const handleDecline = async () => {
    setLoading(true)
    try {
      await saveConsent(userId, userType, bookingId, false)
      toast.info("Chat-Kommunikation abgelehnt")
      setOpen(false)
      onDecline()
    } catch (error) {
      console.error("Consent decline error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDecline()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">{DSGVO_CONSENT_TEXT.title}</DialogTitle>
              <DialogDescription>
                Chat mit {partnerName}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {DSGVO_CONSENT_TEXT.description}
          </p>

          {/* Vorteile/Infos */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="border-border">
              <CardContent className="p-3 flex items-start gap-2">
                <Clock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-medium">Zeitfenster</p>
                  <p className="text-muted-foreground">1h vor bis 1h nach der Fahrt</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-3 flex items-start gap-2">
                <Lock className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-medium">Verschlüsselt</p>
                  <p className="text-muted-foreground">Ende-zu-Ende gesichert</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-3 flex items-start gap-2">
                <MessageSquare className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-medium">Archivierung</p>
                  <p className="text-muted-foreground">Nach Ablauf gesperrt</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-3 flex items-start gap-2">
                <Trash2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-medium">Auto-Löschung</p>
                  <p className="text-muted-foreground">Nach 90 Tagen</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Checkbox */}
          <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl">
            <Checkbox
              id="consent"
              checked={accepted}
              onCheckedChange={(checked) => setAccepted(checked === true)}
            />
            <label
              htmlFor="consent"
              className="text-sm leading-relaxed cursor-pointer"
            >
              {DSGVO_CONSENT_TEXT.checkbox}
            </label>
          </div>

          {/* Rechtlicher Hinweis */}
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              {DSGVO_CONSENT_TEXT.legal}{" "}
              <Link href="/datenschutz" className="text-primary hover:underline" target="_blank">
                Datenschutzerklärung
              </Link>
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={handleDecline}
            disabled={loading}
          >
            {DSGVO_CONSENT_TEXT.decline}
          </Button>
          <Button
            onClick={handleAccept}
            disabled={loading || !accepted}
          >
            {loading ? "Wird gespeichert..." : DSGVO_CONSENT_TEXT.accept}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
