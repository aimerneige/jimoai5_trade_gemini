export type GoodsCategory = 'badge' | 'card';

export type BadgeVariant = 1 | 2 | 3;

export interface MemberInfo {
  id: number;
  ja: string;
  jaShort: string;
  zh: string;
  en: string;
  color: string;
}

export interface GoodsItem {
  id: string;
  category: GoodsCategory;
  memberId: number;
  member: MemberInfo;
  variant?: BadgeVariant;
  variantLabel?: {
    ja: string;
    zh: string;
    en: string;
  };
  image: string;
}

export interface TradeQty {
  offer: number;
  want: number;
}

export type InventoryMap = Record<string, TradeQty>;

export const MEMBERS: MemberInfo[] = [
  { id: 1, ja: '高海 千歌', jaShort: '千歌', zh: '高海千歌', en: 'Chika', color: '#F08300' },
  { id: 2, ja: '桜内 梨子', jaShort: '梨子', zh: '樱内梨子', en: 'Riko', color: '#E97B96' },
  { id: 3, ja: '松浦 果南', jaShort: '果南', zh: '松浦果南', en: 'Kanan', color: '#13B58C' },
  { id: 4, ja: '黒澤 ダイヤ', jaShort: 'ダイヤ', zh: '黑泽黛雅', en: 'Dia', color: '#E53935' },
  { id: 5, ja: '渡辺 曜', jaShort: '曜', zh: '渡边曜', en: 'You', color: '#29B6F6' },
  { id: 6, ja: '津島 善子', jaShort: '善子', zh: '津岛善子', en: 'Yoshiko', color: '#6E7B8B' },
  { id: 7, ja: '国木田 花丸', jaShort: '花丸', zh: '国木田花丸', en: 'Hanamaru', color: '#D4A800' },
  { id: 8, ja: '小原 鞠莉', jaShort: '鞠莉', zh: '小原鞠莉', en: 'Mari', color: '#9C27B0' },
  { id: 9, ja: '黒澤 ルビィ', jaShort: 'ルビィ', zh: '黑泽露比', en: 'Ruby', color: '#EC407A' },
];

export const BADGE_VARIANTS: Record<BadgeVariant, { ja: string; zh: string; en: string }> = {
  1: { ja: 'アイコン', zh: '图标款', en: 'Icon' },
  2: { ja: 'リボン', zh: '丝带款', en: 'Ribbon' },
  3: { ja: 'お名前', zh: '名字款', en: 'Name' },
};

export const CATEGORY_LABELS: Record<GoodsCategory, { ja: string; zh: string; en: string }> = {
  badge: { ja: '缶バッジ', zh: '吧唧', en: 'Can Badge' },
  card: { ja: 'カード', zh: '卡片', en: 'Card' },
};

export const GOODS_ITEMS: GoodsItem[] = [
  ...MEMBERS.flatMap((member) =>
    ([1, 2, 3] as BadgeVariant[]).map((variant) => ({
      id: `badge-${member.id}-${variant}`,
      category: 'badge' as const,
      memberId: member.id,
      member,
      variant,
      variantLabel: BADGE_VARIANTS[variant],
      image: `./goods_images/badge/${member.id}_${variant}.jpg`,
    }))
  ),
  ...MEMBERS.map((member) => ({
    id: `card-${member.id}`,
    category: 'card' as const,
    memberId: member.id,
    member,
    image: `./goods_images/card/${member.id}.jpg`,
  })),
];

export const GOODS_BY_ID: Record<string, GoodsItem> = Object.fromEntries(
  GOODS_ITEMS.map((item) => [item.id, item])
);

export const INITIAL_SAMPLE_INVENTORY: InventoryMap = {
  'badge-1-1': { offer: 2, want: 0 },
  'badge-3-2': { offer: 1, want: 0 },
  'badge-7-3': { offer: 1, want: 0 },
  'card-4': { offer: 1, want: 0 },
  'card-8': { offer: 2, want: 0 },
  'badge-2-1': { offer: 0, want: 1 },
  'badge-5-2': { offer: 0, want: 2 },
  'badge-6-1': { offer: 0, want: 1 },
  'card-5': { offer: 0, want: 1 },
  'card-9': { offer: 0, want: 1 },
};
