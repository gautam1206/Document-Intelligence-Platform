/* eslint-disable jsx-a11y/aria-required-parent, jsx-a11y/aria-proptypes */
import * as React from "react"
import { cn } from "@/src/lib/utils"

type TabsContextValue = {
  value: string
  onValueChange?: (value: string) => void
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined)

function useTabsContext(component: string) {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error(`<${component}> must be used within a <Tabs> component.`)
  }
  return context
}

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  ({ value, defaultValue, onValueChange, className, children, ...props }, ref) => {
    const [internalValue, setInternalValue] = React.useState<string>(
      value ?? defaultValue ?? ""
    )

    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(value)
      }
    }, [value])

    const handleValueChange = React.useCallback(
      (newValue: string) => {
        onValueChange?.(newValue)
        if (value === undefined) {
          setInternalValue(newValue)
        }
      },
      [onValueChange, value]
    )

    return (
      <TabsContext.Provider value={{ value: internalValue, onValueChange: handleValueChange }}>
        <div ref={ref} className={cn("space-y-4", className)} {...props}>
          {children}
        </div>
      </TabsContext.Provider>
    )
  }
)
Tabs.displayName = "Tabs"

const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="tablist"
      aria-orientation="horizontal"
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
)
TabsList.displayName = "TabsList"

interface TabsTriggerProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

const TabsTrigger = React.forwardRef<HTMLDivElement, TabsTriggerProps>(
  ({ className, value, onClick, ...props }, ref) => {
    const { value: selectedValue, onValueChange } = useTabsContext("TabsTrigger")
    const isSelected = selectedValue === value

    return (
      <div
        ref={ref}
        role="tab"
        id={`tab-${value}-trigger`}
        aria-controls={`tab-${value}-panel`}
        aria-selected={isSelected}
        tabIndex={isSelected ? 0 : -1}
        onClick={(event) => {
          onClick?.(event as React.MouseEvent<HTMLDivElement>)
          if (!event.defaultPrevented) {
            onValueChange?.(value)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            onValueChange?.(value)
          }
        }}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isSelected
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-secondary-foreground hover:bg-muted/80",
          className
        )}
        {...props}
      />
    )
  }
)
TabsTrigger.displayName = "TabsTrigger"

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, children, ...props }, ref) => {
    const { value: selectedValue } = useTabsContext("TabsContent")
    const isSelected = selectedValue === value

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`tab-${value}-panel`}
        aria-labelledby={`tab-${value}-trigger`}
        hidden={!isSelected}
        className={cn(isSelected ? "block" : "hidden", className)}
        {...props}
      >
        {children}
      </div>
    )
  }
)
TabsContent.displayName = "TabsContent"

export { Tabs, TabsList, TabsTrigger, TabsContent }
