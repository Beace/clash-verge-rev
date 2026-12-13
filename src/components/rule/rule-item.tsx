import { styled, Box, Typography } from '@mui/material'
import { Rule } from 'tauri-plugin-mihomo-api'

const Item = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: '8px 16px',
  color: theme.palette.text.primary,
  transition: 'background-color 120ms ease',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}))

const COLOR = [
  'primary',
  'secondary',
  'info.main',
  'warning.main',
  'success.main',
]

interface Props {
  value: Rule
  lineNo: number
}

const parseColor = (text: string) => {
  if (text === 'REJECT' || text === 'REJECT-DROP') return 'error.main'
  if (text === 'DIRECT') return 'text.primary'

  let sum = 0
  for (let i = 0; i < text.length; i++) {
    sum += text.charCodeAt(i)
  }
  return COLOR[sum % COLOR.length]
}

const RuleItem = (props: Props) => {
  const { value, lineNo } = props

  return (
    <Item sx={{ borderBottom: '1px solid var(--divider-color)' }}>
      <Typography
        color="text.secondary"
        variant="caption"
        sx={{
          minWidth: 34,
          mr: 2,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums',
          opacity: 0.7,
        }}
      >
        {lineNo}
      </Typography>

      <Box sx={{ userSelect: 'text', minWidth: 0, flex: 1 }}>
        <Typography
          component="h6"
          variant="body2"
          color="text.primary"
          sx={{ fontWeight: 500, fontSize: '13.5px', lineHeight: 1.4 }}
        >
          {value.payload || '-'}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.25 }}>
          <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{
              fontSize: '11.5px',
              minWidth: 112,
              display: 'inline-block',
            }}
          >
            {typeof value.type === 'string' ? value.type : value.type.Unknown}
          </Typography>

          <Typography
            component="span"
            variant="caption"
            color={parseColor(value.proxy)}
            sx={{ fontWeight: 600, fontSize: '11.5px' }}
          >
            {value.proxy}
          </Typography>
        </Box>
      </Box>
    </Item>
  )
}

export default RuleItem
