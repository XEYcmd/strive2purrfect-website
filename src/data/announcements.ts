export interface Announcement {
  id: string;
  date: string;
  title: string;
  summary: string;
  image: string;
  imageWebp?: string;
  alt: string;
  tag: string;
  body: string[];
}

export const announcements: Announcement[] = [
  {
    id: 'final-song',
    date: '2026.12.13',
    title: '决赛曲目板块公开',
    summary: '决赛曲的曲绘与谱面为原创制作，曲目本身并非原创；谱师身份将在总决赛揭晓。',
    image: '/assets/img/final-song-glitch.jpg',
    imageWebp: '/assets/img/final-song-glitch.webp',
    alt: '决赛曲目视觉：深色画面上覆盖着噪点、错位色块与绿色信号条，像一段被干扰的影像。',
    tag: '赛事',
    body: [
      '本次猫二杯决赛所用曲目并非原创（包括决胜曲目）。在此基础上，决赛曲的曲绘与谱面均为原创制作：曲绘由相关创作者为比赛专门绘制，并计划推出有关周边；谱面则由神秘谱师设计，将在总决赛首次揭晓。',
      '相关内容仍在调整完善，最终呈现可能与预期有所差距。具体以正式公布为准，敬请期待总决赛揭晓。',
    ],
  },
  {
    id: 'entry-open',
    date: '2026.12.13',
    title: '报名表已上线',
    summary: '网页报名表已开放提交，填写后会直接发到组委会邮箱。',
    image: '/assets/img/entry-open.jpg',
    imageWebp: '/assets/img/entry-open.webp',
    alt: '报名公告视觉：深色网格与蓝色光晕上写着巨大的 ENTRY OPEN，并标注「报名表已上线」。',
    tag: '报名',
    body: [
      '报名表已经在报名页上线并开放提交。表格会通过 FormSubmit 转发到组委会邮箱，本站不保存填写内容。',
      '本次比赛仅限沈阳二中在校学生。报名前可以先看看规则与赛程，把游戏 ID、QQ 或邮箱、设备与录屏方案准备好；提交后我们会通过你留下的联系方式确认信息。',
    ],
  },
];
