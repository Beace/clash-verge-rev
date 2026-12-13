import {
  ComputerRounded,
  TroubleshootRounded,
  HelpOutlineRounded,
  SvgIconComponent,
} from '@mui/icons-material'
import { Box, Typography, Paper, Tooltip, Fade } from '@mui/material'
import { useState, useMemo, useCallback, memo, FC } from 'react'
import { useTranslation } from 'react-i18next'

import ProxyControlSwitches from '@/components/shared/proxy-control-switches'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { showNotice } from '@/services/notice-service'

const LOCAL_STORAGE_TAB_KEY = 'clash-verge-proxy-active-tab'

interface TabButtonProps {
  isActive: boolean
  onClick: () => void
  icon: SvgIconComponent
  label: string
  hasIndicator?: boolean
}

// Tab组件
const TabButton: FC<TabButtonProps> = memo(
  ({ isActive, onClick, icon: Icon, label, hasIndicator = false }) => (
    <Paper
      elevation={0}
      onClick={onClick}
      sx={(theme) => ({
        cursor: 'pointer',
        px: 1.5,
        py: 0.8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.75,
        bgcolor: isActive ? 'var(--surface-bg)' : 'transparent',
        color: isActive ? 'primary.main' : 'text.secondary',
        borderRadius: '7px',
        border: isActive
          ? '1px solid var(--border-subtle)'
          : '1px solid transparent',
        boxShadow: isActive
          ? theme.palette.mode === 'light'
            ? '0 1px 3px rgba(15, 23, 42, 0.08)'
            : '0 1px 4px rgba(0, 0, 0, 0.35)'
          : 'none',
        flex: 1,
        transition: 'all 150ms ease',
        position: 'relative',
        '&:hover': {
          color: isActive ? 'primary.main' : 'text.primary',
        },
      })}
    >
      <Icon sx={{ fontSize: 16 }} />
      <Typography
        variant="body2"
        noWrap
        sx={{ fontSize: '13px', fontWeight: isActive ? 600 : 500 }}
      >
        {label}
      </Typography>
      {hasIndicator && (
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: 'success.main',
            flexShrink: 0,
          }}
        />
      )}
    </Paper>
  ),
)

interface TabDescriptionProps {
  description: string
  tooltipTitle: string
}

// 描述文本组件
const TabDescription: FC<TabDescriptionProps> = memo(
  ({ description, tooltipTitle }) => (
    <Fade in={true} timeout={180}>
      <Typography
        variant="caption"
        component="div"
        sx={{
          width: '100%',
          textAlign: 'center',
          color: 'text.secondary',
          fontSize: '12px',
          px: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          wordBreak: 'break-word',
          hyphens: 'auto',
        }}
      >
        {description}
        <Tooltip title={tooltipTitle}>
          <HelpOutlineRounded
            sx={{ fontSize: 13.5, opacity: 0.65, flexShrink: 0 }}
          />
        </Tooltip>
      </Typography>
    </Fade>
  ),
)

export const ProxyTunCard: FC = () => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<string>(
    () => localStorage.getItem(LOCAL_STORAGE_TAB_KEY) || 'system',
  )

  const { verge } = useVerge()
  const { isTunModeAvailable } = useSystemState()
  // Display the observed OS state, not the requested configuration.
  const { indicator: systemProxyIndicator } = useSystemProxyState()

  const { enable_tun_mode } = verge ?? {}

  const handleError = (err: unknown) => {
    showNotice.error(err)
  }

  const handleSystemTabClick = useCallback(() => {
    setActiveTab('system')
    localStorage.setItem(LOCAL_STORAGE_TAB_KEY, 'system')
  }, [])

  const handleTunTabClick = useCallback(() => {
    setActiveTab('tun')
    localStorage.setItem(LOCAL_STORAGE_TAB_KEY, 'tun')
  }, [])

  const tabDescription = useMemo(() => {
    if (activeTab === 'system') {
      return {
        text: systemProxyIndicator
          ? t('home.components.proxyTun.status.systemProxyEnabled')
          : t('home.components.proxyTun.status.systemProxyDisabled'),
        tooltip: t('home.components.proxyTun.tooltips.systemProxy'),
      }
    } else {
      return {
        text: !isTunModeAvailable
          ? t('home.components.proxyTun.status.tunModeServiceRequired')
          : enable_tun_mode
            ? t('home.components.proxyTun.status.tunModeEnabled')
            : t('home.components.proxyTun.status.tunModeDisabled'),
        tooltip: t('home.components.proxyTun.tooltips.tunMode'),
      }
    }
  }, [activeTab, systemProxyIndicator, enable_tun_mode, isTunModeAvailable, t])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
        width: '100%',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 0.5,
          p: '4px',
          borderRadius: '10px',
          bgcolor: 'var(--surface-muted)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <TabButton
          isActive={activeTab === 'system'}
          onClick={handleSystemTabClick}
          icon={ComputerRounded}
          label={t('settings.sections.system.toggles.systemProxy')}
          hasIndicator={systemProxyIndicator}
        />
        <TabButton
          isActive={activeTab === 'tun'}
          onClick={handleTunTabClick}
          icon={TroubleshootRounded}
          label={t('settings.sections.system.toggles.tunMode')}
          hasIndicator={enable_tun_mode! && isTunModeAvailable}
        />
      </Box>

      <TabDescription
        description={tabDescription.text}
        tooltipTitle={tabDescription.tooltip}
      />

      <Box
        sx={{
          px: 1.25,
          py: 0.5,
          bgcolor: 'var(--surface-muted)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
        }}
      >
        <ProxyControlSwitches
          onError={handleError}
          label={
            activeTab === 'system'
              ? t('settings.sections.system.toggles.systemProxy')
              : t('settings.sections.system.toggles.tunMode')
          }
          noRightPadding={true}
        />
      </Box>
    </Box>
  )
}
