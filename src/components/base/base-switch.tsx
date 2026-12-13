import { styled } from '@mui/material/styles'
import { default as MuiSwitch, SwitchProps } from '@mui/material/Switch'

/**
 * MUI Switch delivers the boolean as the second onChange argument, so
 * switch handlers use this adapter to stay boolean-only.
 */
export const switchChangeValue = (_event: unknown, value: boolean): boolean =>
  value

export const Switch = styled((props: SwitchProps) => (
  <MuiSwitch
    focusVisibleClassName=".Mui-focusVisible"
    disableRipple
    {...props}
  />
))(({ theme }) => ({
  width: 40,
  height: 24,
  padding: 0,
  marginRight: 1,
  '& .MuiSwitch-switchBase': {
    padding: 0,
    margin: 2,
    transition: 'transform 320ms var(--apple-spring)',
    '&.Mui-checked': {
      transform: 'translateX(16px)',
      color: '#fff',
      '& + .MuiSwitch-track': {
        backgroundColor: theme.palette.success.main,
        opacity: 1,
        border: 0,
      },
      '&.Mui-disabled + .MuiSwitch-track': {
        opacity: 0.45,
      },
    },
    '&.Mui-focusVisible .MuiSwitch-thumb': {
      color: theme.palette.success.main,
      border: '3px solid #fff',
    },
    '&.Mui-disabled .MuiSwitch-thumb': {
      color:
        theme.palette.mode === 'light'
          ? theme.palette.grey[100]
          : theme.palette.grey[600],
    },
    '&.Mui-disabled + .MuiSwitch-track': {
      opacity: theme.palette.mode === 'light' ? 0.55 : 0.3,
    },
  },
  '&:active .MuiSwitch-switchBase:not(.Mui-disabled) .MuiSwitch-thumb': {
    width: 24,
  },
  '&:active .MuiSwitch-switchBase.Mui-checked:not(.Mui-disabled)': {
    transform: 'translateX(12px)',
  },
  '& .MuiSwitch-thumb': {
    boxSizing: 'border-box',
    width: 20,
    height: 20,
    borderRadius: 999,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.22), 0 0.5px 1px rgba(0, 0, 0, 0.14)',
    transition: 'width 160ms var(--apple-fluid)',
  },
  '& .MuiSwitch-track': {
    borderRadius: 999,
    backgroundColor:
      theme.palette.mode === 'light'
        ? 'rgba(120, 120, 128, 0.24)'
        : 'rgba(120, 120, 128, 0.36)',
    opacity: 1,
    transition: 'background-color 240ms var(--apple-fluid)',
  },
}))
