import { Select, SelectProps, styled } from '@mui/material'

export const BaseStyledSelect = styled((props: SelectProps<string>) => {
  return (
    <Select
      size="small"
      autoComplete="new-password"
      sx={{
        minWidth: 112,
        height: 28,
        mr: 0.5,
        fontSize: '12.5px',
        '[role="button"]': { py: 0.4, px: 1.25 },
      }}
      {...props}
    />
  )
})(({ theme }) => ({
  borderRadius: 7,
  background:
    theme.palette.mode === 'light'
      ? 'rgba(255, 255, 255, 0.92)'
      : 'rgba(255, 255, 255, 0.08)',
  boxShadow:
    theme.palette.mode === 'light'
      ? '0 0.5px 1px rgba(0, 0, 0, 0.06)'
      : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.1)',
}))
