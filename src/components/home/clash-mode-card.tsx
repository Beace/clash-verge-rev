import {
  DirectionsRounded,
  LanguageRounded,
  MultipleStopRounded,
} from '@mui/icons-material'
import { Box, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { AppleSegmentedControl } from '@/components/base'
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

  const options = useMemo(
    () =>
      CLASH_MODES.map((mode) => ({
        value: mode,
        label: t(MODE_META[mode].label),
        icon: MODE_ICONS[mode],
      })),
    [t],
  )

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
      <AppleSegmentedControl
        fullWidth
        options={options}
        value={currentMode}
        onChange={onChangeMode}
      />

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
