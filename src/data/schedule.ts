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
  delay?: string;
}

export const timeline: TimelineItem[] = [
  {
    no: '01',
    title: '报名开放',
    en: 'Registration',
    desc: '填写报名表，提交游戏 ID、联系方式与参赛项目。报名成功后加入选手群，等待赛程安排。',
    time: '日期 · 待公布',
    tag: '筹备中',
    live: true,
  },
  {
    no: '02',
    title: '线上预选',
    en: 'Qualifier',
    desc: 'Phigros 单项目。在指定曲池中完成比赛曲目，按要求提交完整成绩录屏。按成绩排名晋级小组赛，具体名额待公布。',
    time: '报名结束后',
    tag: '赛段 01',
  },
  {
    no: '03',
    title: '小组赛',
    en: 'Group Stage',
    desc: 'Phigros 单项目。晋级选手按组委会公布的分组进行比赛。分组方式、每组人数、对阵与晋级名额待公布。',
    time: '预选结束后',
    tag: '赛段 02',
  },
  {
    no: '04',
    title: '线上决赛',
    en: 'Final',
    desc: 'Phigros + Phira。直播对抗，裁判全程记录。Phira 在本赛段加入，具体计分方式、对阵与 BO 流程待公布。',
    time: '小组赛结束后',
    tag: '赛段 03',
  },
  {
    no: '05',
    title: '结果与颁奖',
    en: 'Results',
    desc: '公布最终名次与奖项，发放奖品与纪念品。获奖者将通过报名时留下的联系方式收到通知。',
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
    rank: '01',
    label: '冠军',
    en: 'Champion',
    note: '奖品待公布',
    champion: true,
  },
  {
    rank: '02',
    label: '亚军',
    en: 'Runner-up',
    note: '奖品待公布',
    delay: '.05s',
  },
  {
    rank: '03',
    label: '季军',
    en: 'Second Runner-up',
    note: '奖品待公布',
    delay: '.1s',
  },
  {
    rank: '04',
    label: '参与奖',
    en: 'Participation',
    note: '完赛纪念 · 待公布',
    delay: '.15s',
  },
];
