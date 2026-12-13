import {
  alpha,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import type { ReactNode } from 'react'
import { useMatch, useNavigate, useResolvedPath } from 'react-router'

import type { SortableItemRenderProps } from '@/components/base/sortable-item'
import { useVerge } from '@/hooks/use-verge'

interface Props {
  to: string
  children: string
  icon: ReactNode[]
  sortable?: SortableItemRenderProps
}
export const LayoutItem = (props: Props) => {
  const { to, children, icon, sortable } = props
  const { verge } = useVerge()
  const { menu_icon } = verge ?? {}
  const navCollapsed = verge?.collapse_navbar ?? false
  const resolved = useResolvedPath(to)
  const match = useMatch({ path: resolved.pathname, end: true })
  const navigate = useNavigate()

  const effectiveMenuIcon =
    navCollapsed && menu_icon === 'disable' ? 'monochrome' : menu_icon

  return (
    <ListItem
      ref={sortable?.ref}
      style={sortable?.style}
      sx={{ py: '1.5px', px: 0, maxWidth: 250, mx: 'auto' }}
    >
      <ListItemButton
        ref={sortable?.handleRef}
        selected={!!match}
        sx={[
          {
            borderRadius: '7px',
            height: 32,
            px: 1.15,
            py: 0,
            gap: 1.1,
            cursor: 'pointer',
            transition:
              'transform 160ms var(--apple-spring), background-color 180ms var(--apple-fluid), color 160ms var(--apple-fluid), box-shadow 180ms var(--apple-fluid)',
            '&:active': {
              transform: 'scale(0.972)',
            },
            '& .MuiListItemIcon-root': {
              minWidth: 18,
              color: 'primary.main',
              opacity: 0.85,
              transition:
                'color 160ms var(--apple-fluid), opacity 160ms var(--apple-fluid)',
              '& svg': {
                fontSize: 17.5,
              },
            },
            '& .MuiListItemText-root': {
              margin: 0,
            },
            '& .MuiListItemText-primary': {
              color: 'text.primary',
              fontSize: '13px',
              fontWeight: 500,
              letterSpacing: '-0.008em',
              transition: 'color 160ms var(--apple-fluid)',
            },
            '&:hover': {
              bgcolor: 'action.hover',
              '& .MuiListItemIcon-root': {
                opacity: 1,
              },
            },
          },
          ({ palette: { mode, primary } }) => {
            const selectedBg = primary.main
            const selectedShadow =
              mode === 'light'
                ? `inset 0 0.5px 0 rgba(255, 255, 255, 0.25), 0 1px 2px ${alpha(primary.main, 0.28)}`
                : `inset 0 0.5px 0 rgba(255, 255, 255, 0.2), 0 1px 4px rgba(0, 0, 0, 0.36)`
            return {
              '&.Mui-selected': {
                bgcolor: selectedBg,
                boxShadow: selectedShadow,
                '& .MuiListItemIcon-root': {
                  color: '#FFFFFF',
                  opacity: 1,
                },
                '& .MuiListItemText-primary': {
                  color: '#FFFFFF',
                  fontWeight: 600,
                },
              },
              '&.Mui-selected:hover': {
                bgcolor: selectedBg,
              },
            }
          },
        ]}
        title={navCollapsed ? children : undefined}
        aria-label={navCollapsed ? children : undefined}
        onClick={() => navigate(to)}
      >
        {(effectiveMenuIcon === 'monochrome' || !effectiveMenuIcon) && (
          <ListItemIcon sx={{ cursor: 'inherit' }}>{icon[0]}</ListItemIcon>
        )}
        {effectiveMenuIcon === 'colorful' && (
          <ListItemIcon sx={{ cursor: 'inherit' }}>{icon[1]}</ListItemIcon>
        )}
        <ListItemText primary={children} />
      </ListItemButton>
    </ListItem>
  )
}
