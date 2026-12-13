import {
  ComputerRounded,
  TroubleshootRounded,
  HelpOutlineRounded,
} from '@mui/icons-material'
import { Box, Typography, Tooltip, Fade } from '@mui/material'
import { useState, useMemo, useCallback, memo, FC } from 'react'
import { useTranslation } from 'react-i18next'

import { AppleSegmentedControl } from '@/components/base'
import ProxyControlSwitches from '@/components/shared/proxy-control-switches'
import { useSystemProxyState } from '@/hooks/use-system-proxy-state'
import { useSystemState } from '@/hooks/use-system-state'
import { useVerge } from '@/hooks/use-verge'
import { showNotice } from '@/services/notice-service'

const LOCAL_STORAGE_TAB_KEY = 'clash-verge-proxy-active-tab'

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
  const [activeTab, setActiveTab] = useState<'system' | 'tun'>(() =>
    localStorage.getItem(LOCAL_STORAGE_TAB_KEY) === 'tun' ? 'tun' : 'system',
  )

  const { verge } = useVerge()
  const { isTunModeAvailable } = useSystemState()
  // Display the observed OS state, not the requested configuration.
  const { indicator: systemProxyIndicator } = useSystemProxyState()

  const { enable_tun_mode } = verge ?? {}

  const handleError = (err: unknown) => {
    showNotice.error(err)
  }

  const handleTabChange = useCallback((nextTab: 'system' | 'tun') => {
    setActiveTab(nextTab)
    localStorage.setItem(LOCAL_STORAGE_TAB_KEY, nextTab)
  }, [])

  const tabOptions = useMemo(
    () => [
      {
        value: 'system' as const,
        label: t('settings.sections.system.toggles.systemProxy'),
        icon: <ComputerRounded fontSize="small" />,
        indicator: systemProxyIndicator,
      },
      {
        value: 'tun' as const,
        label: t('settings.sections.system.toggles.tunMode'),
        icon: <TroubleshootRounded fontSize="small" />,
        indicator: Boolean(enable_tun_mode && isTunModeAvailable),
      },
    ],
    [t, systemProxyIndicator, enable_tun_mode, isTunModeAvailable],
  )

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
      <AppleSegmentedControl
        fullWidth
        options={tabOptions}
        value={activeTab}
        onChange={handleTabChange}
      />

      <TabDescription
        description={tabDescription.text}
        tooltipTitle={tabDescription.tooltip}
      />

      <Box
        sx={{
          px: 0.75,
          py: 0.35,
          bgcolor: 'var(--surface-muted)',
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
