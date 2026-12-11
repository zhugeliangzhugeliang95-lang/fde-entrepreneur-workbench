import { cva } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
const variants=cva("button",{variants:{variant:{default:"primary",outline:"outline",quiet:"quiet"}},defaultVariants:{variant:"default"}});
export function Button({variant="default",className,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:"default"|"outline"|"quiet"}) {
  return <button className={cn(variants({variant}),className)} {...props}/>;
}
