import { registrationLabel, registrationState } from './site';

export interface TimelineItem {
  no: string;
  title: string;
  en: string;
  desc: string;
  time: string;
  tag: string;
  live?: boolean;
}

export interface FormatRow {
  stage: string;
  project: string;
  format: string[];
  result: string;
}

export interface Prize {
  rank: string;
  label: string;
  en: string;
  note: string;
  champion?: boolean;
  compact?: boolean;
  delay?: string;
}

export const timeline: TimelineItem[] = [
  {
    no: '01',
    title: '报名通道',
    en: 'Registration',
    desc: '报名开启后，参赛者须填写报名表并提交游戏 ID、联系方式及参赛项目。赛事组将通过报名表中的联系方式与参赛者联系。',
    time: '日期 · 待公布',
    tag: registrationLabel,
    live: registrationState === 'open',
  },
  {
    no: '02',
    title: '线上预选',
    en: 'Qualifier',
    desc: '参赛者须在指定曲池中完成比赛曲目，并按要求提交完整成绩录屏。赛事组将按成绩排名确定小组赛晋级名单，具体名额待公布。',
    time: '报名结束后',
    tag: '赛段 01',
  },
  {
    no: '03',
    title: '小组赛',
    en: 'Group Stage',
    desc: '晋级选手按照公布的分组参赛。分组方式、每组人数、对阵安排及晋级名额待公布。',
    time: '预选结束后',
    tag: '赛段 02',
  },
  {
    no: '04',
    title: '线上决赛',
    en: 'Final',
    desc: '决赛包含 Phigros 与 Phira 两个项目，采用直播对抗形式，由裁判全程记录。具体计分方式、对阵安排及 BO 流程待公布。',
    time: '小组赛结束后',
    tag: '赛段 03',
  },
  {
    no: '05',
    title: '结果与颁奖',
    en: 'Results',
    desc: '决赛结束后公布最终名次与奖项，并发放奖品及纪念品。获奖通知将发送至参赛者报名时预留的联系方式。',
    time: '决赛结束后',
    tag: '待公布',
  },
];

export const formatRows: FormatRow[] = [
  {
    stage: '预选',
    project: 'Phigros',
    format: ['指定曲池', '完整成绩录屏'],
    result: '晋级小组赛 · 名额待公布',
  },
  {
    stage: '小组赛',
    project: 'Phigros',
    format: ['分组比赛', '具体形式待公布'],
    result: '晋级决赛 · 名额待公布',
  },
  {
    stage: '决赛',
    project: 'Phigros + Phira',
    format: ['直播对抗', '计分与流程待公布'],
    result: '名次与奖项待公布',
  },
];

export const prizes: Prize[] = [
  {
    rank: '01–04',
    label: '第 1–4 名',
    en: 'Top 4',
    note: '奖励内容待公布。',
    champion: true,
  },
  {
    rank: '05–08',
    label: '第 5–8 名',
    en: 'Top 8',
    note: '奖励内容待公布。',
    delay: '.05s',
  },
  {
    rank: '小组',
    label: '小组赛奖励',
    en: 'Group Stage',
    note: '奖励内容待公布。',
    compact: true,
    delay: '.1s',
  },
  {
    rank: '预选',
    label: '预选赛奖励',
    en: 'Qualifier',
    note: '奖励内容待公布。',
    compact: true,
    delay: '.15s',
  },
];
