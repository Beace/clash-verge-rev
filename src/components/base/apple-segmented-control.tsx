import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export interface SegmentedOption<T extends string> {
  value: T
  label: ReactNode
  icon?: ReactNode
  indicator?: boolean
}

interface AppleSegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[]
  value: T | null | undefined
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  fullWidth?: boolean
}

export function AppleSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
}: AppleSegmentedControlProps<T>) {
  const activeIndex = options.findIndex((option) => option.value === value)
  const count = Math.max(options.length, 1)
  const isSmall = size === 'sm'

  return (
    <Box
      role="tablist"
      sx={{
        position: 'relative',
        display: fullWidth ? 'grid' : 'inline-grid',
        gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
        alignItems: 'center',
        width: fullWidth ? '100%' : 'auto',
        p: '2.5px',
        borderRadius: isSmall ? '8px' : '9px',
        bgcolor: 'var(--control-well)',
        boxShadow: 'inset 0 0.5px 1px rgba(0, 0, 0, 0.06)',
        userSelect: 'none',
      }}
    >
      {activeIndex >= 0 && (
        <Box
          aria-hidden="true"
          sx={(theme) => ({
            position: 'absolute',
            top: '2.5px',
            bottom: '2.5px',
            left: '2.5px',
            width: `calc((100% - 5px) / ${count})`,
            borderRadius: isSmall ? '6px' : '7px',
            bgcolor:
              theme.palette.mode === 'light'
                ? '#FFFFFF'
                : 'rgba(255, 255, 255, 0.14)',
            boxShadow:
              theme.palette.mode === 'light'
                ? '0 0 0 0.5px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.12), 0 0.5px 1px rgba(0, 0, 0, 0.08)'
                : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.16), 0 1px 3px rgba(0, 0, 0, 0.4)',
            transform: `translateX(${activeIndex * 100}%)`,
            transition: 'transform 340ms var(--apple-spring)',
            pointerEvents: 'none',
            zIndex: 0,
          })}
        />
      )}

      {options.map((option) => {
        const isActive = option.value === value
        return (
          <Box
            key={option.value}
            component="button"
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            sx={{
              position: 'relative',
              zIndex: 1,
              appearance: 'none',
              border: 0,
              background: 'transparent',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: isSmall ? 0.5 : 0.65,
              px: isSmall ? 1.35 : 1.5,
              py: isSmall ? 0.45 : 0.7,
              minHeight: isSmall ? 24 : 30,
              borderRadius: isSmall ? '6px' : '7px',
              color: isActive ? 'text.primary' : 'text.secondary',
              transition:
                'color 180ms var(--apple-fluid), transform 140ms var(--apple-spring)',
              '&:hover': {
                color: 'text.primary',
              },
              '&:active': {
                transform: 'scale(0.96)',
              },
              '& svg': {
                fontSize: isSmall ? 14 : 15.5,
                color: isActive ? 'primary.main' : 'inherit',
                transition: 'color 180ms var(--apple-fluid)',
              },
            }}
          >
            {option.icon}
            <Typography
              component="span"
              noWrap
              sx={{
                fontSize: isSmall ? '12px' : '12.5px',
                fontWeight: isActive ? 600 : 500,
                letterSpacing: '-0.008em',
                lineHeight: 1.2,
                textTransform: 'capitalize',
              }}
            >
              {option.label}
            </Typography>
            {option.indicator && (
              <Box
                className="apple-status-dot"
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: 'success.main',
                  flexShrink: 0,
                }}
              />
            )}
          </Box>
        )
      })}
    </Box>
  )
}
