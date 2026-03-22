import type { CommissionTemplateType, MilestoneTemplate } from '../types';

export interface CommissionTemplate {
  type: CommissionTemplateType;
  label: string;
  icon: string;
  defaultMetadata: Record<string, any>;
  milestones: MilestoneTemplate[];
}

const DEFAULT_METADATA: Record<string, any> = {
  client_contact: '',
  reference_urls: [],
  revision_limit: 3,
  revision_count: 0,
  payment_method: '',
  notes: '',
};

export const COMMISSION_TEMPLATES: CommissionTemplate[] = [
  {
    type: 'illustration',
    label: 'イラスト依頼',
    icon: '🎨',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: 'ラフ提出', offset_days: -20, priority: 'high', is_simple: true },
      { label: '線画完成', offset_days: -12, priority: 'high', is_simple: true },
      { label: '着彩完成', offset_days: -7, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -4, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
      { label: '依頼内容の整理・資料収集', offset_days: -25, priority: 'medium', is_simple: false },
      { label: 'ラフ修正対応', offset_days: -17, priority: 'medium', is_simple: false },
      { label: '線画確認待ち', offset_days: -10, priority: 'low', is_simple: false },
      { label: '修正バッファ', offset_days: -2, priority: 'medium', is_simple: false },
    ],
  },
  {
    type: 'video',
    label: '動画制作依頼',
    icon: '🎬',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: '絵コンテ/構成案提出', offset_days: -28, priority: 'high', is_simple: true },
      { label: '素材制作完了', offset_days: -14, priority: 'high', is_simple: true },
      { label: '初稿レンダリング提出', offset_days: -7, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -3, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
      { label: '依頼内容の整理・参考資料収集', offset_days: -35, priority: 'medium', is_simple: false },
      { label: '使用楽曲/音源の受領', offset_days: -30, priority: 'high', is_simple: false },
      { label: '構成修正対応', offset_days: -24, priority: 'medium', is_simple: false },
      { label: 'モーション/アニメーション作業', offset_days: -18, priority: 'medium', is_simple: false },
      { label: '修正バッファ', offset_days: -2, priority: 'medium', is_simple: false },
    ],
  },
  {
    type: 'music',
    label: '音楽制作依頼',
    icon: '🎵',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: 'デモ/ラフミックス提出', offset_days: -21, priority: 'high', is_simple: true },
      { label: 'アレンジ確定', offset_days: -14, priority: 'high', is_simple: true },
      { label: 'ミックス・マスタリング完了', offset_days: -5, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -3, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
      { label: '依頼内容の整理・参考曲収集', offset_days: -28, priority: 'medium', is_simple: false },
      { label: '歌詞/メロディ受領', offset_days: -25, priority: 'high', is_simple: false },
      { label: 'デモ修正対応', offset_days: -17, priority: 'medium', is_simple: false },
      { label: '修正バッファ', offset_days: -2, priority: 'medium', is_simple: false },
    ],
  },
  {
    type: 'live2d',
    label: 'Live2D依頼',
    icon: '✨',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: 'パーツ分けイラスト確認', offset_days: -25, priority: 'high', is_simple: true },
      { label: 'モデリング初稿提出', offset_days: -14, priority: 'high', is_simple: true },
      { label: '物理演算・表情調整完了', offset_days: -7, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -3, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
      { label: '依頼内容の整理・キャラ設定資料', offset_days: -30, priority: 'medium', is_simple: false },
      { label: 'パーツ分け修正指示', offset_days: -21, priority: 'medium', is_simple: false },
      { label: '動作テスト（OBS/VTube Studio）', offset_days: -5, priority: 'medium', is_simple: false },
      { label: '修正バッファ', offset_days: -2, priority: 'medium', is_simple: false },
    ],
  },
  {
    type: 'novel',
    label: '小説執筆依頼',
    icon: '📖',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: 'プロット/構成案提出', offset_days: -28, priority: 'high', is_simple: true },
      { label: '初稿完成', offset_days: -14, priority: 'high', is_simple: true },
      { label: '推敲・校正完了', offset_days: -7, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -3, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
      { label: '依頼内容の整理・世界観/設定資料', offset_days: -35, priority: 'medium', is_simple: false },
      { label: 'キャラクター設定確認', offset_days: -30, priority: 'medium', is_simple: false },
      { label: 'プロット修正対応', offset_days: -24, priority: 'medium', is_simple: false },
      { label: '初稿確認待ち', offset_days: -10, priority: 'low', is_simple: false },
      { label: '修正バッファ', offset_days: -2, priority: 'medium', is_simple: false },
    ],
  },
  {
    type: 'general',
    label: '汎用依頼',
    icon: '📋',
    defaultMetadata: { ...DEFAULT_METADATA },
    milestones: [
      { label: '初稿提出', offset_days: -14, priority: 'high', is_simple: true },
      { label: '最終確認提出', offset_days: -5, priority: 'medium', is_simple: true },
      { label: '納品', offset_days: 0, priority: 'high', is_simple: true },
    ],
  },
];
