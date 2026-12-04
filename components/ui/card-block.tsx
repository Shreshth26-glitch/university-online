import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "stat" | "icon" | "plain";
  href?: string;
  logoPlaceholder?: string;
  stat?: string;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
}

export const CardBlock = React.forwardRef<HTMLDivElement, CardBlockProps>(
  (
    {
      className,
      variant = "plain",
      href,
      logoPlaceholder,
      stat,
      title,
      description,
      icon,
      badge,
      children,
      ...props
    },
    ref
  ) => {
    const cardContent = (
      <>
        {variant === "stat" && (
          <div className="flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-4">
                {logoPlaceholder && (
                  <div
                    className="w-14 h-14 bg-[var(--bg-alt)] border border-[var(--border)] rounded-[8px] flex items-center justify-center font-bold text-xs text-[var(--heading)] select-none shrink-0"
                    aria-label={`Organization logo: ${logoPlaceholder}`}
                    role="img"
                  >
                    <span>{logoPlaceholder}</span>
                  </div>
                )}
                {badge && (
                  <span className="px-2.5 py-1 text-[11px] font-bold uppercase rounded-full bg-[var(--tint)] text-[var(--primary)] border border-[var(--border)]">
                    {badge}
                  </span>
                )}
              </div>
              {stat && (
                <h3 className="text-2xl lg:text-3xl font-bold text-[var(--heading)] tracking-tight mb-1">
                  {stat}
                </h3>
              )}
              {title && (
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)] mb-2">
                  {title}
                </div>
              )}
              {description && (
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {children && <div className="mt-4">{children}</div>}
          </div>
        )}

        {variant === "icon" && (
          <div className="flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between mb-4">
                {icon && (
                  <div
                    className="w-12 h-12 rounded-full bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    {icon}
                  </div>
                )}
                {badge && (
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-[var(--bg-alt)] text-[var(--heading)] border border-[var(--border)]">
                    {badge}
                  </span>
                )}
              </div>
              {title && (
                <h3 className="text-lg font-bold text-[var(--heading)] tracking-tight mb-2">
                  {title}
                </h3>
              )}
              {description && (
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {children && <div className="mt-4">{children}</div>}
          </div>
        )}

        {variant === "plain" && (
          <div className="flex flex-col justify-between h-full">
            <div>
              {(icon || badge) && (
                <div className="flex items-center justify-between mb-4">
                  {icon && (
                    <div
                      className="w-10 h-10 rounded-[8px] bg-[var(--tint)] text-[var(--primary)] flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {icon}
                    </div>
                  )}
                  {badge && (
                    <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-[var(--bg-alt)] text-[var(--heading)] border border-[var(--border)]">
                      {badge}
                    </span>
                  )}
                </div>
              )}
              {title && (
                <h3 className="text-base font-bold text-[var(--heading)] tracking-tight mb-2">
                  {title}
                </h3>
              )}
              {description && (
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {children && <div className="mt-4">{children}</div>}
          </div>
        )}
      </>
    );

    const baseStyles =
      "relative rounded-[12px] border border-[var(--border)] p-6 lg:p-8 bg-[var(--card)] card-hover-supported transition-[transform,box-shadow] duration-[180ms] ease-out flex flex-col justify-between h-full";

    if (href) {
      return (
        <a
          href={href}
          className={cn(
            baseStyles,
            "block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--primary)]",
            className
          )}
        >
          {cardContent}
        </a>
      );
    }

    return (
      <div ref={ref} className={cn(baseStyles, className)} {...props}>
        {cardContent}
      </div>
    );
  }
);

CardBlock.displayName = "CardBlock";
