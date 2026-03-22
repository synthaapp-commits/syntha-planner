import type { EventTemplateType, MilestoneTemplate, ChecklistTemplate } from '../types';

export interface EventTemplate {
  type: EventTemplateType;
  label: string;
  icon: string;
  description: string;
  defaultMetadata: Record<string, any>;
  milestones: MilestoneTemplate[];
  checklist: ChecklistTemplate[];
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  // ─── コミックマーケット ───
  {
    type: 'comiket',
    label: 'コミックマーケット',
    icon: '📚',
    description: '夏冬年2回の最大即売会',
    defaultMetadata: {
      venue: '東京ビッグサイト',
      space_number: '',
      circle_name: '',
      day: '',
      genre_code: '',
      printing_company: '',
      is_summer: false,
    },
    milestones: [
      // simple milestones
      { label: 'サークル申込', offset_days: -120, priority: 'high', is_simple: true },
      { label: 'サークルカット提出', offset_days: -110, priority: 'high', is_simple: true },
      { label: '当落確認', offset_days: -75, priority: 'medium', is_simple: true },
      { label: '原稿完成', offset_days: -21, priority: 'high', is_simple: true },
      { label: '入稿〆切', offset_days: -14, priority: 'high', is_simple: true },
      { label: 'お品書き作成・告知', offset_days: -7, priority: 'medium', is_simple: true },
      { label: '搬入準備', offset_days: -3, priority: 'high', is_simple: true },
      { label: '当日', offset_days: 0, priority: 'high', is_simple: true },
      // detailed milestones
      { label: '申込書セット入手', offset_days: -130, priority: 'medium', is_simple: false },
      { label: 'ジャンルコード確認', offset_days: -125, priority: 'low', is_simple: false },
      { label: '頒布物の企画確定', offset_days: -90, priority: 'high', is_simple: false },
      { label: '印刷所選定・見積もり', offset_days: -45, priority: 'medium', is_simple: false },
      { label: '原稿制作開始', offset_days: -60, priority: 'medium', is_simple: false },
      { label: '表紙入稿（早割）', offset_days: -30, priority: 'medium', is_simple: false },
      { label: 'スペースレイアウト検討', offset_days: -10, priority: 'low', is_simple: false },
      { label: '値札・POP作成', offset_days: -7, priority: 'medium', is_simple: false },
      { label: '売り子さんへの連絡', offset_days: -5, priority: 'medium', is_simple: false },
      { label: '見本誌提出用シール記入', offset_days: -2, priority: 'medium', is_simple: false },
      { label: '搬出・片付け', offset_days: 1, priority: 'medium', is_simple: false },
      { label: '売上集計・在庫確認', offset_days: 2, priority: 'low', is_simple: false },
      { label: 'お礼投稿・反省メモ', offset_days: 3, priority: 'low', is_simple: false },
    ],
    checklist: [
      // before - simple
      { label: 'サークル参加証', category: 'before', is_simple: true },
      { label: '頒布物', category: 'before', is_simple: true },
      { label: '見本誌＋提出用シール', category: 'before', is_simple: true },
      { label: 'お品書き・値札', category: 'before', is_simple: true },
      { label: 'お釣り', category: 'before', is_simple: true },
      { label: '敷き布', category: 'before', is_simple: true },
      // before - detailed
      { label: 'ポスター', category: 'before', is_simple: false },
      { label: '名刺・ショップカード', category: 'before', is_simple: false },
      { label: 'QRコードスタンド', category: 'before', is_simple: false },
      { label: 'ディスプレイスタンド', category: 'before', is_simple: false },
      { label: 'ビニール袋（雨天用）', category: 'before', is_simple: false },
      { label: '養生テープ・布テープ', category: 'before', is_simple: false },
      { label: 'ハサミ（ケース付き推奨）', category: 'before', is_simple: false },
      { label: '段ボールカッター', category: 'before', is_simple: false },
      { label: 'ゴミ袋', category: 'before', is_simple: false },
      { label: 'モバイルバッテリー', category: 'before', is_simple: false },
      { label: '筆記用具', category: 'before', is_simple: false },
      // day - simple
      { label: 'サークル参加証', category: 'day', is_simple: true },
      { label: '頒布物（手搬入の場合）', category: 'day', is_simple: true },
      { label: 'お釣り', category: 'day', is_simple: true },
      { label: 'スマホ＋充電器', category: 'day', is_simple: true },
      { label: '飲み物・軽食', category: 'day', is_simple: true },
      { label: '身分証明書', category: 'day', is_simple: true },
      // day - detailed
      { label: '折りたたみ傘', category: 'day', is_simple: false },
      { label: '常備薬', category: 'day', is_simple: false },
      { label: '交通系ICカード', category: 'day', is_simple: false },
      // day - summer
      { label: '帽子・日焼け止め', category: 'day', is_simple: true, condition: 'is_summer' },
      { label: '冷感グッズ・扇子・携帯扇風機', category: 'day', is_simple: true, condition: 'is_summer' },
      { label: '塩飴・経口補水液', category: 'day', is_simple: true, condition: 'is_summer' },
      // day - winter
      { label: '防寒着・カイロ', category: 'day', is_simple: true, condition: '!is_summer' },
      { label: 'ネックウォーマー・手袋', category: 'day', is_simple: true, condition: '!is_summer' },
      // after - simple
      { label: '売上集計', category: 'after', is_simple: true },
      { label: '在庫確認・記録', category: 'after', is_simple: true },
      { label: 'お礼ツイート/投稿', category: 'after', is_simple: true },
      { label: '反省メモ', category: 'after', is_simple: true },
      { label: '宅配搬出の手配（必要な場合）', category: 'after', is_simple: true },
    ],
  },

  // ─── コミティア ───
  {
    type: 'comitia',
    label: 'コミティア',
    icon: '✏️',
    description: 'オリジナル作品の即売会',
    defaultMetadata: {
      venue: '東京ビッグサイト',
      space_number: '',
      circle_name: '',
      genre: '',
      comitia_number: '',
      is_first_time: false,
      previous_leftover_count: 0,
    },
    milestones: [
      // simple milestones
      { label: 'サークル申込', offset_days: -60, priority: 'high', is_simple: true },
      { label: '頒布物の企画確定', offset_days: -45, priority: 'high', is_simple: true },
      { label: '原稿完成・入稿', offset_days: -14, priority: 'high', is_simple: true },
      { label: 'お品書き作成・SNS告知', offset_days: -5, priority: 'medium', is_simple: true },
      { label: '搬入準備', offset_days: -2, priority: 'high', is_simple: true },
      { label: '当日', offset_days: 0, priority: 'high', is_simple: true },
      // detailed milestones
      { label: 'サークルカット作成', offset_days: -65, priority: 'medium', is_simple: false },
      { label: 'ジャンル選択（※オリジナルのみ）', offset_days: -62, priority: 'low', is_simple: false },
      { label: '前回在庫の確認・棚卸し', offset_days: -50, priority: 'medium', is_simple: false },
      { label: '印刷所選定・見積もり', offset_days: -30, priority: 'medium', is_simple: false },
      { label: '原稿制作開始', offset_days: -35, priority: 'medium', is_simple: false },
      { label: 'スペースレイアウト検討', offset_days: -7, priority: 'low', is_simple: false },
      { label: '値札・POP作成', offset_days: -5, priority: 'medium', is_simple: false },
      { label: '見本誌コーナー提出準備（任意）', offset_days: -2, priority: 'low', is_simple: false },
      { label: '搬出・片付け', offset_days: 1, priority: 'medium', is_simple: false },
      { label: '売上集計・在庫確認', offset_days: 2, priority: 'low', is_simple: false },
      { label: 'お礼投稿・反省メモ', offset_days: 3, priority: 'low', is_simple: false },
    ],
    checklist: [
      // before - simple
      { label: 'サークル通行証', category: 'before', is_simple: true },
      { label: '頒布物（新刊＋既刊在庫）', category: 'before', is_simple: true },
      { label: 'お品書き・値札', category: 'before', is_simple: true },
      { label: 'お釣り', category: 'before', is_simple: true },
      { label: '敷き布', category: 'before', is_simple: true },
      // before - detailed
      { label: 'ポスター・POP', category: 'before', is_simple: false },
      { label: '名刺・ショップカード', category: 'before', is_simple: false },
      { label: 'QRコードスタンド', category: 'before', is_simple: false },
      { label: 'ディスプレイスタンド', category: 'before', is_simple: false },
      { label: 'テープ類・ハサミ', category: 'before', is_simple: false },
      { label: 'ゴミ袋', category: 'before', is_simple: false },
      { label: 'モバイルバッテリー', category: 'before', is_simple: false },
      { label: '見本誌コーナー提出用シール（任意）', category: 'before', is_simple: false },
      // day - simple
      { label: 'サークル通行証', category: 'day', is_simple: true },
      { label: '頒布物（手搬入の場合）', category: 'day', is_simple: true },
      { label: 'お釣り', category: 'day', is_simple: true },
      { label: 'スマホ＋充電器', category: 'day', is_simple: true },
      { label: '飲み物・軽食', category: 'day', is_simple: true },
      { label: '身分証明書', category: 'day', is_simple: true },
      // day - detailed
      { label: '筆記用具', category: 'day', is_simple: false },
      { label: '折りたたみ傘', category: 'day', is_simple: false },
      { label: '常備薬', category: 'day', is_simple: false },
      { label: '交通系ICカード', category: 'day', is_simple: false },
      // after - simple
      { label: '売上集計', category: 'after', is_simple: true },
      { label: '在庫確認・次回持ち越し数記録', category: 'after', is_simple: true },
      { label: 'お礼投稿', category: 'after', is_simple: true },
      { label: '反省メモ', category: 'after', is_simple: true },
    ],
  },

  // ─── ボーマス ───
  {
    type: 'vomas',
    label: 'ボーマス',
    icon: '🎤',
    description: 'ボーカロイドオンリー即売会',
    defaultMetadata: {
      venue: '',
      space_number: '',
      circle_name: '',
      vomas_number: '',
      is_super_vomas: false,
      tracks: [],
      collaborators: {
        illustrator: '',
        movie_creator: '',
        mixing_engineer: '',
      },
      cd_format: 'press',
      press_company: '',
      booth_url: '',
      previous_leftover_count: 0,
    },
    milestones: [
      // simple milestones
      { label: 'サークル申込', offset_days: -60, priority: 'high', is_simple: true },
      { label: '収録曲の選定・企画確定', offset_days: -50, priority: 'high', is_simple: true },
      { label: '楽曲制作完了', offset_days: -28, priority: 'high', is_simple: true },
      { label: 'ミックス・マスタリング完了', offset_days: -21, priority: 'high', is_simple: true },
      { label: 'CDプレス/手焼き入稿', offset_days: -14, priority: 'high', is_simple: true },
      { label: 'お品書き作成・SNS告知', offset_days: -5, priority: 'medium', is_simple: true },
      { label: '当日', offset_days: 0, priority: 'high', is_simple: true },
      // detailed milestones
      { label: 'サークルカット作成', offset_days: -65, priority: 'medium', is_simple: false },
      { label: 'コンピ参加の場合：主催に参加表明', offset_days: -55, priority: 'medium', is_simple: false },
      { label: 'イラストレーターへジャケット依頼', offset_days: -45, priority: 'medium', is_simple: false },
      { label: '動画師へMV依頼（ニコ動投稿用）', offset_days: -40, priority: 'medium', is_simple: false },
      { label: 'ジャケットデータ受領', offset_days: -18, priority: 'high', is_simple: false },
      { label: 'CDジャケット印刷データ入稿', offset_days: -14, priority: 'high', is_simple: false },
      { label: 'XFD（クロスフェードデモ）動画作成', offset_days: -7, priority: 'medium', is_simple: false },
      { label: '先行試聴音源の公開', offset_days: -5, priority: 'medium', is_simple: false },
      { label: 'ニコ動/YouTube投稿（新曲告知）', offset_days: -3, priority: 'medium', is_simple: false },
      { label: '前回在庫の確認', offset_days: -10, priority: 'low', is_simple: false },
      { label: '搬入準備', offset_days: -2, priority: 'high', is_simple: false },
      { label: '搬出・片付け', offset_days: 1, priority: 'medium', is_simple: false },
      { label: '売上集計', offset_days: 2, priority: 'low', is_simple: false },
      { label: 'お礼投稿', offset_days: 3, priority: 'low', is_simple: false },
      { label: 'BOOTH等で通販開始', offset_days: 7, priority: 'medium', is_simple: false },
    ],
    checklist: [
      // before - simple
      { label: 'サークル参加証', category: 'before', is_simple: true },
      { label: '頒布物（CD・グッズ）', category: 'before', is_simple: true },
      { label: 'お品書き・値札', category: 'before', is_simple: true },
      { label: 'お釣り', category: 'before', is_simple: true },
      { label: '敷き布', category: 'before', is_simple: true },
      // before - detailed
      { label: '試聴用機材（ヘッドホン/タブレット）', category: 'before', is_simple: false },
      { label: '名刺（交換・配布用に多めに）', category: 'before', is_simple: false },
      { label: 'ポスター・POP', category: 'before', is_simple: false },
      { label: 'QRコードスタンド（ニコ動/YouTube/BOOTH）', category: 'before', is_simple: false },
      { label: 'ディスプレイスタンド（CD立てかけ用）', category: 'before', is_simple: false },
      { label: 'テープ類・ハサミ', category: 'before', is_simple: false },
      { label: 'ゴミ袋', category: 'before', is_simple: false },
      { label: 'モバイルバッテリー', category: 'before', is_simple: false },
      // day - simple
      { label: 'サークル参加証', category: 'day', is_simple: true },
      { label: '頒布物（手搬入の場合）', category: 'day', is_simple: true },
      { label: 'お釣り', category: 'day', is_simple: true },
      { label: 'スマホ＋充電器', category: 'day', is_simple: true },
      { label: '飲み物・軽食', category: 'day', is_simple: true },
      { label: '身分証明書', category: 'day', is_simple: true },
      // day - detailed
      { label: '筆記用具', category: 'day', is_simple: false },
      { label: '折りたたみ傘', category: 'day', is_simple: false },
      { label: '名札（ハンドルネーム入り）', category: 'day', is_simple: false },
      // after - simple
      { label: '売上集計', category: 'after', is_simple: true },
      { label: '在庫確認', category: 'after', is_simple: true },
      { label: 'お礼ツイート/投稿', category: 'after', is_simple: true },
      { label: 'BOOTH等の通販ページ更新', category: 'after', is_simple: true },
      { label: '反省メモ', category: 'after', is_simple: true },
    ],
  },

  // ─── 汎用 ───
  {
    type: 'general',
    label: '汎用',
    icon: '🎪',
    description: '上記以外のイベントやカスタム用',
    defaultMetadata: {
      venue: '',
      space_number: '',
      circle_name: '',
      event_url: '',
      notes: '',
    },
    milestones: [
      // simple milestones
      { label: '参加申込', offset_days: -60, priority: 'high', is_simple: true },
      { label: '頒布物の企画確定', offset_days: -40, priority: 'high', is_simple: true },
      { label: '制作完了・入稿', offset_days: -14, priority: 'high', is_simple: true },
      { label: '告知・お品書き作成', offset_days: -5, priority: 'medium', is_simple: true },
      { label: '当日', offset_days: 0, priority: 'high', is_simple: true },
      // detailed milestones
      { label: '制作開始', offset_days: -35, priority: 'medium', is_simple: false },
      { label: '外注依頼（必要な場合）', offset_days: -30, priority: 'medium', is_simple: false },
      { label: '搬入準備', offset_days: -2, priority: 'high', is_simple: false },
      { label: '搬出・片付け', offset_days: 1, priority: 'medium', is_simple: false },
      { label: '売上集計・在庫確認', offset_days: 2, priority: 'low', is_simple: false },
      { label: 'お礼投稿・反省メモ', offset_days: 3, priority: 'low', is_simple: false },
    ],
    checklist: [
      // before - simple
      { label: '参加証/チケット', category: 'before', is_simple: true },
      { label: '頒布物', category: 'before', is_simple: true },
      { label: 'お品書き・値札', category: 'before', is_simple: true },
      { label: 'お釣り', category: 'before', is_simple: true },
      { label: '敷き布', category: 'before', is_simple: true },
      // before - detailed
      { label: 'ポスター・POP', category: 'before', is_simple: false },
      { label: '名刺・ショップカード', category: 'before', is_simple: false },
      { label: 'ディスプレイ用品', category: 'before', is_simple: false },
      { label: 'テープ類・ハサミ', category: 'before', is_simple: false },
      { label: 'ゴミ袋', category: 'before', is_simple: false },
      { label: 'モバイルバッテリー', category: 'before', is_simple: false },
      // day - simple
      { label: '参加証/チケット', category: 'day', is_simple: true },
      { label: '頒布物（手搬入の場合）', category: 'day', is_simple: true },
      { label: 'お釣り', category: 'day', is_simple: true },
      { label: 'スマホ＋充電器', category: 'day', is_simple: true },
      { label: '飲み物・軽食', category: 'day', is_simple: true },
      { label: '身分証明書', category: 'day', is_simple: true },
      // after - simple
      { label: '売上集計', category: 'after', is_simple: true },
      { label: '在庫確認', category: 'after', is_simple: true },
      { label: 'お礼投稿', category: 'after', is_simple: true },
      { label: '反省メモ', category: 'after', is_simple: true },
    ],
  },
];
