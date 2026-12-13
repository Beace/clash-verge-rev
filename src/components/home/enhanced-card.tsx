import { Box, Typography, alpha, useTheme } from '@mui/material'
import { forwardRef, ReactNode } from 'react'

// 自定义卡片组件接口
interface EnhancedCardProps {
  title: ReactNode
  icon: ReactNode
  action?: ReactNode
  children: ReactNode
  iconColor?: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'
  minHeight?: number | string
  noContentPadding?: boolean
}

// 自定义卡片组件
export const EnhancedCard = forwardRef<HTMLElement, EnhancedCardProps>(
  (
    {
      title,
      icon,
      action,
      children,
      iconColor = 'primary',
      minHeight,
      noContentPadding = false,
    },
    ref,
  ) => {
    const theme = useTheme()

    // 统一的标题截断样式
    const titleTruncateStyle = {
      minWidth: 0,
      maxWidth: '100%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      display: 'block',
    }

    return (
      <Box
        className="apple-card-enter"
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '14px',
          backgroundColor: 'var(--surface-bg)',
          boxShadow: 'var(--card-shadow)',
          transition:
            'box-shadow 220ms var(--apple-fluid), transform 220ms var(--apple-fluid)',
        }}
        ref={ref}
      >
        <Box
          sx={{
            px: 2,
            pt: 1.65,
            pb: 0.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              minWidth: 0,
              flex: 1,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '7px',
                width: 24,
                height: 24,
                mr: 1,
                flexShrink: 0,
                backgroundColor: alpha(theme.palette[iconColor].main, 0.14),
                color: theme.palette[iconColor].main,
                '& svg': {
                  fontSize: 15,
                },
              }}
            >
              {icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              {typeof title === 'string' ? (
                <Typography
                  variant="subtitle2"
                  sx={{
                    ...titleTruncateStyle,
                    fontWeight: 600,
                    fontSize: '13.5px',
                    letterSpacing: '-0.015em',
                    color: 'text.primary',
                  }}
                  title={title}
                >
                  {title}
                </Typography>
              ) : (
                <Box sx={titleTruncateStyle}>{title}</Box>
              )}
            </Box>
          </Box>
          {action && <Box sx={{ ml: 1.5, flexShrink: 0 }}>{action}</Box>}
        </Box>
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            px: noContentPadding ? 0 : 2,
            pt: noContentPadding ? 0 : 0.75,
            pb: noContentPadding ? 0 : 1.75,
            ...(minHeight && { minHeight }),
          }}
        >
          {children}
        </Box>
      </Box>
    )
  },
)
