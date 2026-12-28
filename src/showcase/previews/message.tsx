"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Message } from "@/components/ui/message"
import { toast } from "@/components/ui/toast"
import { ValidationMessage } from "@/components/ui/validation-message"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-title-medium text-on-surface">{title}</h2>
      {children}
    </div>
  )
}

const noop = () => {}

const states = ["info", "caution", "error", "success"] as const
const sample = {
  info: "Passwords are case sensitive.",
  caution: "This setting applies to every site in the tenant.",
  error: "Watchlist name is required.",
  success: "Your policy settings give you the protection we recommend.",
}

/** A form that fails to save: the error toast shows once however many times it is tried (Figma's docs). */
function SaveDemo() {
  const [saves, setSaves] = useState(0)
  return (
    <div className="flex flex-wrap items-center gap-xsmall">
      <Button
        variant="secondary"
        onClick={() => {
          setSaves((n) => n + 1)
          toast.error("Couldn't save changes", { description: "The server did not answer." })
        }}
      >
        Save (always fails)
      </Button>
      <span className="text-body-medium text-on-surface-variant">tried {saves} times, one toast</span>
    </div>
  )
}

/** A banner that the screen hides when it is dismissed, and a validation message that retries. */
function BannerDemo() {
  const [shown, setShown] = useState(true)
  const [tries, setTries] = useState(0)
  return (
    <div className="space-y-4">
      {shown ? (
        <Message
          state="caution"
          title="Your trial expires in 18 days"
          actions={[{ label: "Upgrade", onClick: () => toast.info("Opening the upgrade page") }]}
          onDismiss={() => setShown(false)}
        >
          Upgrade to keep your policies after the trial ends.
        </Message>
      ) : (
        <Button variant="secondary" size="small" onClick={() => setShown(true)}>
          Show the banner again
        </Button>
      )}
      <ValidationMessage state="error" onRetry={() => setTries((n) => n + 1)}>
        {tries === 0
          ? "Couldn't load the policy settings."
          : `Couldn't load the policy settings (tried ${tries + 1} times).`}
      </ValidationMessage>
    </div>
  )
}

function ToastButtons() {
  return (
    <div className="space-y-4">
      <Example title="Success (dismisses itself after 3 seconds; hover or focus pauses it)">
        <div className="flex flex-wrap gap-xsmall">
          <Button variant="secondary" onClick={() => toast.success("Settings saved")}>
            Title only
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success("Settings saved", { description: "Your policy is now active on 214 endpoints." })
            }
          >
            Title + description
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success("Record deleted", { action: { label: "Undo", onClick: () => toast.info("Restored") } })
            }
          >
            Title + action
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success("Export is ready", {
                description: "It was sent to angelito@example.com.",
                action: { label: "Open", onClick: noop },
              })
            }
          >
            Title + description + action
          </Button>
        </div>
      </Example>
      <Example title="Information (persistent: no timer, an action asks for something)">
        <div className="flex flex-wrap gap-xsmall">
          <Button variant="secondary" onClick={() => toast.info("Export is running")}>
            Title only
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.info("A new version of the app is available", {
                persistent: true,
                action: { label: "Update now", onClick: noop },
              })
            }
          >
            Persistent, with action
          </Button>
        </div>
      </Example>
      <Example title="Error (never dismisses itself, no action, announced at once)">
        <div className="flex flex-wrap items-center gap-xsmall">
          <Button variant="secondary" onClick={() => toast.error("Couldn't save changes")}>
            Title only
          </Button>
          <Button
            variant="secondary"
            onClick={() =>
              toast.error("Couldn't save changes", { description: "Check your connection and try again." })
            }
          >
            Title + description
          </Button>
          <SaveDemo />
        </div>
      </Example>
      <Example title="Stacking (three at most, newest on top)">
        <div className="flex flex-wrap gap-xsmall">
          <Button
            variant="secondary"
            onClick={() => {
              toast.info("First toast", { persistent: true })
              toast.success("Second toast", { persistent: true })
              toast.info("Third toast", { persistent: true })
              toast.success("Fourth toast", { persistent: true })
            }}
          >
            Raise four
          </Button>
          <Button variant="tertiary" onClick={() => toast.dismiss()}>
            Dismiss all
          </Button>
        </div>
      </Example>
    </div>
  )
}

export function MessagePreview() {
  return (
    <div className="space-y-8">
      <Example title="Behavior — dismiss and show again; retry a failed load">
        <BannerDemo />
      </Example>

      <Section title="Validation message — inline">
        <div className="space-y-2">
          {states.map((state) => (
            <ValidationMessage key={state} state={state}>
              {sample[state]}
            </ValidationMessage>
          ))}
        </div>
        <Example title="With retry (error only)">
          <ValidationMessage state="error" onRetry={noop}>
            Couldn&apos;t load the policy settings.
          </ValidationMessage>
        </Example>
        <Example title="Wraps to the width of its parent; the icon stays on the first line">
          <div className="w-72">
            <ValidationMessage state="caution">
              This setting applies to every site in the tenant and cannot be undone once it has been saved.
            </ValidationMessage>
          </div>
        </Example>
      </Section>

      <Section title="Validation message — sectional banner">
        <div className="space-y-2">
          <ValidationMessage
            variant="sectional"
            state="info"
            items={["Watchlist name is required.", "Rule Conditions — Severity must be selected."]}
          >
            2 fields need attention. Please review the highlighted fields below.
          </ValidationMessage>
          <ValidationMessage
            variant="sectional"
            state="caution"
            items={["Rule Conditions — Start date is in the past.", "Rule Conditions — End date is empty."]}
          >
            2 fields need attention. Please review the highlighted fields below.
          </ValidationMessage>
          <ValidationMessage
            variant="sectional"
            state="error"
            items={[
              "Watchlist name is required.",
              "Rule Conditions — Severity must be selected.",
              "Rule Conditions — Start date is required.",
            ]}
          >
            3 fields need attention. Please review the highlighted fields below.
          </ValidationMessage>
          <ValidationMessage variant="sectional" state="success">
            Your policy settings give you the protection we recommend.
          </ValidationMessage>
        </div>
        <Example title="With a link, and with retry">
          <div className="space-y-2">
            <ValidationMessage
              variant="sectional"
              state="caution"
              link={{ label: "See affected endpoints", href: "#" }}
            >
              3 endpoints are running an older policy.
            </ValidationMessage>
            <ValidationMessage variant="sectional" state="error" onRetry={noop}>
              Couldn&apos;t load the policy settings.
            </ValidationMessage>
          </div>
        </Example>
        <Example title="Loading (info only; the spinner takes the icon's place, announced as a status)">
          <ValidationMessage variant="sectional" loading>
            Loading policy settings…
          </ValidationMessage>
        </Example>
      </Section>

      <Section title="Message — page banner">
        <div className="space-y-2">
          {states.map((state) => (
            <Message
              key={state}
              state={state}
              title="Banner title"
              actions={[
                { label: "View details", onClick: noop },
                { label: "Dismiss for now", onClick: noop },
              ]}
              onDismiss={noop}
            >
              Supporting message text goes here.
            </Message>
          ))}
        </div>
        <Example title="One action, no dismiss; title only">
          <div className="space-y-2">
            <Message state="info" title="A new version is available" actions={[{ label: "Update now", onClick: noop }]}>
              Restart to finish installing.
            </Message>
            <Message state="success" title="Your policy meets the recommended protection" />
          </div>
        </Example>
        <Example title="Narrow (the buttons wrap under the text)">
          <div className="w-80">
            <Message
              state="error"
              title="Scan engine failed to initialise"
              actions={[{ label: "View details", onClick: noop }]}
              onDismiss={noop}
            >
              Endpoints will not be scanned until it is restarted.
            </Message>
          </div>
        </Example>
      </Section>

      <Section title="Toast — raised from anywhere with toast.success, toast.info and toast.error">
        <ToastButtons />
      </Section>

      <p className="text-body-small text-on-surface-variant">
        Left to the screen, as Figma&apos;s docs say: stacking several banners (error above caution above info, three at
        most), and the switch under a sectional banner. There is no caution toast: use a banner.
      </p>
    </div>
  )
}
