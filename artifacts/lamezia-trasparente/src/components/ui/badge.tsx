import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Un badge segnala un'eccezione: una novità, un errore, un dato da verificare.
 * `secondary` e `outline` portano informazioni presenti in ogni riga (tipo,
 * codice, anno): restano testo semplice, separato da un punto in index.css.
 * Per uno stato con un colore proprio c'è `status`.
 */
const pill =
  "rounded-md border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"

const badgeVariants = cva(
  "inline-flex max-w-full items-center text-left text-xs leading-tight sm:whitespace-nowrap",
  {
    variants: {
      variant: {
        default: `${pill} border-transparent bg-primary text-primary-foreground`,
        brand: `${pill} border-transparent bg-brand text-brand-foreground`,
        success: `${pill} border-transparent bg-success text-success-foreground`,
        warning: `${pill} border-transparent bg-warning text-warning-foreground`,
        destructive: `${pill} border-transparent bg-destructive text-destructive-foreground`,
        status: `${pill} text-foreground [border-color:var(--badge-outline)]`,
        secondary: "font-medium text-foreground",
        outline: "font-medium text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  const plain = variant === "secondary" || variant === "outline"
  return (
    <div
      data-badge={plain ? "plain" : undefined}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
