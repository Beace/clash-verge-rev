import {
  DirectionsRounded,
  LanguageRounded,
  MultipleStopRounded,
} from '@mui/icons-material'
import { Box, Paper, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CLASH_MODES, type ClashMode } from '@/hooks/clash-mode'
import { useClashModeController } from '@/hooks/use-clash-mode-controller'
import type { TranslationKey } from '@/types/generated/i18n-keys'

const MODE_META: Record<
  ClashMode,
  { label: TranslationKey; description: TranslationKey }
> = {
  rule: {
    label: 'home.components.clashMode.labels.rule',
    description: 'home.components.clashMode.descriptions.rule',
  },
  global: {
    label: 'home.components.clashMode.labels.global',
    description: 'home.components.clashMode.descriptions.global',
  },
  direct: {
    label: 'home.components.clashMode.labels.direct',
    description: 'home.components.clashMode.descriptions.direct',
  },
}

const MODE_ICONS: Record<ClashMode, ReactNode> = {
  rule: <MultipleStopRounded fontSize="small" />,
  global: <LanguageRounded fontSize="small" />,
  direct: <DirectionsRounded fontSize="small" />,
}

export const ClashModeCard = () => {
  const { t } = useTranslation()
  const { currentMode, isPending, onChangeMode } = useClashModeController()

  const modeDescription = currentMode
    ? t(MODE_META[currentMode].description)
    : isPending
      ? '\u00A0'
      : t('home.components.clashMode.errors.communication')

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 1.5,
        width: '100%',
        flex: 1,
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${CLASH_MODES.length}, minmax(0, 1fr))`,
          gap: 0.5,
          p: '4px',
          borderRadius: '10px',
          bgcolor: 'var(--surface-muted)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {CLASH_MODES.map((mode) => {
          const isActive = mode === currentMode
          return (
            <Paper
              key={mode}
              elevation={0}
              onClick={() => onChangeMode(mode)}
              sx={(theme) => ({
                cursor: 'pointer',
                px: 1.25,
                py: 0.9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 0.75,
                borderRadius: '7px',
                bgcolor: isActive ? 'var(--surface-bg)' : 'transparent',
                color: isActive ? 'primary.main' : 'text.secondary',
                border: isActive
                  ? '1px solid var(--border-subtle)'
                  : '1px solid transparent',
                boxShadow: isActive
                  ? theme.palette.mode === 'light'
                    ? '0 1px 3px rgba(15, 23, 42, 0.08)'
                    : '0 1px 4px rgba(0, 0, 0, 0.35)'
                  : 'none',
                transition: 'all 150ms ease',
                '&:hover': {
                  color: isActive ? 'primary.main' : 'text.primary',
                },
                '& svg': {
                  fontSize: 16,
                },
              })}
            >
              {MODE_ICONS[mode]}
              <Typography
                variant="body2"
                noWrap
                sx={{
                  textTransform: 'capitalize',
                  fontSize: '13px',
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                {t(MODE_META[mode].label)}
              </Typography>
            </Paper>
          )
        })}
      </Box>

      <Typography
        variant="caption"
        component="div"
        sx={{
          textAlign: 'center',
          color: 'text.secondary',
          fontSize: '12px',
          lineHeight: 1.5,
          px: 1,
          wordBreak: 'break-word',
          hyphens: 'auto',
        }}
      >
        {modeDescription}
      </Typography>
    </Box>
  )
}
