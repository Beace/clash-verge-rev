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
    const surfaceBg = isLight ? '#FFFFFF' : '#222225'
    const surfaceElevated = isLight ? '#FFFFFF' : '#2C2C30'
    const canvasBg = isLight ? '#F2F2F7' : '#161618'
    const sidebarBg = isLight
      ? 'linear-gradient(180deg, rgba(244, 244, 248, 0.94) 0%, rgba(235, 235, 242, 0.96) 100%)'
      : 'linear-gradient(180deg, rgba(30, 30, 34, 0.94) 0%, rgba(24, 24, 28, 0.96) 100%)'
    const toolbarBg = isLight
      ? 'rgba(242, 242, 247, 0.78)'
      : 'rgba(22, 22, 24, 0.76)'
    const glassBg = isLight
      ? 'rgba(255, 255, 255, 0.84)'
      : 'rgba(38, 38, 42, 0.82)'
    const surfaceMuted = isLight
      ? 'rgba(118, 118, 128, 0.09)'
      : 'rgba(118, 118, 128, 0.2)'
    const controlWell = isLight
      ? 'rgba(118, 118, 128, 0.12)'
      : 'rgba(118, 118, 128, 0.24)'
    const borderSubtle = isLight
      ? 'rgba(0, 0, 0, 0.06)'
      : 'rgba(255, 255, 255, 0.08)'
    const borderStrong = isLight
      ? 'rgba(0, 0, 0, 0.12)'
      : 'rgba(255, 255, 255, 0.14)'
    const dividerColor = isLight
      ? 'rgba(60, 60, 67, 0.1)'
      : 'rgba(255, 255, 255, 0.08)'
    const cardShadow = isLight
      ? '0 0 0 0.5px rgba(0, 0, 0, 0.055), 0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.025)'
      : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.11), 0 0 0 0.5px rgba(255, 255, 255, 0.06), 0 2px 10px rgba(0, 0, 0, 0.26)'
    const cardShadowHover = isLight
      ? '0 0 0 0.5px rgba(0, 0, 0, 0.09), 0 3px 8px rgba(0, 0, 0, 0.06), 0 8px 20px rgba(0, 0, 0, 0.04)'
      : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.16), 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 6px 18px rgba(0, 0, 0, 0.36)'
    const popoverShadow = isLight
      ? '0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06)'
      : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.16), 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 18px 44px rgba(0, 0, 0, 0.56)'

    const buildThemeOptions = (useUserColors: boolean) => {
      const resolvedPrimary = useUserColors ? primaryMain : dt.primary_color
      return {
        breakpoints: {
          values: { xs: 0, sm: 650, md: 900, lg: 1200, xl: 1536 },
        },
        shape: {
          borderRadius: 12,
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
              ? 'rgba(0, 0, 0, 0.04)'
              : 'rgba(255, 255, 255, 0.06)',
            selected: isLight
              ? alpha(resolvedPrimary, 0.11)
              : alpha(resolvedPrimary, 0.2),
          },
        },
        shadows: [
          'none',
          cardShadow,
          cardShadowHover,
          popoverShadow,
          ...Array(21).fill(popoverShadow),
        ] as Shadows,
        typography: {
          fontFamily:
            useUserColors && setting.font_family
              ? `${setting.font_family}, ${dt.font_family}`
              : dt.font_family,
          fontSize: 13,
          button: {
            textTransform: 'none' as const,
            fontWeight: 500,
          },
        },
        components: {
          MuiButtonBase: {
            defaultProps: {
              disableRipple: true,
            },
          },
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
              disableRipple: true,
            },
            styleOverrides: {
              root: {
                borderRadius: 7,
                fontWeight: 500,
                fontSize: '13px',
                letterSpacing: '-0.006em',
                transition:
                  'transform 160ms var(--apple-spring), background-color 160ms var(--apple-fluid), border-color 160ms var(--apple-fluid), color 160ms var(--apple-fluid), box-shadow 160ms var(--apple-fluid)',
                '&:active': {
                  transform: 'scale(0.968)',
                },
              },
              sizeSmall: {
                fontSize: '12.5px',
                padding: '3.5px 10px',
                minHeight: 28,
              },
              contained: {
                boxShadow: isLight
                  ? 'inset 0 0.5px 0 rgba(255, 255, 255, 0.28), 0 1px 2px rgba(0, 122, 255, 0.24)'
                  : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.22), 0 1px 3px rgba(0, 0, 0, 0.36)',
              },
              outlined: {
                borderColor: borderStrong,
                backgroundColor: isLight
                  ? 'rgba(255, 255, 255, 0.72)'
                  : 'rgba(255, 255, 255, 0.06)',
                boxShadow: isLight
                  ? '0 0.5px 1px rgba(0, 0, 0, 0.05)'
                  : 'inset 0 0.5px 0 rgba(255, 255, 255, 0.08)',
                '&:hover': {
                  borderColor: borderStrong,
                  backgroundColor: isLight
                    ? '#FFFFFF'
                    : 'rgba(255, 255, 255, 0.1)',
                },
              },
            },
          },
          MuiIconButton: {
            defaultProps: {
              disableRipple: true,
            },
            styleOverrides: {
              root: {
                borderRadius: 7,
                transition:
                  'transform 160ms var(--apple-spring), background-color 160ms var(--apple-fluid), color 160ms var(--apple-fluid)',
                '&:active': {
                  transform: 'scale(0.92)',
                },
              },
            },
          },
          MuiListItemButton: {
            defaultProps: {
              disableRipple: true,
            },
            styleOverrides: {
              root: {
                transition:
                  'transform 160ms var(--apple-spring), background-color 180ms var(--apple-fluid), border-color 180ms var(--apple-fluid), color 160ms var(--apple-fluid), box-shadow 180ms var(--apple-fluid)',
              },
            },
          },
          MuiOutlinedInput: {
            styleOverrides: {
              root: {
                borderRadius: 7,
                backgroundColor: isLight
                  ? 'rgba(255, 255, 255, 0.9)'
                  : 'rgba(255, 255, 255, 0.06)',
                transition:
                  'border-color 180ms var(--apple-fluid), box-shadow 200ms var(--apple-fluid), background-color 180ms var(--apple-fluid)',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: borderStrong,
                  borderWidth: '0.5px',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: isLight
                    ? 'rgba(0, 0, 0, 0.22)'
                    : 'rgba(255, 255, 255, 0.24)',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: resolvedPrimary,
                  borderWidth: '1px',
                },
                '&.Mui-focused': {
                  backgroundColor: surfaceElevated,
                  boxShadow: `0 0 0 3.5px ${alpha(resolvedPrimary, 0.24)}`,
                },
              },
              input: {
                fontSize: '13px',
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                borderRadius: 6,
                fontWeight: 500,
                fontSize: '11px',
                transition:
                  'transform 160ms var(--apple-spring), background-color 160ms var(--apple-fluid)',
              },
              sizeSmall: {
                height: 21,
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                borderRadius: 14,
                backgroundImage: 'none',
                backgroundColor: glassBg,
                backdropFilter: 'saturate(180%) blur(28px)',
                WebkitBackdropFilter: 'saturate(180%) blur(28px)',
                border: `0.5px solid ${borderStrong}`,
                boxShadow: popoverShadow,
                animation: 'appleSheetIn 280ms var(--apple-fluid) both',
              },
            },
          },
          MuiDialogTitle: {
            styleOverrides: {
              root: {
                fontSize: '15px',
                fontWeight: 600,
                letterSpacing: '-0.015em',
                padding: '16px 20px 8px',
              },
            },
          },
          MuiDialogContent: {
            styleOverrides: {
              root: {
                padding: '8px 20px 16px',
              },
            },
          },
          MuiDialogActions: {
            styleOverrides: {
              root: {
                padding: '10px 20px 16px',
                gap: '8px',
              },
            },
          },
          MuiBackdrop: {
            styleOverrides: {
              root: {
                backgroundColor: isLight
                  ? 'rgba(0, 0, 0, 0.18)'
                  : 'rgba(0, 0, 0, 0.48)',
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                transition: 'opacity 240ms var(--apple-fluid) !important',
              },
              invisible: {
                backgroundColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
              },
            },
          },
          MuiMenu: {
            styleOverrides: {
              paper: {
                borderRadius: 10,
                backgroundImage: 'none',
                backgroundColor: glassBg,
                backdropFilter: 'saturate(180%) blur(24px)',
                WebkitBackdropFilter: 'saturate(180%) blur(24px)',
                border: `0.5px solid ${borderStrong}`,
                boxShadow: popoverShadow,
                padding: '4px',
                animation: 'applePopoverIn 180ms var(--apple-spring) both',
              },
            },
          },
          MuiMenuItem: {
            defaultProps: {
              disableRipple: true,
            },
            styleOverrides: {
              root: {
                borderRadius: 6,
                fontSize: '13px',
                padding: '5px 10px',
                minHeight: 28,
                transition:
                  'background-color 120ms var(--apple-fluid), color 120ms var(--apple-fluid)',
                '&:hover': {
                  backgroundColor: isLight
                    ? alpha(resolvedPrimary, 0.12)
                    : alpha(resolvedPrimary, 0.24),
                },
                '&.Mui-selected': {
                  backgroundColor: resolvedPrimary,
                  color: '#FFFFFF',
                  '&:hover': {
                    backgroundColor: resolvedPrimary,
                  },
                },
              },
            },
          },
          MuiTooltip: {
            styleOverrides: {
              tooltip: {
                borderRadius: 7,
                fontSize: '11.5px',
                fontWeight: 500,
                padding: '4px 9px',
                backgroundColor: isLight
                  ? 'rgba(28, 28, 30, 0.88)'
                  : 'rgba(44, 44, 48, 0.92)',
                backdropFilter: 'saturate(180%) blur(16px)',
                color: '#FFFFFF',
                border: '0.5px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.22)',
              },
              arrow: {
                color: isLight
                  ? 'rgba(28, 28, 30, 0.88)'
                  : 'rgba(44, 44, 48, 0.92)',
              },
            },
          },
          MuiLinearProgress: {
            styleOverrides: {
              root: {
                height: 5,
                borderRadius: 999,
                backgroundColor: controlWell,
              },
              bar: {
                borderRadius: 999,
                transition: 'transform 380ms var(--apple-fluid)',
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
      const selectColor = '#FFFFFF'
      const scrollThumb = isLight
        ? 'rgba(0, 0, 0, 0.18)'
        : 'rgba(255, 255, 255, 0.2)'
      const scrollThumbHover = isLight
        ? 'rgba(0, 0, 0, 0.34)'
        : 'rgba(255, 255, 255, 0.36)'

      rootEle.style.setProperty('--divider-color', dividerColor)
      rootEle.style.setProperty('--sidebar-bg', sidebarBg)
      rootEle.style.setProperty('--toolbar-bg', toolbarBg)
      rootEle.style.setProperty('--canvas-bg', canvasBg)
      rootEle.style.setProperty('--surface-bg', surfaceBg)
      rootEle.style.setProperty(
        '--surface-hover',
        isLight ? 'rgba(0, 0, 0, 0.025)' : 'rgba(255, 255, 255, 0.045)',
      )
      rootEle.style.setProperty('--surface-muted', surfaceMuted)
      rootEle.style.setProperty('--control-well', controlWell)
      rootEle.style.setProperty('--glass-bg', glassBg)
      rootEle.style.setProperty('--border-subtle', borderSubtle)
      rootEle.style.setProperty('--border-strong', borderStrong)
      rootEle.style.setProperty('--card-shadow', cardShadow)
      rootEle.style.setProperty('--card-shadow-hover', cardShadowHover)
      rootEle.style.setProperty('--popover-shadow', popoverShadow)
      rootEle.style.setProperty('--background-color', canvasBg)
      rootEle.style.setProperty('--selection-color', selectColor)
      rootEle.style.setProperty('--scroller-color', scrollThumb)
      rootEle.style.setProperty('--primary-main', muiTheme.palette.primary.main)
      rootEle.style.setProperty(
        '--background-color-alpha',
        alpha(muiTheme.palette.primary.main, isLight ? 0.11 : 0.2),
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
        /* macOS-style overlay thin scrollbars */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
          background-color: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background-color: var(--scrollbar-thumb);
          border-radius: 999px;
          border: 1.5px solid transparent;
          background-clip: content-box;
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: var(--scrollbar-thumb-hover);
        }

        body {
          font-family: ${dt.font_family};
          background-color: var(--canvas-bg);
          color: ${muiTheme.palette.text.primary};
          font-feature-settings: "cv02", "cv03", "cv04", "cv11";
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
          outline: 2.5px solid ${alpha(muiTheme.palette.primary.main, 0.55)};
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
