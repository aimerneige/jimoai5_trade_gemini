import React, { useEffect, useMemo, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  IconButton,
  Snackbar,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import EditNoteRoundedIcon from '@mui/icons-material/EditNoteRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import LockOpenRoundedIcon from '@mui/icons-material/LockOpenRounded';
import ViewColumnRoundedIcon from '@mui/icons-material/ViewColumnRounded';
import FilterCenterFocusRoundedIcon from '@mui/icons-material/FilterCenterFocusRounded';
import FullscreenRoundedIcon from '@mui/icons-material/FullscreenRounded';
import FullscreenExitRoundedIcon from '@mui/icons-material/FullscreenExitRounded';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import {
  GOODS_ITEMS,
  GoodsCategory,
  GoodsItem,
  INITIAL_SAMPLE_INVENTORY,
  InventoryMap,
} from './data/goods';
import { DisplayEntry, TradePanel, TradeSide } from './components/TradePanel';
import { EditInventoryDialog } from './components/EditInventoryDialog';
import { TRADE_COLORS } from './theme';

const INVENTORY_STORAGE_KEY = 'jimoai5_trade_inventory_v1';
const PREFS_STORAGE_KEY = 'jimoai5_trade_prefs_v1';

interface ViewPrefs {
  wantOnly: boolean;
  categoryFilter: 'all' | GoodsCategory;
  locked: boolean;
}

interface UndoAction {
  itemId: string;
  side: TradeSide;
  prevQty: number;
  messageJa: string;
  messageSub: string;
}

function loadInventory(): InventoryMap {
  try {
    const saved = localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed as InventoryMap;
      }
    }
  } catch {
    // Ignore storage read failure and fallback to initial sample
  }
  return INITIAL_SAMPLE_INVENTORY;
}

function loadPrefs(): ViewPrefs {
  try {
    const saved = localStorage.getItem(PREFS_STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      return {
        wantOnly: Boolean(parsed?.wantOnly),
        categoryFilter:
          parsed?.categoryFilter === 'badge' || parsed?.categoryFilter === 'card'
            ? parsed.categoryFilter
            : 'all',
        locked: Boolean(parsed?.locked),
      };
    }
  } catch {
    // Ignore storage read failure
  }
  return { wantOnly: false, categoryFilter: 'all', locked: false };
}

export const App: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryMap>(loadInventory);
  const [prefs, setPrefs] = useState<ViewPrefs>(loadPrefs);
  const [editorOpen, setEditorOpen] = useState(false);
  const [undoStack, setUndoStack] = useState<UndoAction[]>([]);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [lockNoticeOpen, setLockNoticeOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
    } catch {
      // Ignore storage quota errors
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const { offerEntries, wantEntries } = useMemo(() => {
    const offer: DisplayEntry[] = [];
    const want: DisplayEntry[] = [];

    for (const item of GOODS_ITEMS) {
      if (prefs.categoryFilter !== 'all' && item.category !== prefs.categoryFilter) {
        continue;
      }
      const entry = inventory[item.id];
      if (!entry) continue;
      if (entry.offer > 0) {
        offer.push({ item, qty: entry.offer });
      }
      if (entry.want > 0) {
        want.push({ item, qty: entry.want });
      }
    }

    return { offerEntries: offer, wantEntries: want };
  }, [inventory, prefs.categoryFilter]);

  const handleSetQuantity = (itemId: string, side: TradeSide, nextQty: number) => {
    setInventory((prev) => {
      const current = prev[itemId] ?? { offer: 0, want: 0 };
      const updated = {
        ...current,
        [side]: Math.max(0, Math.min(99, nextQty)),
      };
      const nextMap = { ...prev };
      if (updated.offer === 0 && updated.want === 0) {
        delete nextMap[itemId];
      } else {
        nextMap[itemId] = updated;
      }
      return nextMap;
    });
  };

  const handleClearAll = () => {
    setInventory({});
    setUndoStack([]);
    setSnackbarOpen(false);
  };

  const handleQuickDecrement = (item: GoodsItem, side: TradeSide) => {
    const current = inventory[item.id]?.[side] ?? 0;
    if (current <= 0) return;

    const nextQty = current - 1;
    handleSetQuantity(item.id, side, nextQty);

    const sideJa = side === 'offer' ? '譲' : '求';
    const sideZh = side === 'offer' ? '出' : '求';
    const variantSuffix = item.variantLabel ? ` (${item.variantLabel.ja})` : '';

    setUndoStack((prev) => [
      ...prev.slice(-19),
      {
        itemId: item.id,
        side,
        prevQty: current,
        messageJa: `【${sideJa}】${item.member.ja}${variantSuffix} を更新しました（残り ${nextQty}）`,
        messageSub: `已更新「${sideZh}」库存 -1（剩余 ${nextQty}）· Stock updated`,
      },
    ]);
    setSnackbarOpen(true);
  };

  const handleUndo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      handleSetQuantity(last.itemId, last.side, last.prevQty);
      const rest = prev.slice(0, -1);
      if (rest.length === 0) {
        setSnackbarOpen(false);
      }
      return rest;
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const latestUndo = undoStack[undoStack.length - 1];

  return (
    <Box
      sx={{
        height: '100dvh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        bgcolor: 'background.default',
      }}
    >
      {/* Top Bar */}
      <AppBar
        position="static"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: '#FFFFFF',
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Toolbar
          variant="dense"
          sx={{
            minHeight: { xs: 54, sm: 60 },
            px: { xs: 1.25, sm: 2.5 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          {/* Left: Title + Category Filter */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2.5 }, minWidth: 0 }}>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '0.95rem', sm: '1.1rem' },
                  lineHeight: 1.15,
                  color: 'text.primary',
                }}
              >
                グッズ交換ボード
              </Typography>
              <Typography
                noWrap
                sx={{
                  fontSize: { xs: '0.64rem', sm: '0.72rem' },
                  color: 'text.secondary',
                  fontWeight: 500,
                  lineHeight: 1.2,
                }}
              >
                谷子交换展示 · Goods Trade Board
              </Typography>
            </Box>

            <ToggleButtonGroup
              size="small"
              exclusive
              value={prefs.categoryFilter}
              onChange={(_, val) => {
                if (val !== null) {
                  setPrefs((p) => ({ ...p, categoryFilter: val }));
                }
              }}
              sx={{
                display: { xs: 'none', md: 'inline-flex' },
                '& .MuiToggleButton-root': {
                  py: 0.4,
                  px: 1.25,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                },
              }}
            >
              <ToggleButton value="all">すべて · 全部 · All</ToggleButton>
              <ToggleButton value="badge">缶バッジ · 吧唧 · Badge</ToggleButton>
              <ToggleButton value="card">カード · 卡片 · Card</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Right: Display Mode, Lock, Edit, Fullscreen */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.75, sm: 1 }, flexShrink: 0 }}>
            {/* Split vs Want-Only Toggle */}
            <Button
              variant={prefs.wantOnly ? 'contained' : 'outlined'}
              size="small"
              onClick={() => setPrefs((p) => ({ ...p, wantOnly: !p.wantOnly }))}
              startIcon={
                prefs.wantOnly ? (
                  <ViewColumnRoundedIcon fontSize="small" />
                ) : (
                  <FilterCenterFocusRoundedIcon fontSize="small" />
                )
              }
              sx={{
                px: { xs: 1, sm: 1.5 },
                py: 0.55,
                ...(prefs.wantOnly
                  ? {
                      bgcolor: TRADE_COLORS.want.main,
                      '&:hover': { bgcolor: TRADE_COLORS.want.dark },
                    }
                  : {
                      borderColor: 'divider',
                      color: 'text.primary',
                    }),
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1 }}>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: '0.76rem', sm: '0.82rem' }, lineHeight: 1.15 }}>
                  {prefs.wantOnly ? '譲・求 表示へ' : '求のみ表示'}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.6rem',
                    opacity: prefs.wantOnly ? 0.9 : 0.75,
                    lineHeight: 1.1,
                    display: { xs: 'none', sm: 'block' },
                  }}
                >
                  {prefs.wantOnly ? '显示出+求 · Show Both' : '仅展示求 · Want Only'}
                </Typography>
              </Box>
            </Button>

            {/* Accidental Touch Lock */}
            <Tooltip
              title={
                prefs.locked
                  ? 'ロック解除（タップ更新を有効化）· 解锁点击更新 · Unlock tap update'
                  : '画面ロック（誤タップ防止）· 锁定防误触 · Lock screen'
              }
            >
              <IconButton
                size="small"
                onClick={() => setPrefs((p) => ({ ...p, locked: !p.locked }))}
                sx={{
                  border: '1px solid',
                  borderColor: prefs.locked ? 'warning.main' : 'divider',
                  bgcolor: prefs.locked ? 'warning.light' : 'transparent',
                  color: prefs.locked ? 'warning.dark' : 'text.secondary',
                  borderRadius: 2,
                  p: 0.75,
                }}
              >
                {prefs.locked ? <LockRoundedIcon fontSize="small" /> : <LockOpenRoundedIcon fontSize="small" />}
              </IconButton>
            </Tooltip>

            {/* Edit Inventory Button */}
            <Button
              variant="contained"
              size="small"
              startIcon={<EditNoteRoundedIcon />}
              onClick={() => setEditorOpen(true)}
              sx={{
                px: { xs: 1.1, sm: 1.75 },
                py: 0.55,
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <Typography sx={{ fontWeight: 800, fontSize: { xs: '0.76rem', sm: '0.82rem' }, lineHeight: 1.15 }}>
                  在庫設定
                </Typography>
                <Typography
                  sx={{
                    fontSize: '0.6rem',
                    opacity: 0.9,
                    lineHeight: 1.1,
                    display: { xs: 'none', sm: 'block' },
                  }}
                >
                  设置数量 · Edit
                </Typography>
              </Box>
            </Button>

            {/* Fullscreen Button */}
            {typeof document !== 'undefined' && document.fullscreenEnabled && (
              <Tooltip title="全画面表示 · 全屏 · Fullscreen">
                <IconButton
                  size="small"
                  onClick={toggleFullscreen}
                  sx={{
                    display: { xs: 'none', sm: 'inline-flex' },
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 0.75,
                  }}
                >
                  {isFullscreen ? (
                    <FullscreenExitRoundedIcon fontSize="small" />
                  ) : (
                    <FullscreenRoundedIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Split Display Board */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: prefs.wantOnly ? '1fr' : '1fr 1fr',
          overflow: 'hidden',
        }}
      >
        {!prefs.wantOnly && (
          <Box
            sx={{
              minHeight: 0,
              minWidth: 0,
              borderRight: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
            }}
          >
            <TradePanel
              side="offer"
              entries={offerEntries}
              locked={prefs.locked}
              onDecrement={handleQuickDecrement}
              onLockedTap={() => setLockNoticeOpen(true)}
              onOpenEditor={() => setEditorOpen(true)}
            />
          </Box>
        )}

        <Box sx={{ minHeight: 0, minWidth: 0, overflow: 'hidden' }}>
          <TradePanel
            side="want"
            entries={wantEntries}
            locked={prefs.locked}
            expanded={prefs.wantOnly}
            onDecrement={handleQuickDecrement}
            onLockedTap={() => setLockNoticeOpen(true)}
            onOpenEditor={() => setEditorOpen(true)}
          />
        </Box>
      </Box>

      {/* Edit Quantities Modal */}
      <EditInventoryDialog
        open={editorOpen}
        inventory={inventory}
        onClose={() => setEditorOpen(false)}
        onSetQuantity={handleSetQuantity}
        onClearAll={handleClearAll}
      />

      {/* Quick Trade Inventory Update Snackbar with Undo */}
      <Snackbar
        open={snackbarOpen && Boolean(latestUndo)}
        autoHideDuration={4500}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setSnackbarOpen(false);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        message={
          latestUndo ? (
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '0.86rem', lineHeight: 1.3 }}>
                {latestUndo.messageJa}
              </Typography>
              <Typography sx={{ fontSize: '0.72rem', opacity: 0.85, lineHeight: 1.25 }}>
                {latestUndo.messageSub}
              </Typography>
            </Box>
          ) : null
        }
        action={
          <Button
            color="info"
            size="small"
            startIcon={<UndoRoundedIcon fontSize="small" />}
            onClick={handleUndo}
            sx={{ fontWeight: 800, color: '#81D4FA' }}
          >
            元に戻す · 撤销 · Undo
          </Button>
        }
      />

      {/* Locked Mode Notice Snackbar */}
      <Snackbar
        open={lockNoticeOpen}
        autoHideDuration={2500}
        onClose={() => setLockNoticeOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        message={
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '0.85rem' }}>
              画面ロック中です（右上の鍵アイコンで解除）
            </Typography>
            <Typography sx={{ fontSize: '0.72rem', opacity: 0.85 }}>
              当前已锁定防误触，点击右上角锁图标可解锁 · Screen is locked
            </Typography>
          </Box>
        }
      />
    </Box>
  );
};

export default App;
