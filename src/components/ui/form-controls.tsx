import { ChevronDown } from "lucide-react";
import {
    forwardRef,
    type InputHTMLAttributes,
    type ReactNode,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

const controlBase =
    "w-full rounded-lg border bg-white text-[13px] text-slate-900 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500";

function borderFor(invalid?: boolean) {
    return invalid ? "border-danger" : "border-slate-200 hover:border-slate-300";
}

type FieldProps = {
    label: string;
    htmlFor: string;
    hint?: string;
    error?: string;
    required?: boolean;
    children: ReactNode;
    className?: string;
};

export function Field({ label, htmlFor, hint, error, required, children, className }: FieldProps) {
    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-700">
                {label}
                {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
            </label>
            {children}
            {error ? (
                <p role="alert" className="text-xs text-danger">{error}</p>
            ) : hint ? (
                <p className="text-xs text-slate-500">{hint}</p>
            ) : null}
        </div>
    );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { invalid, className, ...props },
    ref,
) {
    return (
        <input
            ref={ref}
            aria-invalid={invalid || undefined}
            className={cn(controlBase, borderFor(invalid), "h-9 px-3", className)}
            {...props}
        />
    );
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean };

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
    { invalid, className, children, ...props },
    ref,
) {
    return (
        <div className="relative">
            <select
                ref={ref}
                aria-invalid={invalid || undefined}
                className={cn(controlBase, borderFor(invalid), "h-9 appearance-none pl-3 pr-9", className)}
                {...props}
            >
                {children}
            </select>
            <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500"
            />
        </div>
    );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
    { invalid, className, ...props },
    ref,
) {
    return (
        <textarea
            ref={ref}
            aria-invalid={invalid || undefined}
            className={cn(controlBase, borderFor(invalid), "min-h-20 px-3 py-2", className)}
            {...props}
        />
    );
});