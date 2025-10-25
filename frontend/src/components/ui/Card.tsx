import { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Card({ title, subtitle, actions, children, className = '', ...props }: CardProps) {
  return (
    <div className={`bg-white border border-neutral-200 rounded-xl shadow-md hover:shadow-lg transition-shadow ${className}`} {...props}>
      {(title || subtitle || actions) && (
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <div>
            {title && <h3 className="text-lg font-bold text-neutral-800">{title}</h3>}
            {subtitle && <p className="text-sm text-neutral-500 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}
