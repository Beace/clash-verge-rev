import { alpha, Box, styled } from '@mui/material'

export const ProfileBox = styled(Box)(
  ({ theme, 'aria-selected': selected }) => {
    const { mode, primary, text } = theme.palette
    const isSelected = !!selected

    const color =
      mode === 'light' ? text.secondary : alpha(text.secondary, 0.85)
    const h2color = isSelected ? primary.main : text.primary

    return {
      position: 'relative',
      display: 'block',
      cursor: 'pointer',
      textAlign: 'left',
      width: '100%',
      padding: '11px 14px',
      boxSizing: 'border-box',
      backgroundColor: isSelected
        ? mode === 'light'
          ? alpha(primary.main, 0.08)
          : alpha(primary.main, 0.16)
        : 'var(--surface-bg)',
      boxShadow: isSelected
        ? mode === 'light'
          ? `inset 0 0 0 1.25px ${alpha(primary.main, 0.55)}, 0 2px 10px ${alpha(primary.main, 0.12)}`
          : `inset 0 0 0 1.25px ${alpha(primary.main, 0.65)}, 0 2px 12px rgba(0, 0, 0, 0.36)`
        : 'var(--card-shadow)',
      borderRadius: '12px',
      color,
      transition:
        'transform 160ms var(--apple-spring), background-color 180ms var(--apple-fluid), box-shadow 200ms var(--apple-fluid)',
      '&:hover': {
        backgroundColor: isSelected
          ? mode === 'light'
            ? alpha(primary.main, 0.11)
            : alpha(primary.main, 0.2)
          : 'var(--surface-bg)',
        boxShadow: isSelected ? undefined : 'var(--card-shadow-hover)',
        transform: 'translateY(-1px)',
      },
      '&:active': {
        transform: 'scale(0.985)',
      },
      '& h2': { color: h2color },
    }
  },
)
