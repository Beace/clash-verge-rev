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
      sx={{ py: 0.25, px: 0, maxWidth: 250, mx: 'auto' }}
    >
      <ListItemButton
        ref={sortable?.handleRef}
        selected={!!match}
        sx={[
          {
            borderRadius: '8px',
            height: 35,
            px: 1.25,
            py: 0,
            gap: 1.25,
            cursor: 'pointer',
            '& .MuiListItemIcon-root': {
              minWidth: 20,
              color: 'text.secondary',
              transition: 'color 150ms ease',
              '& svg': {
                fontSize: 19,
              },
            },
            '& .MuiListItemText-root': {
              margin: 0,
            },
            '& .MuiListItemText-primary': {
              color: 'text.secondary',
              fontSize: '13.5px',
              fontWeight: 500,
              letterSpacing: '-0.005em',
              transition: 'color 150ms ease',
            },
            '&:hover': {
              '& .MuiListItemIcon-root': {
                color: 'text.primary',
              },
              '& .MuiListItemText-primary': {
                color: 'text.primary',
              },
            },
          },
          ({ palette: { mode, primary } }) => {
            const bgcolor =
              mode === 'light'
                ? alpha(primary.main, 0.1)
                : alpha(primary.main, 0.18)
            const activeColor = mode === 'light' ? primary.main : primary.light
            return {
              '&.Mui-selected': {
                bgcolor,
                '& .MuiListItemIcon-root': {
                  color: activeColor,
                },
                '& .MuiListItemText-primary': {
                  color: mode === 'light' ? primary.dark : '#FFFFFF',
                  fontWeight: 600,
                },
              },
              '&.Mui-selected:hover': {
                bgcolor:
                  mode === 'light'
                    ? alpha(primary.main, 0.14)
                    : alpha(primary.main, 0.24),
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
