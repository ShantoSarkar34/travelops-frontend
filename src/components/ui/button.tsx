import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export const variantClasses: Record<ButtonVariant, string> = {
    primary: "border-transparent bg-brand text-white hover:bg-brand-strong",
    secondary: "border-slate-200 bg-white text-slate-900 hover:bg-slate-50",
    ghost: "border-transparent bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger: "border-transparent bg-danger text-white hover:bg-red-800",
    success: "border-transparent bg-success text-white hover:bg-green-800",
};

export const sizeClasses: Record<ButtonSize, string> = {
    sm: "h-7 gap-1.5 px-3 text-xs",
    md: "h-8 gap-1.5 px-3.5 text-[13px]",
    lg: "h-9 gap-2 px-4 text-sm",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        variant = "primary",
        size = "md",
        leftIcon,
        rightIcon,
        className,
        children,
        type = "button",
        ...props
    },
    ref,
) {
    return (
        <button
            ref={ref}
            type={type}
            className={cn(
                "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border font-medium transition-colors",
                "disabled:cursor-not-allowed disabled:opacity-50",
                variantClasses[variant],
                sizeClasses[size],
                className,
            )}
            {...props}
        >
            {leftIcon}
            {children}
            {rightIcon}
        </button>
    );
});

const iconSizeClasses: Record<ButtonSize, string> = {
    sm: "size-7",
    md: "size-8",
    lg: "size-9",
};

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
    label: string;
    variant?: Extract<ButtonVariant, "secondary" | "ghost">;
    size?: ButtonSize;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    function IconButton(
        { label, variant = "secondary", size = "md", className, children, type = "button", ...props },
        ref,
    ) {
        return (
            <button
                ref={ref}
                type={type}
                aria-label={label}
                title={label}
                className={cn(
                    "relative inline-flex shrink-0 items-center justify-center rounded-lg border transition-colors",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    variantClasses[variant],
                    iconSizeClasses[size],
                    className,
                )}
                {...props}
            >
                {children}
            </button>
        );
    },
);