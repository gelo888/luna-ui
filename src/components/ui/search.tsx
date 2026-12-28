"use client"

import { Autocomplete } from "@base-ui/react/autocomplete"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Search as SearchIcon, X } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

import { MenuEmptyRow, MenuHighlight, MenuRowContent, menuLabelClass, menuPanelClass, menuRowClass } from "./menu-parts"

/** A suggestion in the results menu. */
type SearchResult = {
  value: string
  /** One short line. The part that matches what was typed is shown in semi bold. */
  label: string
  /** A second line under the label. */
  subtitle?: string
  /** A neutral count badge at the end. */
  count?: number
  /** A 24px leading icon. Give every result an icon, or none. */
  icon?: React.ReactNode
  disabled?: boolean
}

type SearchCommonProps = {
  /** The field has no visible label, so it must be named. */
  "aria-label": string
  /** Defaults to "Search". */
  placeholder?: string
  value?: string
  defaultValue?: string
  /** Called on every change, including when the clear button is pressed. */
  onValueChange?: (value: string) => void
  /**
   * Called when results should change, following Luna's rules: once there are `minLength` characters and
   * `debounce` ms after the last keystroke, and with "" when the field is cleared or drops below the
   * minimum, so the unfiltered results come back. It is never called twice in a row with the same value.
   */
  onSearch?: (value: string) => void
  /** Milliseconds to wait after the last keystroke. Use 0 where the data is already in the browser. Defaults to 500. */
  debounce?: number
  /** The fewest characters that start a search. Teams can lower it to 1 for small data sets. Defaults to 3. */
  minLength?: number
  /** A search is in progress: the magnifier is hidden and a spinner shows at the end. */
  loading?: boolean
  /** Shown after the clear button when results are bounded, for example `12 results`. Optional. */
  matchCount?: React.ReactNode
  /** The clear button's name, so it can be translated. Defaults to "Clear search". */
  clearLabel?: string
  disabled?: boolean
  readOnly?: boolean
  name?: string
  id?: string
  /** Applied to the whole field. It fills its container unless you set a width. */
  className?: string
  /**
   * Suggestions to list under the field while it is focused and has at least `minLength` characters.
   * You filter them, usually from `onSearch`. Leave it out for a plain search box; `[]` shows `emptyText`.
   */
  results?: SearchResult[]
  /** Called when a result is chosen. The field then shows its label and the menu closes. */
  onResultSelect?: (result: SearchResult) => void
  /** The row shown when `results` is empty. Defaults to "No results found". */
  emptyText?: string
}

type SearchLookProps =
  | {
      variant?: "default"
      /** `default` is 40px high, `small` is 32px (use it in a table toolbar). */
      size?: "default" | "small"
    }
  | {
      /** The older compact field Figma keeps for table toolbars: 32px, 6px radius, 18px glyph. */
      variant: "compact"
      size?: never
    }

type SearchProps = SearchCommonProps & SearchLookProps

function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={3}
      className={cn("animate-spin motion-reduce:animate-none", className)}
    >
      <circle cx="12" cy="12" r="10.5" className="stroke-surface-overlay-neutral-10" />
      <path d="M12 1.5a10.5 10.5 0 0 1 10.5 10.5" strokeLinecap="round" className="stroke-primary" />
    </svg>
  )
}

/** A compact field with a magnifier, for filtering a table or a list as people type. */
function Search({
  "aria-label": ariaLabel,
  placeholder = "Search",
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSearch,
  debounce = 500,
  minLength = 3,
  loading = false,
  matchCount,
  clearLabel = "Clear search",
  disabled,
  readOnly,
  name,
  id,
  className,
  results,
  onResultSelect,
  emptyText = "No results found",
  variant = "default",
  size = "default",
}: SearchProps) {
  const compact = variant === "compact"
  const small = compact || size === "small"

  const controlled = valueProp !== undefined
  const [inner, setInner] = React.useState(defaultValue)
  const value = controlled ? valueProp : inner

  const inputRef = React.useRef<HTMLInputElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // What the results currently reflect, so the same value is never reported twice.
  const searched = React.useRef("")
  const onSearchRef = React.useRef(onSearch)
  React.useEffect(() => {
    onSearchRef.current = onSearch
  })
  React.useEffect(() => () => clearTimeout(timer.current), [])

  const emit = (next: string) => {
    if (next === searched.current) return
    searched.current = next
    onSearchRef.current?.(next)
  }

  const change = (next: string) => {
    if (!controlled) setInner(next)
    onValueChange?.(next)

    clearTimeout(timer.current)
    if (next === "" || next.length < minLength) emit("")
    else if (debounce <= 0) emit(next)
    else timer.current = setTimeout(() => emit(next), debounce)
  }

  const clearable = value !== "" && !disabled && !readOnly && !loading

  // The results menu: open while the field has focus and enough text. Base UI reports focus and Esc through it.
  const fieldRef = React.useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const showResults = results !== undefined && menuOpen && value.length >= minLength && !disabled && !readOnly

  const inputClass = cn(
    "h-full min-w-0 flex-1 bg-transparent text-body-medium text-on-surface outline-none",
    "placeholder:text-on-surface-variant disabled:text-text-disabled disabled:placeholder:text-text-disabled",
    // The browser draws its own clear button in search fields; Luna's replaces it.
    "appearance-none [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none",
  )
  const inputProps = {
    type: "search",
    "aria-label": ariaLabel,
    "aria-busy": loading || undefined,
    id,
    placeholder,
    disabled,
    readOnly,
    className: inputClass,
  } as const

  // The glyph is 14px in a 16px box; the extra inset makes a 24px target.
  const clearClass =
    "relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant before:absolute before:-inset-1 before:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary"

  const Group = results === undefined ? "div" : Autocomplete.InputGroup
  const field = (
    <Group
      ref={fieldRef}
      data-slot="search"
      data-variant={variant}
      data-size={small ? "small" : "default"}
      data-loading={loading ? "" : undefined}
      className={cn(
        "flex w-full items-center border border-outline bg-surface-container-lowest",
        compact ? "h-8 gap-1.5 rounded-[6px] px-xsmall" : cn("gap-xsmall rounded-sm px-xsmall", small ? "h-8" : "h-10"),
        "hover:border-on-surface",
        // Figma's Focus is a 3px primary border drawn inside, so it is the 1px border plus a 2px inset shadow.
        "has-[input:focus]:border-primary has-[input:focus]:shadow-[inset_0_0_0_2px_var(--color-primary)]",
        "has-[input[readonly]]:border-outline-variant",
        "has-[input:disabled]:pointer-events-none has-[input:disabled]:border-outline-variant",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 items-center justify-center text-on-surface-variant",
          compact ? "size-[18px]" : "size-4",
          disabled && "text-text-disabled",
        )}
      >
        <SearchIcon className={compact ? "size-[17.5px]" : "size-4"} />
      </span>

      {results === undefined ? (
        <InputPrimitive ref={inputRef} name={name} value={value} onValueChange={change} {...inputProps} />
      ) : (
        <Autocomplete.Input ref={inputRef} {...inputProps} />
      )}

      {clearable && (
        // Not Base UI's own clear part: that one is never reachable by keyboard. While the menu is open Base UI
        // hides this button from assistive technology, but it is a plain button again as soon as the menu closes.
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            change("")
            inputRef.current?.focus()
          }}
          className={clearClass}
        >
          <X aria-hidden className="size-3.5" />
        </button>
      )}

      {matchCount !== undefined && matchCount !== null && (
        <span aria-live="polite" className="shrink-0 text-body-small text-on-surface-variant">
          {matchCount}
        </span>
      )}

      {loading && <Spinner className="size-4 shrink-0" />}
    </Group>
  )

  if (results === undefined) return field

  return (
    <Autocomplete.Root
      items={results}
      // The results are already filtered by whoever supplies them.
      filter={null}
      itemToStringValue={(result: SearchResult) => result.label}
      value={value}
      onValueChange={(next, details) => {
        // Choosing a result fills the field, but does not start a search for it.
        if (details.reason === "item-press") {
          if (!controlled) setInner(next)
          onValueChange?.(next)
        } else change(next)
      }}
      open={showResults}
      openOnInputClick
      onOpenChange={setMenuOpen}
      name={name}
      disabled={disabled}
      readOnly={readOnly}
    >
      {field}
      <Autocomplete.Portal>
        <Autocomplete.Positioner anchor={fieldRef} side="bottom" align="start" sideOffset={4} className="z-50">
          <Autocomplete.Popup data-slot="search-results" className={cn(menuPanelClass, "w-(--anchor-width)")}>
            <Autocomplete.Empty>
              <MenuEmptyRow>{emptyText}</MenuEmptyRow>
            </Autocomplete.Empty>
            <Autocomplete.List>
              {(result: SearchResult) => (
                <Autocomplete.Item
                  key={result.value}
                  value={result}
                  disabled={result.disabled}
                  onClick={() => onResultSelect?.(result)}
                  data-slot="search-result"
                  className={menuRowClass}
                >
                  <MenuRowContent
                    icon={result.icon}
                    subtitle={result.subtitle}
                    count={result.count}
                    label={
                      <span className={menuLabelClass}>
                        <MenuHighlight text={result.label} query={value} />
                      </span>
                    }
                  />
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  )
}

export { Search }
export type { SearchProps, SearchResult }
