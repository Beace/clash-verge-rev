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
      padding: '10px 14px',
      boxSizing: 'border-box',
      backgroundColor: isSelected
        ? mode === 'light'
          ? alpha(primary.main, 0.05)
          : alpha(primary.main, 0.12)
        : 'var(--surface-bg)',
      border: isSelected
        ? `1px solid ${alpha(primary.main, mode === 'light' ? 0.45 : 0.55)}`
        : '1px solid var(--border-subtle)',
      boxShadow: 'var(--card-shadow)',
      borderRadius: '11px',
      color,
      transition:
        'background-color 150ms ease, border-color 150ms ease, box-shadow 150ms ease',
      '&:hover': {
        backgroundColor: isSelected
          ? mode === 'light'
            ? alpha(primary.main, 0.08)
            : alpha(primary.main, 0.16)
          : 'var(--surface-hover)',
        borderColor: isSelected
          ? alpha(primary.main, 0.65)
          : 'var(--border-strong)',
      },
      '& h2': { color: h2color },
    }
  },
)
