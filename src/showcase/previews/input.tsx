import { Input } from "@/components/ui/input"

function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h3 className="text-label-large text-on-surface-variant">{title}</h3>
      {children}
    </div>
  )
}

export function InputPreview() {
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <Example title="Default (tab into it for the focus state)">
        <Input label="Email" placeholder="e.g. ada@example.com" />
      </Example>
      <Example title="Filled">
        <Input label="Email" defaultValue="ada@example.com" />
      </Example>
      <Example title="Required">
        <Input label="Full name" required placeholder="e.g. Ada Lovelace" />
      </Example>
      <Example title="With helper text">
        <Input label="Display name" helperText="Shown on your profile" />
      </Example>
      <Example title="Error">
        <Input label="Email" defaultValue="ada@" error="Enter a valid email address" />
      </Example>
      <Example title="Helper text and error">
        <Input label="Email" defaultValue="ada@" helperText="We never share it" error="Enter a valid email address" />
      </Example>
      <Example title="Success">
        <Input label="Username" defaultValue="ada" success="Username is available" />
      </Example>
      <Example title="Disabled">
        <Input label="Email" defaultValue="ada@example.com" disabled />
      </Example>
      <Example title="Read-only">
        <Input label="Email" defaultValue="ada@example.com" readOnly />
      </Example>
      <Example title="Trailing content">
        <Input label="Weight" defaultValue="72" trailing={<span className="px-2 text-body-medium text-on-surface-variant">kg</span>} />
      </Example>
    </div>
  )
}
