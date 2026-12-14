// shadcn/ui 工作流：组件源码复制进项目（components/ui），cva + cn 是其三件套
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { cva } from 'class-variance-authority'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#111827] text-white shadow-sm hover:bg-[#1f2937]',
        outline: 'border border-[#e4e7ec] bg-white shadow-sm hover:bg-[#f5f6f8] hover:text-[#111827]',
        ghost: 'hover:bg-[#f5f6f8] hover:text-[#111827]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-[10px] px-3 text-xs',
        lg: 'h-10 rounded-[10px] px-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export function Button({ className, variant, size, style, ...props }) {
  // button 元素的字号走 inline：mantine layer 的全局 button 规则会跨 layer 压过 tailwind utilities
  return <button className={cn(buttonVariants({ variant, size, className }))} style={{ fontSize: 14, ...style }} {...props} />
}

export function Card({ className, ...props }) {
  return <div className={cn('rounded-[16px] border border-[#e4e7ec] bg-white text-[#111827] shadow-sm', className)} {...props} />
}
export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col space-y-1 p-5', className)} {...props} />
}
export function CardTitle({ className, ...props }) {
  return <h3 className={cn('font-semibold leading-none tracking-tight', className)} {...props} />
}
export function CardContent({ className, ...props }) {
  return <div className={cn('p-5 pt-0', className)} {...props} />
}
export function CardFooter({ className, ...props }) {
  return <div className={cn('flex items-center p-5 pt-0', className)} {...props} />
}

export function Badge({ className, variant = 'default', ...props }) {
  const variants = {
    default: 'bg-[#111827] text-white',
    outline: 'border border-[#e4e7ec] text-[#475467]',
  }
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', variants[variant], className)} {...props} />
}

export function Avatar({ className, ...props }) {
  return (
    <div className={cn('relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full', className)} {...props}>
      <div className="flex h-full w-full items-center justify-center rounded-full bg-[#e4e7ec] text-sm text-[#98a2b3]">头像</div>
    </div>
  )
}

// Tabs（copy 后简化版：radix 依赖移除，受控逻辑保留）
export function Tabs({ value, onValueChange, tabs, className }) {
  return (
    <div className={className}>
      <div className="flex border-b border-[#e4e7ec]">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => onValueChange?.(t)}
            style={{ fontSize: 14 }}
            className={cn(
              'px-4 py-2.5 text-[14px] font-medium transition-colors border-b-2 -mb-px',
              value === t ? 'border-[#3b82f6] text-[#111827]' : 'border-transparent text-[#475467] hover:text-[#111827]'
            )}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}
