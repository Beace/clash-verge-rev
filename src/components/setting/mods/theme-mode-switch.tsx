import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { AppleSegmentedControl } from '@/components/base'

type ThemeValue = IVergeConfig['theme_mode']

interface Props {
  value?: ThemeValue
  onChange?: (value: ThemeValue) => void
}

const MODES = ['light', 'dark', 'system'] as const

export const ThemeModeSwitch = (props: Props) => {
  const { value, onChange } = props
  const { t } = useTranslation()

  const options = useMemo(
    () =>
      MODES.map((mode) => ({
        value: mode,
        label: t(`settings.sections.appearance.${mode}`),
      })),
    [t],
  )

  return (
    <AppleSegmentedControl
      size="sm"
      options={options}
      value={value}
      onChange={(next) => onChange?.(next)}
    />
  )
}
