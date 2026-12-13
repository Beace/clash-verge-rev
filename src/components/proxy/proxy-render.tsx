import { ExpandMoreRounded, InboxRounded } from '@mui/icons-material'
import {
  alpha,
  Box,
  ListItemText,
  ListItemButton,
  Typography,
  styled,
  Chip,
  Tooltip,
} from '@mui/material'
import { memo, useId, useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useIconCache } from '@/hooks/use-icon-cache'
import { useVerge } from '@/hooks/use-verge'
import type { ResolvedProxyMember } from '@/types/proxy-view'

import { ProxyGroupHeaderBlock } from './proxy-group-header-block'
import { ProxyGroupTools } from './proxy-group-tools'
import { ProxyHead } from './proxy-head'
import { ProxyItem } from './proxy-item'
import { ProxyItemMini } from './proxy-item-mini'
import type { HeadState } from './use-head-state'
import type { IRenderItem } from './use-render-list'

interface RenderProps {
  item: IRenderItem
  stickyed?: boolean
  isChainMode?: boolean
  onLocation: (groupName: string) => void
  onCheckAll: (groupName: string) => void
  onHeadState: (groupName: string, patch: Partial<HeadState>) => void
  onChangeProxy: (
    group: IRenderItem['group'],
    member: ResolvedProxyMember,
  ) => void
  onGroupToggle?: (group: IRenderItem['group']) => void
}

const ProxyGroupHeader = (props: RenderProps) => {
  const { t } = useTranslation()
  const {
    item,
    stickyed = false,
    onLocation,
    onCheckAll,
    onHeadState,
    onGroupToggle,
  } = props
  const { group, headState } = item
  const { verge } = useVerge()
  const enable_group_icon = verge?.enable_group_icon ?? true
  const toolsOnLeft = verge?.proxy_group_tools_position === 'left'
  const headerId = useId()
  const iconCachePath = useIconCache({
    icon: group.icon,
    cacheKey: group.name.replaceAll(' ', ''),
    enabled: enable_group_icon,
  })

  const nameBlock = (
    <ProxyGroupHeaderBlock
      key="name"
      group={headerId}
      block="name"
      sx={{ flex: '0 1 auto', mr: toolsOnLeft ? 1 : 0 }}
    >
      {enable_group_icon && group.icon?.trim().startsWith('http') && (
        <img
          src={iconCachePath === '' ? group.icon : iconCachePath}
          alt={group.name}
          width="28px"
          style={{ marginRight: '10px', borderRadius: '7px' }}
        />
      )}
      {enable_group_icon && group.icon?.trim().startsWith('data') && (
        <img
          src={group.icon}
          alt={group.name}
          width="28px"
          style={{ marginRight: '10px', borderRadius: '7px' }}
        />
      )}
      {enable_group_icon && group.icon?.trim().startsWith('<svg') && (
        <img
          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(group.icon)}`}
          alt={group.name}
          width="28px"
          style={{ marginRight: '10px' }}
        />
      )}
      <ListItemText
        sx={{ flex: '0 1 auto', minWidth: 0, my: 0.25 }}
        primary={<StyledPrimary>{group.name}</StyledPrimary>}
        secondary={
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              pt: '2px',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <StyledTypeBox>{group.type}</StyledTypeBox>
              <StyledSubtitle sx={{ color: 'text.secondary' }}>
                {group.now}
              </StyledSubtitle>
            </Box>
          </Box>
        }
        slotProps={{
          secondary: {
            component: 'div',
            sx: {
              display: 'flex',
              alignItems: 'center',
              color: 'text.secondary',
            },
          },
        }}
      />
    </ProxyGroupHeaderBlock>
  )

  const proxyCount = (
    <Tooltip title={t('proxies.page.labels.proxyCount')} arrow>
      <div
        style={{
          minWidth: '44px',
          display: 'flex',
          justifyContent: toolsOnLeft ? 'start' : 'end',
          alignItems: 'center',
        }}
      >
        <Chip
          size="small"
          label={`${group.members.length}`}
          sx={{
            mr: toolsOnLeft ? 0 : 1,
            height: 20,
            fontSize: '11px',
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.1),
            color: (theme) => theme.palette.primary.main,
          }}
        />
      </div>
    </Tooltip>
  )

  const toolsBlock = (
    <ProxyGroupHeaderBlock
      key="tools"
      group={headerId}
      block="tools"
      sx={{
        flex: '1 1 auto',
        justifyContent: toolsOnLeft ? 'start' : 'end',
        mr: toolsOnLeft ? 2 : 0,
      }}
    >
      {toolsOnLeft && proxyCount}
      <ProxyGroupTools
        side={toolsOnLeft ? 'left' : 'right'}
        url={group.testUrl!}
        groupName={group.name}
        headState={headState!}
        onLocation={onLocation}
        onCheckDelay={onCheckAll}
        onHeadState={onHeadState}
      />
      {!toolsOnLeft && proxyCount}
    </ProxyGroupHeaderBlock>
  )

  return (
    <div style={{ padding: '4px 14px' }}>
      <ListItemButton
        dense
        sx={(theme) => ({
          backgroundColor: 'var(--surface-bg)',
          borderRadius: '12px',
          py: 0.85,
          px: 1.5,
          boxShadow:
            stickyed && headState?.open
              ? theme.palette.mode === 'light'
                ? '0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 6px 18px rgba(0, 0, 0, 0.09)'
                : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.16), 0 6px 20px rgba(0, 0, 0, 0.48)'
              : 'var(--card-shadow)',
          transition:
            'transform 160ms var(--apple-spring), box-shadow 220ms var(--apple-fluid), background-color 180ms var(--apple-fluid)',
          '&:hover': {
            backgroundColor: 'var(--surface-bg)',
            boxShadow: 'var(--card-shadow-hover)',
          },
          '&:active': {
            transform: 'scale(0.992)',
          },
        })}
        onClick={() => {
          if (headState?.open) {
            onGroupToggle?.(group)
          }
          onHeadState?.(group.name, { open: !headState?.open })
        }}
      >
        <Box sx={{ width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            {toolsOnLeft ? toolsBlock : nameBlock}
            {toolsOnLeft ? nameBlock : toolsBlock}
            <ExpandMoreRounded
              sx={{
                fontSize: 19,
                color: 'text.secondary',
                transform: headState?.open ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 280ms var(--apple-fluid)',
              }}
            />
          </Box>
        </Box>
      </ListItemButton>
    </div>
  )
}

const ProxyEmptyRow = () => {
  const { t } = useTranslation()
  return (
    <Box
      sx={{
        py: 2,
        pl: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <InboxRounded sx={{ fontSize: '2.5em', color: 'inherit' }} />
      <Typography sx={{ color: 'inherit' }}>
        {t('proxies.page.empty.noProxies')}
      </Typography>
    </Box>
  )
}

export const ProxyRender = memo(function ProxyRender(props: RenderProps) {
  const { item, onLocation, onCheckAll, onHeadState, onChangeProxy } = props
  const { type, group, headState, member, memberCol } = item
  const showType = headState?.showType
  const memberColItemsMemo = useMemo(() => {
    if (type !== 4 || !memberCol) return null

    return memberCol.map((occurrence) => (
      <ProxyItemMini
        key={`${item.key}-${occurrence.memberIndex}`}
        group={group}
        member={occurrence.member}
        selected={group.now === occurrence.member.ref.name}
        showType={showType}
        onClick={(nextMember) => onChangeProxy(group, nextMember)}
      />
    ))
  }, [type, memberCol, item.key, group, showType, onChangeProxy])

  if (type === 0) return <ProxyGroupHeader {...props} />

  if (type === 1) {
    return (
      <ProxyHead
        sx={{ pl: 2, pr: 3, mt: 0.5, mb: 1 }}
        url={group.testUrl!}
        groupName={group.name}
        headState={headState!}
        onLocation={onLocation}
        onCheckDelay={onCheckAll}
        onHeadState={onHeadState}
      />
    )
  }

  if (type === 2) {
    return (
      <ProxyItem
        group={group}
        member={member!.member}
        selected={group.now === member?.member.ref.name}
        showType={headState?.showType}
        sx={{ py: 0, pl: 2 }}
        onClick={(nextMember) => onChangeProxy(group, nextMember)}
      />
    )
  }

  if (type === 3) {
    return <ProxyEmptyRow />
  }

  if (type === 4) {
    return (
      <Box
        sx={{
          height: 56,
          display: 'grid',
          my: 0.5,
          gap: 1,
          px: 2,
          gridTemplateColumns: `repeat(${item.col! || 2}, 1fr)`,
        }}
      >
        {memberColItemsMemo}
      </Box>
    )
  }

  return null
})

const StyledPrimary = styled('span')`
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`
const StyledSubtitle = styled('span')`
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const StyledTypeBox = styled(Box)(({ theme }) => ({
  display: 'inline-block',
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  color: theme.palette.primary.main,
  borderRadius: 5,
  fontSize: 10,
  fontWeight: 600,
  padding: '1px 5px',
  lineHeight: 1.4,
  marginRight: '8px',
}))
