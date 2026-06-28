import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Mail } from "lucide-react"

export function OutreachDraftPanel({
  opportunity,
  customerName,
  recipientEmail,
  onCopyEmail,
  onSendEmail,
  onMarkActioned,
  copied,
  sending,
  sendError,
  sendSuccess,
}) {
  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="h-4 w-4 text-primary" />
            Outreach Draft
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onCopyEmail}>
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy"}
            </Button>
            <Button
              size="sm"
              onClick={onSendEmail}
              disabled={sending || Boolean(opportunity.emailSentAt)}
            >
              <Mail className="h-3.5 w-3.5" />
              {opportunity.emailSentAt ? "Sent" : sending ? "Sending…" : "Send via Gmail"}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Final step — personalized email ready to send through Orange Slice Gmail
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm">
          <div className="space-y-1 border-b border-border/50 bg-muted/25 px-4 py-3 text-sm">
            <p>
              <span className="text-muted-foreground">To:</span>{" "}
              <span className="font-medium">{recipientEmail}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Subject:</span>{" "}
              <span className="font-medium">
                Enterprise security expansion — {customerName}
              </span>
            </p>
            {opportunity.emailSentAt && (
              <p className="text-xs text-emerald-400">Sent via Orange Slice Gmail</p>
            )}
          </div>
          {sendError && <p className="px-4 py-2 text-xs text-destructive">{sendError}</p>}
          {sendSuccess && (
            <p className="px-4 py-2 text-xs text-emerald-400">Email sent successfully.</p>
          )}
          <div className="px-4 py-5">
            <p className="whitespace-pre-wrap font-serif text-[15px] leading-7 text-foreground/90">
              {opportunity.emailDraft}
            </p>
          </div>
        </div>

        {opportunity.status === "new" && (
          <Button variant="secondary" onClick={onMarkActioned}>
            Mark as Actioned
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
