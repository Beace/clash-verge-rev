import { ChevronRightRounded } from '@mui/icons-material'
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListSubheader,
} from '@mui/material'
import CircularProgress from '@mui/material/CircularProgress'
import React, { ReactNode, useState } from 'react'

import isAsyncFunction from '@/utils/is-async-function'

interface ItemProps {
  'data-setting-target'?: string
  label: ReactNode
  extra?: ReactNode
  children?: ReactNode
  secondary?: ReactNode
  onClick?: () => void | Promise<any>
}

export const SettingItem: React.FC<ItemProps> = ({
  'data-setting-target': searchTarget,
  label,
  extra,
  children,
  secondary,
  onClick,
}) => {
  const clickable = !!onClick

  const primary = (
    <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '14px' }}>
      <span>{label}</span>
      {extra ? extra : null}
    </Box>
  )

  const [isLoading, setIsLoading] = useState(false)
  const handleClick = () => {
    if (onClick) {
      if (isAsyncFunction(onClick)) {
        setIsLoading(true)
        onClick()!.finally(() => setIsLoading(false))
      } else {
        onClick()
      }
    }
  }

  return clickable ? (
    <ListItem
      data-setting-target={searchTarget}
      disablePadding
      sx={{
        '& + &': {
          borderTop: '1px solid var(--divider-color)',
        },
      }}
    >
      <ListItemButton
        onClick={handleClick}
        disabled={isLoading}
        sx={{ px: 2, py: 0.9 }}
      >
        <ListItemText
          primary={primary}
          secondary={secondary}
          slotProps={{
            secondary: { sx: { fontSize: '12px', mt: 0.25 } },
          }}
        />
        {isLoading ? (
          <CircularProgress color="inherit" size={18} />
        ) : (
          <ChevronRightRounded sx={{ fontSize: 18, color: 'text.secondary' }} />
        )}
      </ListItemButton>
    </ListItem>
  ) : (
    <ListItem
      data-setting-target={searchTarget}
      sx={{
        px: 2,
        py: 0.8,
        transition: 'background-color 150ms ease',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <ListItemText
        primary={primary}
        secondary={secondary}
        slotProps={{
          secondary: { sx: { fontSize: '12px', mt: 0.25 } },
        }}
      />
      {children}
    </ListItem>
  )
}

export const SettingList: React.FC<{
  title: string
  children: ReactNode
}> = ({ title, children }) => (
  <List sx={{ py: 0.5 }}>
    <ListSubheader
      sx={[
        {
          background: 'transparent',
          fontSize: '13.5px',
          fontWeight: 600,
          letterSpacing: '-0.01em',
          lineHeight: '38px',
          px: 2,
          borderBottom: '1px solid var(--divider-color)',
        },
        ({ palette }) => ({
          color: palette.text.primary,
        }),
      ]}
      disableSticky
    >
      {title}
    </ListSubheader>

    {children}
  </List>
)
