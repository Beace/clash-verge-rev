import { alpha, createTheme, Theme as MuiTheme, Shadows } from '@mui/material'
import {
  getCurrentWebviewWindow,
  WebviewWindow,
} from '@tauri-apps/api/webviewWindow'
import { Theme as TauriOsTheme } from '@tauri-apps/api/window'
import { useEffect, useMemo } from 'react'

import { useVerge } from '@/hooks/use-verge'
import { defaultDarkTheme, defaultTheme } from '@/pages/_theme'
import { useSetThemeMode, useThemeMode } from '@/services/states'
import getSystem from '@/utils/get-system'

const CSS_INJECTION_SCOPE_ROOT = '[data-css-injection-root]'
const CSS_INJECTION_SCOPE_LIMIT =
  ':is(.monaco-editor .view-lines, .monaco-editor .view-line, .monaco-editor .margin, .monaco-editor .margin-view-overlays, .monaco-editor .view-overlays, .monaco-editor [class^="mtk"], .monaco-editor [class*=" mtk"])'
const TOP_LEVEL_AT_RULES = [
  '@charset',
  '@import',
  '@namespace',
  '@font-face',
  '@keyframes',
  '@counter-style',
  '@page',
  '@property',
  '@font-feature-values',
  '@color-profile',
]
let cssScopeSupport: boolean | null = null

const canUseCssScope = () => {
  if (cssScopeSupport !== null) {
    return cssScopeSupport
  }
  try {
    const testStyle = document.createElement('style')
    testStyle.textContent = '@scope (:root) { }'
    document.head.appendChild(testStyle)
    cssScopeSupport = !!testStyle.sheet?.cssRules?.length
    document.head.removeChild(testStyle)
  } catch {
    cssScopeSupport = false
  }
  return cssScopeSupport
}

const wrapCssInjectionWithScope = (css?: string) => {
  if (!css?.trim()) {
    return ''
  }
  const lowerCss = css.toLowerCase()
  const hasTopLevelOnlyRule = TOP_LEVEL_AT_RULES.some((rule) =>
    lowerCss.includes(rule),
  )
  if (hasTopLevelOnlyRule) {
    return null
  }
  const scopeRoot = CSS_INJECTION_SCOPE_ROOT
  const scopeLimit = `${CSS_INJECTION_SCOPE_LIMIT} > *`
  const scopedBlock = `@scope (${scopeRoot}) to (${scopeLimit}) {
${css}
}`
  return scopedBlock
}

/**
 * custom theme
 */
export const useCustomTheme = () => {
  const appWindow: WebviewWindow = useMemo(() => getCurrentWebviewWindow(), [])
  const { verge } = useVerge()
  const { theme_mode, theme_setting } = verge ?? {}
  const mode = useThemeMode()
  const setMode = useSetThemeMode()
  const userBackgroundImage = theme_setting?.background_image || ''
  const hasUserBackground = !!userBackgroundImage

  useEffect(() => {
    if (theme_mode === 'light' || theme_mode === 'dark') {
      setMode(theme_mode)
    }
  }, [theme_mode, setMode])

  useEffect(() => {
    if (theme_mode !== 'system') {
      return
    }

    let isMounted = true

    const timerId = setTimeout(() => {
      if (!isMounted) return
      appWindow
        .theme()
        .then((systemTheme) => {
          if (isMounted && systemTheme) {
            setMode(systemTheme)
          }
        })
        .catch((err) => {
          console.error('Failed to get initial system theme:', err)
        })
    }, 0)

    const unlistenPromise = appWindow.onThemeChanged(({ payload }) => {
      if (isMounted) {
        setMode(payload)
      }
    })

    return () => {
      isMounted = false
      clearTimeout(timerId)
      unlistenPromise
        .then((unlistenFn) => {
          if (typeof unlistenFn === 'function') {
            unlistenFn()
          }
        })
        .catch((err) => {
          console.error('Failed to unlisten from theme changes:', err)
        })
    }
  }, [theme_mode, appWindow, setMode])

  useEffect(() => {
    if (theme_mode === undefined) {
      return
    }

    if (theme_mode === 'system') {
      appWindow.setTheme(null).catch((err) => {
        console.error(
          'Failed to set window theme to follow system (setTheme(null)):',
          err,
        )
      })
    } else if (mode) {
      appWindow.setTheme(mode as TauriOsTheme).catch((err) => {
        console.error(`Failed to set window theme to ${mode}:`, err)
      })
    }
    if (getSystem() === 'macos' && mode) {
      const background = mode === 'light' ? defaultTheme : defaultDarkTheme
      appWindow.setBackgroundColor(background.background_color).catch((err) => {
        console.error('Failed to set window background:', err)
      })
    }
  }, [mode, appWindow, theme_mode])

  const theme = useMemo(() => {
    const setting = theme_setting || {}
    const dt = mode === 'light' ? defaultTheme : defaultDarkTheme
    let muiTheme: MuiTheme

    const isLight = mode === 'light'
    const primaryMain = setting.primary_color || dt.primary_color
    const surfaceBg = isLight ? '#FFFFFF' : '#191B1F'
    const canvasBg = isLight ? '#FAFAFB' : '#0F1012'
    const sidebarBg = isLight ? '#F6F7F9' : '#141518'
    const surfaceMuted = isLight ? '#F1F5F9' : '#1E2026'
    const borderSubtle = isLight
      ? 'rgba(15, 23, 42, 0.075)'
      : 'rgba(255, 255, 255, 0.075)'
    const borderStrong = isLight
      ? 'rgba(15, 23, 42, 0.13)'
      : 'rgba(255, 255, 255, 0.14)'
    const dividerColor = isLight
      ? 'rgba(15, 23, 42, 0.06)'
      : 'rgba(255, 255, 255, 0.065)'
    const popoverShadow = isLight
      ? '0 12px 32px rgba(15, 23, 42, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04)'
      : '0 16px 40px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.28)'

    const buildThemeOptions = (useUserColors: boolean) => {
      const resolvedPrimary = useUserColors ? primaryMain : dt.primary_color
      return {
        breakpoints: {
          values: { xs: 0, sm: 650, md: 900, lg: 1200, xl: 1536 },
        },
        shape: {
          borderRadius: 10,
        },
        palette: {
          mode,
          primary: { main: resolvedPrimary },
          secondary: {
            main: useUserColors
              ? setting.secondary_color || dt.secondary_color
              : dt.secondary_color,
          },
          info: {
            main: useUserColors
              ? setting.info_color || dt.info_color
              : dt.info_color,
          },
          error: {
            main: useUserColors
              ? setting.error_color || dt.error_color
              : dt.error_color,
          },
          warning: {
            main: useUserColors
              ? setting.warning_color || dt.warning_color
              : dt.warning_color,
          },
          success: {
            main: useUserColors
              ? setting.success_color || dt.success_color
              : dt.success_color,
          },
          divider: dividerColor,
          text: {
            primary: useUserColors
              ? setting.primary_text || dt.primary_text
              : dt.primary_text,
            secondary: useUserColors
              ? setting.secondary_text || dt.secondary_text
              : dt.secondary_text,
          },
          background: {
            paper: surfaceBg,
            default: canvasBg,
          },
          action: {
            hover: isLight
              ? 'rgba(15, 23, 42, 0.04)'
              : 'rgba(255, 255, 255, 0.05)',
            selected: isLight
              ? alpha(resolvedPrimary, 0.09)
              : alpha(resolvedPrimary, 0.16),
          },
        },
        shadows: [
          'none',
          isLight
            ? '0 1px 2px rgba(15, 23, 42, 0.04)'
            : '0 1px 2px rgba(0, 0, 0, 0.24)',
          isLight
            ? '0 2px 6px rgba(15, 23, 42, 0.06)'
            : '0 2px 8px rgba(0, 0, 0, 0.32)',
          popoverShadow,
          ...Array(21).fill(popoverShadow),
        ] as Shadows,
        typography: {
          fontFamily:
            useUserColors && setting.font_family
              ? `${setting.font_family}, ${dt.font_family}`
              : dt.font_family,
          fontSize: 13.5,
          button: {
            textTransform: 'none' as const,
            fontWeight: 500,
          },
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              body: {
                backgroundColor: canvasBg,
              },
            },
          },
          MuiButton: {
            defaultProps: {
              disableElevation: true,
            },
            styleOverrides: {
              root: {
                borderRadius: 8,
                fontWeight: 500,
                letterSpacing: '-0.005em',
                transition:
                  'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
              },
              sizeSmall: {
                fontSize: '12.5px',
                padding: '4px 10px',
              },
              outlined: {
                borderColor: borderStrong,
                '&:hover': {
                  borderColor: alpha(resolvedPrimary, 0.5),
                  backgroundColor: alpha(resolvedPrimary, 0.05),
                },
              },
            },
          },
          MuiIconButton: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                transition:
                  'background-color 150ms ease, color 150ms ease, transform 120ms ease',
              },
            },
          },
          MuiListItemButton: {
            styleOverrides: {
              root: {
                transition:
                  'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
              },
            },
          },
          MuiOutlinedInput: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                backgroundColor: surfaceBg,
                transition:
                  'border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: borderStrong,
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: isLight
                    ? 'rgba(15, 23, 42, 0.25)'
                    : 'rgba(255, 255, 255, 0.25)',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: resolvedPrimary,
                  borderWidth: '1px',
                },
                '&.Mui-focused': {
                  boxShadow: `0 0 0 3px ${alpha(resolvedPrimary, 0.14)}`,
                },
              },
              input: {
                fontSize: '13.5px',
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                borderRadius: 6,
                fontWeight: 500,
                fontSize: '11.5px',
              },
              sizeSmall: {
                height: 22,
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                borderRadius: 14,
                backgroundImage: 'none',
                backgroundColor: isLight ? '#FFFFFF' : '#1C1E23',
                border: `1px solid ${borderStrong}`,
                boxShadow: popoverShadow,
              },
            },
          },
          MuiDialogTitle: {
            styleOverrides: {
              root: {
                fontSize: '16px',
                fontWeight: 600,
                letterSpacing: '-0.01em',
                padding: '16px 20px 10px',
              },
            },
          },
          MuiDialogContent: {
            styleOverrides: {
              root: {
                padding: '10px 20px 16px',
              },
            },
          },
          MuiDialogActions: {
            styleOverrides: {
              root: {
                padding: '12px 20px 16px',
                gap: '8px',
              },
            },
          },
          MuiBackdrop: {
            styleOverrides: {
              root: {
                backgroundColor: isLight
                  ? 'rgba(15, 23, 42, 0.22)'
                  : 'rgba(0, 0, 0, 0.5)',
                backdropFilter: 'blur(3px)',
              },
              invisible: {
                backgroundColor: 'transparent',
                backdropFilter: 'none',
              },
            },
          },
          MuiMenu: {
            styleOverrides: {
              paper: {
                borderRadius: 10,
                backgroundImage: 'none',
                backgroundColor: isLight ? '#FFFFFF' : '#1C1E23',
                border: `1px solid ${borderStrong}`,
                boxShadow: popoverShadow,
                padding: '4px',
              },
            },
          },
          MuiMenuItem: {
            styleOverrides: {
              root: {
                borderRadius: 6,
                fontSize: '13px',
                padding: '6px 10px',
                minHeight: 32,
              },
            },
          },
          MuiTooltip: {
            styleOverrides: {
              tooltip: {
                borderRadius: 6,
                fontSize: '11.5px',
                fontWeight: 500,
                padding: '5px 9px',
                backgroundColor: isLight ? '#0F172A' : '#272A32',
                color: '#F8FAFC',
                border: isLight ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
              },
              arrow: {
                color: isLight ? '#0F172A' : '#272A32',
              },
            },
          },
          MuiLinearProgress: {
            styleOverrides: {
              root: {
                height: 5,
                borderRadius: 999,
                backgroundColor: surfaceMuted,
              },
              bar: {
                borderRadius: 999,
              },
            },
          },
        },
      }
    }

    try {
      muiTheme = createTheme(buildThemeOptions(true))
    } catch (e) {
      console.error('Error creating MUI theme, falling back to defaults:', e)
      muiTheme = createTheme(buildThemeOptions(false))
    }

    const rootEle = document.documentElement
    if (rootEle) {
      const selectColor = isLight ? '#FFFFFF' : '#F8FAFC'
      const scrollThumb = isLight
        ? 'rgba(15, 23, 42, 0.16)'
        : 'rgba(255, 255, 255, 0.16)'
      const scrollThumbHover = isLight
        ? 'rgba(15, 23, 42, 0.3)'
        : 'rgba(255, 255, 255, 0.28)'
      const cardShadow = isLight
        ? '0 1px 2px rgba(15, 23, 42, 0.03), 0 1px 1px rgba(15, 23, 42, 0.015)'
        : '0 1px 2px rgba(0, 0, 0, 0.22)'

      rootEle.style.setProperty('--divider-color', dividerColor)
      rootEle.style.setProperty('--sidebar-bg', sidebarBg)
      rootEle.style.setProperty('--canvas-bg', canvasBg)
      rootEle.style.setProperty('--surface-bg', surfaceBg)
      rootEle.style.setProperty(
        '--surface-hover',
        isLight ? '#F8FAFC' : '#1F2228',
      )
      rootEle.style.setProperty('--surface-muted', surfaceMuted)
      rootEle.style.setProperty('--border-subtle', borderSubtle)
      rootEle.style.setProperty('--border-strong', borderStrong)
      rootEle.style.setProperty('--card-shadow', cardShadow)
      rootEle.style.setProperty('--popover-shadow', popoverShadow)
      rootEle.style.setProperty('--background-color', canvasBg)
      rootEle.style.setProperty('--selection-color', selectColor)
      rootEle.style.setProperty('--scroller-color', scrollThumb)
      rootEle.style.setProperty('--primary-main', muiTheme.palette.primary.main)
      rootEle.style.setProperty(
        '--background-color-alpha',
        alpha(muiTheme.palette.primary.main, isLight ? 0.09 : 0.16),
      )
      rootEle.style.setProperty('--window-border-color', borderSubtle)
      rootEle.style.setProperty('--scrollbar-bg', 'transparent')
      rootEle.style.setProperty('--scrollbar-thumb', scrollThumb)
      rootEle.style.setProperty('--scrollbar-thumb-hover', scrollThumbHover)
      rootEle.style.setProperty(
        '--user-background-image',
        hasUserBackground ? `url('${userBackgroundImage}')` : 'none',
      )
      rootEle.style.setProperty(
        '--background-blend-mode',
        setting.background_blend_mode || 'normal',
      )
      rootEle.style.setProperty(
        '--background-opacity',
        setting.background_opacity !== undefined
          ? String(setting.background_opacity)
          : '1',
      )
      rootEle.setAttribute('data-css-injection-root', 'true')
    }

    let styleElement = document.querySelector('style#verge-theme')
    if (!styleElement) {
      styleElement = document.createElement('style')
      styleElement.id = 'verge-theme'
      document.head.appendChild(styleElement!)
    }

    if (styleElement) {
      let scopedCss: string | null = null
      if (canUseCssScope() && setting.css_injection) {
        scopedCss = wrapCssInjectionWithScope(setting.css_injection)
      }
      const effectiveInjectedCss = scopedCss ?? setting.css_injection ?? ''
      const globalStyles = `
        /* Minimal floating scrollbars */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
          background-color: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background-color: var(--scrollbar-thumb);
          border-radius: 999px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: var(--scrollbar-thumb-hover);
        }

        body {
          font-family: ${dt.font_family};
          background-color: var(--canvas-bg);
          color: ${muiTheme.palette.text.primary};
          ${
            hasUserBackground
              ? `
            background-image: var(--user-background-image);
            background-size: cover;
            background-position: center;
            background-attachment: fixed;
            background-blend-mode: var(--background-blend-mode);
            opacity: var(--background-opacity);
          `
              : ''
          }
        }

        *:focus {
          outline: none;
        }

        *:focus-visible {
          outline: 2px solid ${alpha(muiTheme.palette.primary.main, 0.45)};
          outline-offset: 1px;
        }
      `

      styleElement.innerHTML = effectiveInjectedCss + globalStyles
    }

    return muiTheme
  }, [mode, theme_setting, userBackgroundImage, hasUserBackground])

  useEffect(() => {
    const id = setTimeout(() => {
      const dom = document.querySelector('#Gradient2')
      if (dom) {
        dom.innerHTML = `
        <stop offset="0%" stop-color="${theme.palette.primary.main}" />
        <stop offset="80%" stop-color="${theme.palette.primary.dark}" />
        <stop offset="100%" stop-color="${theme.palette.primary.dark}" />
        `
      }
    }, 0)
    return () => clearTimeout(id)
  }, [theme.palette.primary.main, theme.palette.primary.dark])

  return { theme }
}
