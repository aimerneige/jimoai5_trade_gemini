import React, { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import DeleteSweepRoundedIcon from '@mui/icons-material/DeleteSweepRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import {
  CATEGORY_LABELS,
  GOODS_ITEMS,
  GoodsCategory,
  InventoryMap,
  MEMBERS,
} from '../data/goods';
import { TRADE_COLORS } from '../theme';
import { TradeSide } from './TradePanel';

interface EditInventoryDialogProps {
  open: boolean;
  inventory: InventoryMap;
  onClose: () => void;
  onSetQuantity: (itemId: string, side: TradeSide, nextQty: number) => void;
  onClearAll: () => void;
}

export const EditInventoryDialog: React.FC<EditInventoryDialogProps> = ({
  open,
  inventory,
  onClose,
  onSetQuantity,
  onClearAll,
}) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const [categoryTab, setCategoryTab] = useState<'all' | GoodsCategory>('all');
  const [memberFilter, setMemberFilter] = useState<number | 'all'>('all');
  const [confirmingClear, setConfirmingClear] = useState(false);

  const filteredItems = GOODS_ITEMS.filter((item) => {
    if (categoryTab !== 'all' && item.category !== categoryTab) return false;
    if (memberFilter !== 'all' && item.memberId !== memberFilter) return false;
    return true;
  });

  let totalOffer = 0;
  let totalWant = 0;
  for (const item of GOODS_ITEMS) {
    const entry = inventory[item.id];
    if (entry) {
      totalOffer += entry.offer;
      totalWant += entry.want;
    }
  }

  const handleClose = () => {
    setConfirmingClear(false);
    onClose();
  };

  const renderStepper = (itemId: string, side: TradeSide, value: number) => {
    const colors = TRADE_COLORS[side];
    const labelJa = side === 'offer' ? '譲' : '求';
    const labelSub = side === 'offer' ? '出·Offer' : '求·Want';
    const active = value > 0;

    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1,
          py: 0.4,
          borderRadius: 2,
          border: '1px solid',
          borderColor: active ? colors.main : 'divider',
          bgcolor: active ? colors.light : 'grey.50',
          gap: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5, pl: 0.25 }}>
          <Typography
            sx={{
              fontWeight: 900,
              fontSize: '0.85rem',
              color: active ? colors.dark : 'text.primary',
            }}
          >
            {labelJa}
          </Typography>
          <Typography
            sx={{
              fontSize: '0.65rem',
              color: 'text.secondary',
              fontWeight: 500,
            }}
          >
            {labelSub}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
          <IconButton
            size="small"
            disabled={value <= 0}
            onClick={() => onSetQuantity(itemId, side, Math.max(0, value - 1))}
            aria-label={`${labelJa} -1`}
            sx={{
              width: 28,
              height: 28,
              bgcolor: '#FFFFFF',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { bgcolor: 'grey.100' },
            }}
          >
            <RemoveRoundedIcon sx={{ fontSize: 16 }} />
          </IconButton>

          <InputBase
            value={value}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, '');
              const parsed = raw === '' ? 0 : Math.min(99, parseInt(raw, 10));
              onSetQuantity(itemId, side, parsed);
            }}
            inputProps={{
              inputMode: 'numeric',
              style: {
                textAlign: 'center',
                fontWeight: 800,
                fontSize: '0.9rem',
                padding: '2px 0',
                width: 32,
                color: active ? colors.dark : '#1A2027',
              },
            }}
          />

          <IconButton
            size="small"
            onClick={() => onSetQuantity(itemId, side, Math.min(99, value + 1))}
            aria-label={`${labelJa} +1`}
            sx={{
              width: 28,
              height: 28,
              bgcolor: colors.main,
              color: '#FFFFFF',
              '&:hover': { bgcolor: colors.dark },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Box>
      </Box>
    );
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen={fullScreen}
      maxWidth="md"
      fullWidth
      scroll="paper"
    >
      <DialogTitle
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 900, fontSize: { xs: '1.05rem', sm: '1.2rem' }, lineHeight: 1.2 }}>
            在庫・希望数の設定
          </Typography>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 500 }}>
            设置出 / 求数量 · Edit Offer &amp; Want Quantities
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            size="small"
            label={`譲 ${totalOffer}`}
            sx={{
              fontWeight: 800,
              bgcolor: TRADE_COLORS.offer.light,
              color: TRADE_COLORS.offer.dark,
            }}
          />
          <Chip
            size="small"
            label={`求 ${totalWant}`}
            sx={{
              fontWeight: 800,
              bgcolor: TRADE_COLORS.want.light,
              color: TRADE_COLORS.want.dark,
            }}
          />
          <IconButton onClick={handleClose} size="small" aria-label="閉じる">
            <CloseRoundedIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      {/* Filter Bar */}
      <Box
        sx={{
          px: { xs: 1.5, sm: 3 },
          pt: 0.5,
          pb: 1.25,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Tabs
          value={categoryTab}
          onChange={(_, val) => setCategoryTab(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 40,
            mb: 1,
            '& .MuiTab-root': {
              minHeight: 40,
              py: 0.5,
              px: 1.5,
            },
          }}
        >
          <Tab
            value="all"
            label={
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.6 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.88rem' }}>すべて</Typography>
                <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>全部 · All</Typography>
              </Box>
            }
          />
          <Tab
            value="badge"
            label={
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.6 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.88rem' }}>缶バッジ</Typography>
                <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>吧唧 · Badge</Typography>
              </Box>
            }
          />
          <Tab
            value="card"
            label={
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.6 }}>
                <Typography sx={{ fontWeight: 800, fontSize: '0.88rem' }}>カード</Typography>
                <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>卡片 · Card</Typography>
              </Box>
            }
          />
        </Tabs>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 0.75,
          }}
        >
          <Chip
            size="small"
            label="全員 · 全部 · All"
            onClick={() => setMemberFilter('all')}
            color={memberFilter === 'all' ? 'primary' : 'default'}
            variant={memberFilter === 'all' ? 'filled' : 'outlined'}
            sx={{ fontWeight: 700 }}
          />
          {MEMBERS.map((m) => {
            const selected = memberFilter === m.id;
            return (
              <Chip
                key={m.id}
                size="small"
                onClick={() => setMemberFilter(selected ? 'all' : m.id)}
                icon={
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: m.color,
                      ml: '6px !important',
                    }}
                  />
                }
                label={`${m.jaShort} (${m.en})`}
                variant={selected ? 'filled' : 'outlined'}
                sx={{
                  fontWeight: 700,
                  ...(selected
                    ? {
                        bgcolor: 'text.primary',
                        color: '#FFFFFF',
                        '&:hover': { bgcolor: 'text.primary' },
                      }
                    : {
                        bgcolor: '#FFFFFF',
                      }),
                }}
              />
            );
          })}
        </Box>
      </Box>

      <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 }, bgcolor: 'background.default' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: 1.5,
          }}
        >
          {filteredItems.map((item) => {
            const entry = inventory[item.id] ?? { offer: 0, want: 0 };
            const hasAny = entry.offer > 0 || entry.want > 0;
            const catLabel = CATEGORY_LABELS[item.category];

            return (
              <Box
                key={item.id}
                sx={{
                  p: 1.25,
                  borderRadius: 2.5,
                  bgcolor: '#FFFFFF',
                  border: '1px solid',
                  borderColor: hasAny ? 'primary.light' : 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                  <Box
                    sx={{
                      width: 58,
                      height: 58,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'grey.200',
                      borderTop: `3px solid ${item.member.color}`,
                      p: 0.4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      bgcolor: '#FFFFFF',
                    }}
                  >
                    <Box
                      component="img"
                      src={item.image}
                      alt={item.member.ja}
                      loading="lazy"
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      noWrap
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.92rem',
                        lineHeight: 1.25,
                      }}
                    >
                      {item.member.ja}
                    </Typography>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: '0.7rem',
                        color: 'text.secondary',
                        lineHeight: 1.25,
                      }}
                    >
                      {item.member.zh} · {item.member.en}
                    </Typography>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'text.secondary',
                        mt: 0.35,
                      }}
                    >
                      {catLabel.ja}
                      {item.variantLabel
                        ? ` (${item.variantLabel.ja} · ${item.variantLabel.zh} · ${item.variantLabel.en})`
                        : ` (${catLabel.zh} · ${catLabel.en})`}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                  {renderStepper(item.id, 'offer', entry.offer)}
                  {renderStepper(item.id, 'want', entry.want)}
                </Box>
              </Box>
            );
          })}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        {!confirmingClear ? (
          <Button
            color="error"
            variant="text"
            size="small"
            disabled={totalOffer === 0 && totalWant === 0}
            startIcon={<DeleteSweepRoundedIcon />}
            onClick={() => setConfirmingClear(true)}
          >
            すべてクリア · 清空 · Clear
          </Button>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              color="error"
              variant="contained"
              size="small"
              onClick={() => {
                onClearAll();
                setConfirmingClear(false);
              }}
            >
              本当にクリア · 确认清空 · Confirm
            </Button>
            <Button
              color="inherit"
              size="small"
              onClick={() => setConfirmingClear(false)}
            >
              キャンセル · 取消
            </Button>
          </Box>
        )}

        <Button
          variant="contained"
          startIcon={<CheckRoundedIcon />}
          onClick={handleClose}
          sx={{ px: 2.5 }}
        >
          完了 · 完成 · Done
        </Button>
      </DialogActions>
    </Dialog>
  );
};
