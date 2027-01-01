export interface NavItem {
  href: string;
  label: string;
  index?: string;
}

export interface FooterLink {
  href?: string;
  label: string;
  muted?: boolean;
}

export type StageKey = 'pre' | 'qualifier' | 'group' | 'final' | 'after';

export interface Track {
  title: string;
  artist: string;
  src: string;
}

export const tracks: Record<StageKey, Track> = {
  pre: {
    title: 'Pets',
    artist: 'deadmau5',
    src: '/assets/audio/pets-64.mp3',
  },
  qualifier: {
    title: 'The Veldt (8 Minute Edit)',
    artist: 'deadmau5 / Chris James',
    src: '/assets/audio/the-veldt-64.mp3',
  },
  group: {
    title: 'F1055',
    artist: 'Silentroom',
    src: '/assets/audio/f1055-64.mp3',
  },
  final: {
    title: '靛蓝色躁动',
    artist: '铁痕电台-MSR / Nhato',
    src: '/assets/audio/indigo-riot-64.mp3',
  },
  after: {
    title: 'message within the rift (Arcien remix)',
    artist: 'Akira Complex / kors k',
    src: '/assets/audio/message-within-the-rift-64.mp3',
  },
};

export const stageLabels: Record<StageKey, string> = {
  pre: '开始前',
  qualifier: '预选',
  group: '小组赛',
  final: '决赛',
  after: '赛后常驻',
};

export interface StageWindow {
  stage: Exclude<StageKey, 'pre' | 'after'>;
  /** ISO 时间，例如 2027-01-20T00:00:00+08:00；未确定时填 null */
  start: string | null;
  /** 结束时间不含当天；未确定时填 null */
  end: string | null;
}

/**
 * 赛段日期。填好后背景音乐会在对应时间段自动切换：
 * 预选 → 小组赛 → 决赛 → 赛后常驻；都不匹配时使用「开始前」。
 * 目前日期未公布，全部留空，因此始终播放「开始前」曲目。
 */
export const stageWindows: StageWindow[] = [
  { stage: 'qualifier', start: null, end: null },
  { stage: 'group', start: null, end: null },
  { stage: 'final', start: null, end: null },
];

export interface JoinRole {
  title: string;
  desc: string;
}

export interface FollowChannel {
  key: 'qq' | 'channel' | 'afdian';
  kicker: string;
  platform: string;
  name: string;
  idLabel: string;
  id: string;
  qr: string;
  qrSmall: string;
  url: string;
  action: string;
  desc: string;
  /** 二维码弹窗中的提示；未填时使用默认文案 */
  hint?: string;
}

/** 官方关注渠道。二维码由官方群 / 频道名片裁切或按官方主页生成，已校验可扫描。 */
export const followChannels: FollowChannel[] = [
  {
    key: 'qq',
    kicker: 'QQ Group / QQ 群',
    platform: 'QQ 群',
    name: '猫二杯赛事交流群',
    idLabel: '群号',
    id: '1044975977',
    qr: '/assets/img/qq-group-qr.webp',
    qrSmall: '/assets/img/qq-group-qr-400.webp',
    url: 'https://qm.qq.com/q/aL4BkyPze8',
    action: '在 QQ 中打开',
    desc: '赛程提醒、公告同步、约练和对战交流都可以在群里进行。',
  },
  {
    key: 'channel',
    kicker: 'Tencent Channel / 腾讯频道',
    platform: '腾讯频道',
    name: '猫二杯赛事交流',
    idLabel: '频道号',
    id: 'pd32911003',
    qr: '/assets/img/tencent-channel-qr.webp',
    qrSmall: '/assets/img/tencent-channel-qr-400.webp',
    url: 'https://pd.qq.com/s/cqaf8naxxk?b=5',
    action: '打开腾讯频道',
    desc: '赛事动态、规则更新与赛后内容会同步到频道，关注后不容易漏消息。',
  },
  {
    key: 'afdian',
    kicker: 'Afdian / 爱发电',
    platform: '爱发电',
    name: '猫二杯官方赛事组',
    idLabel: '爱发电 ID',
    id: 'strive2purrfect',
    qr: '/assets/img/afdian-qr.webp',
    qrSmall: '/assets/img/afdian-qr-400.webp',
    url: 'https://afdian.com/a/strive2purrfect',
    action: '前往爱发电支持',
    desc: '如果愿意为猫二杯的赛事筹备助力，可以通过爱发电支持我们；相关资金将用于奖品、周边及网站维护等赛事支出。',
    hint: '用手机扫码，或在手机上直接打开爱发电页面支持我们。',
  },
];

export const site = {
  name: '猫二杯',
  en: 'STRIVE "2" PURRFECT',
  school: '沈阳二中',
  tagline: '沈阳二中民间音游比赛 · Phigros × Phira',
  /** 报名表收件邮箱。当前为联调测试邮箱，正式上线前替换；仅用于联系入口。 */
  registerEmail: 'xeycmd@163.com',
  /** FormSubmit 表单端点（随机字符串）。设置后表单源码中不再出现明文邮箱。 */
  registerEndpoint: 'a45addd0250d8166de101b4ed72759bb',
  /** 报名表是否开放。正式报名开始时改回 true 并重新部署。 */
  registrationOpen: false,
  joinRoles: [
    { title: '谱师', desc: '参与决赛曲目谱面制作，并根据审核意见进行修改。' },
    { title: '曲绘 / 设计', desc: '负责曲绘、纪念周边及宣传物料的视觉设计。' },
    { title: '裁判 / 赛事执行', desc: '负责成绩核验、赛程执行及申诉材料处理。' },
    { title: '直播 / 剪辑', desc: '负责赛事导播、解说及影像剪辑。' },
    { title: '宣传 / 外联', desc: '负责公告撰写、信息发布及赞助与合作联络。' },
  ] satisfies JoinRole[],
  nav: [
    { href: '/', label: '首页', index: '01' },
    { href: '/event/', label: '赛事', index: '02' },
    { href: '/schedule/', label: '赛程', index: '03' },
    { href: '/rules/', label: '规则', index: '04' },
    { href: '/faq/', label: 'FAQ', index: '05' },
  ] satisfies NavItem[],
  footerEvent: [
    { href: '/event/', label: '赛事介绍' },
    { href: '/event/#final-song', label: '决赛曲目' },
    { href: '/schedule/', label: '赛程与奖项' },
    { href: '/rules/', label: '比赛规则' },
  ] satisfies FooterLink[],
  footerJoin: [
    { href: '/faq/', label: '常见问题' },
    { href: '/join/staff/', label: '内务组招募' },
    { href: '/join/sponsor/', label: '赞助与合作' },
  ] satisfies FooterLink[],
  footerFollow: [
    ...followChannels.map((channel) => ({
      href: channel.key === 'afdian' ? channel.url : '/#follow',
      label: channel.key === 'afdian' ? '爱发电 · 支持赛事' : `${channel.platform} · ${channel.id}`,
    })),
    { label: 'Bilibili · 待公布', muted: true },
  ] satisfies FooterLink[],
  disclaimer:
    '本站为沈阳二中音游玩家自发组织的民间赛事网站，与 Phigros、Phira 官方无隶属关系。相关游戏名称、商标及素材版权归各自权利人所有。站内赛事日期、赛制与奖品信息以最终公告为准。',
  copyright: '© 2026 猫二杯赛事组 · 保留所有权利',
};

export type RegistrationState = 'open' | 'pending' | 'closed';

/** 报名状态：邮箱未配置时为 pending（表单已上线但暂不能提交）。 */
export const registrationState: RegistrationState = !site.registrationOpen
  ? 'closed'
  : site.registerEndpoint || site.registerEmail
    ? 'open'
    : 'pending';

export const registrationLabel =
  registrationState === 'open'
    ? '报名登记中'
    : registrationState === 'pending'
      ? '报名表已上线'
      : '报名待开启';
