import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import {
    sizeClasses,
    variantClasses,
    type ButtonSize,
    type ButtonVariant,
} from "./button";

type ButtonLinkProps = ComponentProps<typeof Link> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
};

/** A Next.js Link that looks like a Button. */
export function ButtonLink({
    variant = "primary",
    size = "md",
    className,
    ...props
}: ButtonLinkProps) {
    return (
        <Link
            className={cn(
                "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border font-medium transition-colors",
                variantClasses[variant],
                sizeClasses[size],
                className,
            )}
            {...props}
        />
    );
}