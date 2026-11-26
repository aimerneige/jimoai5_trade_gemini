import React from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  Chip,
  Typography,
} from '@mui/material';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import TouchAppRoundedIcon from '@mui/icons-material/TouchAppRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import {
  CATEGORY_LABELS,
  GoodsCategory,
  GoodsItem,
} from '../data/goods';
import { TRADE_COLORS } from '../theme';

export type TradeSide = 'offer' | 'want';

export interface DisplayEntry {
  item: GoodsItem;
  qty: number;
}

interface TradePanelProps {
  side: TradeSide;
  entries: DisplayEntry[];
  locked: boolean;
  expanded?: boolean;
  onDecrement: (item: GoodsItem, side: TradeSide) => void;
  onLockedTap: () => void;
  onOpenEditor: () => void;
}

const SIDE_META = {
  offer: {
    symbol: '譲',
    jaTitle: 'お譲りできます',
    subTitle: '出 · HAVE',
    emptyJa: 'お譲りできるグッズはありません',
    emptySub: '暂无可出的谷子 · No items to offer',
    colors: TRADE_COLORS.offer,
  },
  want: {
    symbol: '求',
    jaTitle: '探しています',
    subTitle: '求 · WANT',
    emptyJa: '探しているグッズはありません',
    emptySub: '暂无所求的谷子 · No wanted items',
    colors: TRADE_COLORS.want,
  },
};

export const TradePanel: React.FC<TradePanelProps> = ({
  side,
  entries,
  locked,
  expanded = false,
  onDecrement,
  onLockedTap,
  onOpenEditor,
}) => {
  const meta = SIDE_META[side];
  const totalCount = entries.reduce((sum, e) => sum + e.qty, 0);

  const badgeEntries = entries.filter((e) => e.item.category === 'badge');
  const cardEntries = entries.filter((e) => e.item.category === 'card');

  const renderSection = (category: GoodsCategory, sectionEntries: DisplayEntry[]) => {
    if (sectionEntries.length === 0) return null;
    const catLabel = CATEGORY_LABELS[category];
    const isBadge = category === 'badge';

    return (
      <Box key={category} sx={{ mb: 2.5, '&:last-child': { mb: 0 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 1,
            mb: 1.25,
            px: 0.5,
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: { xs: '0.92rem', sm: '1.02rem' },
              color: 'text.primary',
              letterSpacing: '0.02em',
            }}
          >
            {catLabel.ja}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '0.72rem', sm: '0.78rem' },
              color: 'text.secondary',
              fontWeight: 500,
            }}
          >
            {catLabel.zh} · {catLabel.en}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: expanded
              ? {
                  xs: isBadge ? 'repeat(auto-fill, minmax(96px, 1fr))' : 'repeat(auto-fill, minmax(96px, 1fr))',
                  sm: isBadge ? 'repeat(auto-fill, minmax(128px, 1fr))' : 'repeat(auto-fill, minmax(122px, 1fr))',
                  md: isBadge ? 'repeat(auto-fill, minmax(144px, 1fr))' : 'repeat(auto-fill, minmax(136px, 1fr))',
                }
              : {
                  xs: 'repeat(auto-fill, minmax(78px, 1fr))',
                  sm: 'repeat(auto-fill, minmax(108px, 1fr))',
                  md: 'repeat(auto-fill, minmax(122px, 1fr))',
                  lg: 'repeat(auto-fill, minmax(134px, 1fr))',
                },
            gap: { xs: 1, sm: 1.5 },
          }}
        >
          {sectionEntries.map(({ item, qty }) => (
            <Card
              key={item.id}
              elevation={0}
              sx={{
                borderRadius: '12px',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                overflow: 'hidden',
                transition: 'transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease',
                '&:hover': locked
                  ? undefined
                  : {
                      borderColor: meta.colors.main,
                      boxShadow: `0 4px 12px rgba(0,0,0,0.08)`,
                      transform: 'translateY(-1px)',
                      '& .quick-minus-badge': {
                        opacity: 1,
                      },
                    },
              }}
            >
              <CardActionArea
                onClick={() => {
                  if (locked) {
                    onLockedTap();
                  } else {
                    onDecrement(item, side);
                  }
                }}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'space-between',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: isBadge ? '1 / 1' : '354 / 555',
                    bgcolor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    p: isBadge ? 0.5 : 0.4,
                    borderTop: `3px solid ${item.member.color}`,
                  }}
                >
                  <Box
                    component="img"
                    src={item.image}
                    alt={`${item.member.ja} ${catLabel.ja}`}
                    loading="lazy"
                    draggable={false}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      userSelect: 'none',
                    }}
                  />

                  {/* Quantity Pill */}
                  <Box
                    sx={{
                      position: 'absolute',
                      right: 6,
                      bottom: 6,
                      bgcolor: meta.colors.main,
                      color: '#FFFFFF',
                      px: { xs: 0.9, sm: 1.1 },
                      py: 0.2,
                      borderRadius: 99,
                      fontWeight: 900,
                      fontSize: { xs: '0.82rem', sm: '0.95rem' },
                      lineHeight: 1.3,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.22)',
                    }}
                  >
                    ×{qty}
                  </Box>

                  {/* Variant Pill for Badges */}
                  {item.variantLabel && (
                    <Box
                      sx={{
                        position: 'absolute',
                        right: 5,
                        top: 5,
                        bgcolor: 'rgba(255, 255, 255, 0.92)',
                        color: meta.colors.dark,
                        border: '1px solid',
                        borderColor: meta.colors.border,
                        px: 0.6,
                        py: 0.1,
                        borderRadius: '6px',
                        fontSize: { xs: '0.58rem', sm: '0.66rem' },
                        fontWeight: 800,
                        lineHeight: 1.25,
                        pointerEvents: 'none',
                      }}
                    >
                      {item.variantLabel.ja}
                    </Box>
                  )}

                  {/* Quick -1 cue on hover when unlocked */}
                  {!locked && (
                    <Box
                      className="quick-minus-badge"
                      sx={{
                        position: 'absolute',
                        left: 6,
                        top: 6,
                        bgcolor: 'rgba(26, 32, 39, 0.82)',
                        color: '#FFFFFF',
                        px: 0.8,
                        py: 0.15,
                        borderRadius: 1,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        opacity: 0,
                        transition: 'opacity 0.15s ease',
                        pointerEvents: 'none',
                      }}
                    >
                      -1
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    px: { xs: 0.75, sm: 1 },
                    py: { xs: 0.6, sm: 0.75 },
                    borderTop: '1px solid',
                    borderColor: 'grey.100',
                    bgcolor: '#FFFFFF',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        bgcolor: item.member.color,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      noWrap
                      sx={{
                        fontWeight: 800,
                        fontSize: { xs: '0.78rem', sm: '0.86rem' },
                        color: 'text.primary',
                        lineHeight: 1.25,
                      }}
                    >
                      {item.member.jaShort}
                    </Typography>
                  </Box>

                  <Typography
                    noWrap
                    sx={{
                      fontSize: { xs: '0.6rem', sm: '0.66rem' },
                      color: 'text.secondary',
                      lineHeight: 1.25,
                      mt: 0.2,
                    }}
                  >
                    {item.member.zh} · {item.member.en}
                  </Typography>
                </Box>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      </Box>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        bgcolor: meta.colors.surface,
      }}
    >
      {/* Panel Header */}
      <Box
        sx={{
          px: { xs: 1.5, sm: 2.5 },
          py: { xs: 1, sm: 1.5 },
          bgcolor: '#FFFFFF',
          borderBottom: '2px solid',
          borderColor: meta.colors.border,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 }, minWidth: 0 }}>
          <Box
            sx={{
              width: { xs: 38, sm: 46 },
              height: { xs: 38, sm: 46 },
              borderRadius: 2.5,
              bgcolor: meta.colors.main,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: { xs: '1.3rem', sm: '1.55rem' },
              flexShrink: 0,
              boxShadow: `0 2px 8px ${meta.colors.border}`,
            }}
          >
            {meta.symbol}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{
                fontWeight: 900,
                fontSize: { xs: '0.84rem', sm: '1.15rem' },
                color: meta.colors.dark,
                lineHeight: 1.2,
              }}
            >
              {meta.jaTitle}
            </Typography>
            <Typography
              noWrap
              sx={{
                fontSize: { xs: '0.68rem', sm: '0.78rem' },
                fontWeight: 600,
                color: 'text.secondary',
                lineHeight: 1.25,
              }}
            >
              {meta.subTitle}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 0.5,
              color: 'text.secondary',
              bgcolor: 'grey.100',
              px: 1,
              py: 0.4,
              borderRadius: 1.5,
            }}
          >
            {locked ? (
              <LockRoundedIcon sx={{ fontSize: 15 }} />
            ) : (
              <TouchAppRoundedIcon sx={{ fontSize: 15 }} />
            )}
            <Typography sx={{ fontSize: '0.7rem', fontWeight: 600 }}>
              {locked ? 'ロック中 · 已锁定 · Locked' : 'タップで-1 · 点击-1 · Tap -1'}
            </Typography>
          </Box>

          <Chip
            label={`${totalCount} 点`}
            size="small"
            sx={{
              fontWeight: 800,
              bgcolor: meta.colors.light,
              color: meta.colors.dark,
              border: '1px solid',
              borderColor: meta.colors.border,
            }}
          />
        </Box>
      </Box>

      {/* Scrollable Goods Area */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          p: { xs: 1.25, sm: 2 },
        }}
      >
        {entries.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              minHeight: 180,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              p: 3,
              color: 'text.secondary',
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: 'text.primary', mb: 0.5 }}>
              {meta.emptyJa}
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', mb: 2 }}>
              {meta.emptySub}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<EditNoteRoundedIcon />}
              onClick={onOpenEditor}
              sx={{
                borderColor: meta.colors.main,
                color: meta.colors.main,
                '&:hover': {
                  borderColor: meta.colors.dark,
                  bgcolor: meta.colors.light,
                },
              }}
            >
              在庫設定 · 设置数量 · Edit
            </Button>
          </Box>
        ) : (
          <>
            {renderSection('badge', badgeEntries)}
            {renderSection('card', cardEntries)}
          </>
        )}
      </Box>
    </Box>
  );
};
