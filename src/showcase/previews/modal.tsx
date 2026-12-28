"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Select } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"

function Row({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </div>
  )
}

/** One button that opens the modal `children` renders. */
function Demo({
  label,
  children,
}: {
  label: string
  children: (props: { open: boolean; setOpen: (open: boolean) => void }) => React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </Button>
      {children({ open, setOpen })}
    </>
  )
}

const severities = [
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
]

function RuleForm() {
  return (
    <div className="space-y-4">
      <Input label="Rule name" defaultValue="Block RDP" className="max-w-none" />
      <Select label="Severity" options={severities} defaultValue="high" />
      <Input label="Description" helperText="Shown in the rules list" className="max-w-none" />
    </div>
  )
}

export function ModalPreview() {
  return (
    <div className="space-y-6">
      <Row title="Confirmation (Small only, no Close icon; Esc, the scrim or Cancel closes it)">
        <Demo label="Archive case">
          {({ open, setOpen }) => (
            <Modal
              title="Archive case 4821"
              open={open}
              onOpenChange={setOpen}
              confirm={{ label: "Archive", onClick: () => setOpen(false) }}
            >
              Archiving removes this case from active queues. You can restore it later from the archive.
            </Modal>
          )}
        </Demo>
        <Demo label="Destructive">
          {({ open, setOpen }) => (
            <Modal
              title="Delete firewall rule Block RDP"
              destructive
              open={open}
              onOpenChange={setOpen}
              confirm={{ label: "Delete", onClick: () => setOpen(false) }}
            >
              This rule will be permanently deleted and cannot be recovered. Traffic matching it will fall through to
              the next rule.
            </Modal>
          )}
        </Demo>
        <Demo label="Long object name">
          {({ open, setOpen }) => (
            <Modal
              title="Delete firewall rule Block inbound remote desktop traffic from untrusted guest networks in the branch offices"
              destructive
              open={open}
              onOpenChange={setOpen}
              confirm={{ label: "Delete", onClick: () => setOpen(false) }}
            >
              Hover the headline to see the full name. Screen readers always read all of it.
            </Modal>
          )}
        </Demo>
        <Demo label="Multiple deletions">
          {({ open, setOpen }) => (
            <Modal
              title="Delete 7 rules"
              destructive
              open={open}
              onOpenChange={setOpen}
              confirm={{ label: "Delete", onClick: () => setOpen(false) }}
            >
              <ul className="list-inside list-disc">
                <li>Block RDP</li>
                <li>Allow DNS</li>
                <li>Block Telnet</li>
                <li>Allow NTP</li>
                <li>Block SMB</li>
              </ul>
              <p className="pt-2">and 2 more.</p>
            </Modal>
          )}
        </Demo>
      </Row>

      <Row title="Passive (Close icon and one Dismiss action; Small, Medium or Large)">
        {(["small", "medium", "large"] as const).map((size) => (
          <Demo key={size} label={`Passive, ${size}`}>
            {({ open, setOpen }) => (
              <Modal title="Policy change history" variant="passive" size={size} open={open} onOpenChange={setOpen}>
                Changes made to this policy on 14 Jul 2026 by J. Marin. Before: Web Control is off. After: Web Control
                is on, with &quot;Adult Content&quot; blocked.
              </Modal>
            )}
          </Demo>
        ))}
      </Row>

      <Row title="Transaction (a form; Cancel and a confirming action)">
        {(["small", "medium", "large"] as const).map((size) => (
          <Demo key={size} label={`Transaction, ${size}`}>
            {({ open, setOpen }) => (
              <Modal
                title="Edit rule"
                variant="transaction"
                size={size}
                open={open}
                onOpenChange={setOpen}
                confirm={{
                  label: "Save",
                  onClick: () => {
                    setOpen(false)
                    toast.success("Rule saved")
                  },
                }}
              >
                <RuleForm />
              </Modal>
            )}
          </Demo>
        ))}
      </Row>

      <Row title="Footer parts: left actions and a help link, an acknowledgement checkbox">
        <Demo label="Left actions, help link">
          {({ open, setOpen }) => (
            <Modal
              title="Edit rule"
              variant="transaction"
              open={open}
              onOpenChange={setOpen}
              helpLink={{ label: "Learn more", href: "#" }}
              leftActions={
                <>
                  <Button variant="tertiary">Clone</Button>
                  <Button variant="tertiary">Reset</Button>
                </>
              }
              confirm={{ label: "Save", onClick: () => setOpen(false) }}
            >
              <RuleForm />
            </Modal>
          )}
        </Demo>
        <AcknowledgementDemo />
        <LoadingDemo />
      </Row>

      <Row title="Stacking (a Small over a Large: Esc closes only the top one) and replacing (Back)">
        <StackDemo />
        <ReplaceDemo />
      </Row>

      <Row title="A body taller than the screen scrolls; the header and footer stay (and the footer gets a divider)">
        <Demo label="Long body">
          {({ open, setOpen }) => (
            <Modal title="Terms of use" variant="passive" size="medium" open={open} onOpenChange={setOpen}>
              {Array.from({ length: 24 }, (_, i) => (
                <p key={i} className="pb-3">
                  {i + 1}. Example body content, repeated so that the modal is taller than the window and its body has
                  to scroll.
                </p>
              ))}
            </Modal>
          )}
        </Demo>
      </Row>
    </div>
  )
}

function AcknowledgementDemo() {
  const [checked, setChecked] = useState(false)
  return (
    <Demo label="Acknowledgement">
      {({ open, setOpen }) => (
        <Modal
          title="Delete 3 policies"
          destructive
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (!next) setChecked(false)
          }}
          acknowledgement={{
            label: "I understand this action cannot be undone.",
            checked,
            onCheckedChange: setChecked,
          }}
          confirm={{ label: "Delete", disabled: !checked, onClick: () => setOpen(false) }}
        >
          The three policies and their assignments will be removed.
        </Modal>
      )}
    </Demo>
  )
}

function LoadingDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <Demo label="Confirm that loads">
      {({ open, setOpen }) => (
        <Modal
          title="Archive case 4821"
          open={open}
          onOpenChange={setOpen}
          confirm={{
            label: "Archive",
            loading,
            onClick: () => {
              setLoading(true)
              setTimeout(() => {
                setLoading(false)
                setOpen(false)
              }, 1500)
            },
          }}
        >
          Choosing Archive shows the button&apos;s spinner for a moment, then closes the modal.
        </Modal>
      )}
    </Demo>
  )
}

function StackDemo() {
  const [second, setSecond] = useState(false)
  return (
    <Demo label="Large with a Small over it">
      {({ open, setOpen }) => (
        <Modal
          title="Edit rule"
          variant="transaction"
          size="large"
          open={open}
          onOpenChange={setOpen}
          confirm={{ label: "Save", onClick: () => setOpen(false) }}
          leftActions={
            <Button variant="tertiary" onClick={() => setSecond(true)}>
              Delete rule
            </Button>
          }
        >
          <RuleForm />
          <Modal
            title="Delete firewall rule Block RDP"
            destructive
            open={second}
            onOpenChange={setSecond}
            confirm={{
              label: "Delete",
              onClick: () => {
                setSecond(false)
                setOpen(false)
              },
            }}
          >
            This rule will be permanently deleted. The form behind this modal keeps what you typed if you cancel.
          </Modal>
        </Modal>
      )}
    </Demo>
  )
}

function ReplaceDemo() {
  const [step, setStep] = useState<"first" | "second">("first")
  return (
    <Demo label="Replace with Back">
      {({ open, setOpen }) => (
        <>
          <Modal
            title="Rules"
            variant="transaction"
            size="large"
            open={open && step === "first"}
            onOpenChange={setOpen}
            confirm={{ label: "Save", onClick: () => setOpen(false) }}
            leftActions={
              <Button variant="tertiary" onClick={() => setStep("second")}>
                Advanced options
              </Button>
            }
          >
            The first modal. Choose Advanced options to replace it with another.
          </Modal>
          <Modal
            title="Advanced options"
            variant="transaction"
            size="medium"
            open={open && step === "second"}
            onOpenChange={(next) => {
              setOpen(next)
              if (!next) setStep("first")
            }}
            onBack={() => setStep("first")}
            confirm={{ label: "Apply", onClick: () => setStep("first") }}
          >
            <RuleForm />
          </Modal>
        </>
      )}
    </Demo>
  )
}
