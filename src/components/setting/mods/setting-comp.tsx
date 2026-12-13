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
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        fontSize: '13px',
        fontWeight: 450,
        letterSpacing: '-0.008em',
      }}
    >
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
        position: 'relative',
        '& + &::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 16,
          right: 0,
          height: '0.5px',
          backgroundColor: 'var(--divider-color)',
          pointerEvents: 'none',
        },
      }}
    >
      <ListItemButton
        onClick={handleClick}
        disabled={isLoading}
        sx={{
          px: 2,
          py: 0.95,
          minHeight: 40,
          '&:active': {
            bgcolor: 'action.selected',
          },
        }}
      >
        <ListItemText
          primary={primary}
          secondary={secondary}
          slotProps={{
            secondary: { sx: { fontSize: '11.5px', mt: 0.2 } },
          }}
        />
        {isLoading ? (
          <CircularProgress color="inherit" size={16} />
        ) : (
          <ChevronRightRounded
            sx={{ fontSize: 17, color: 'text.secondary', opacity: 0.7 }}
          />
        )}
      </ListItemButton>
    </ListItem>
  ) : (
    <ListItem
      data-setting-target={searchTarget}
      sx={{
        position: 'relative',
        px: 2,
        py: 0.8,
        minHeight: 40,
        transition: 'background-color 160ms var(--apple-fluid)',
        '&:hover': { bgcolor: 'var(--surface-hover)' },
        '& + &::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 16,
          right: 0,
          height: '0.5px',
          backgroundColor: 'var(--divider-color)',
          pointerEvents: 'none',
        },
      }}
    >
      <ListItemText
        primary={primary}
        secondary={secondary}
        slotProps={{
          secondary: { sx: { fontSize: '11.5px', mt: 0.2 } },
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
  <Box className="apple-card-enter">
    <ListSubheader
      component="div"
      sx={{
        background: 'transparent',
        fontSize: '12.5px',
        fontWeight: 600,
        letterSpacing: '-0.01em',
        lineHeight: 1.4,
        px: 1.25,
        pb: 0.85,
        color: 'text.secondary',
      }}
      disableSticky
    >
      {title}
    </ListSubheader>

    <List
      disablePadding
      sx={{
        borderRadius: '12px',
        backgroundColor: 'var(--surface-bg)',
        boxShadow: 'var(--card-shadow)',
        overflow: 'hidden',
        '& > *:not(:first-of-type)': {
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 16,
            right: 0,
            height: '0.5px',
            backgroundColor: 'var(--divider-color)',
            pointerEvents: 'none',
          },
        },
      }}
    >
      {children}
    </List>
  </Box>
)
