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
    title: '决赛曲目相关信息公布',
    summary: '决赛曲目的曲绘与谱面为原创制作，音乐作品本身并非原创。谱师身份将在总决赛公布。',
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
    id: 'entry-test',
    date: '2026.12.13',
    title: '报名系统测试完成',
    summary: '报名表已完成测试，报名入口将在报名正式启动后开放。',
    image: '/assets/img/poster.jpg',
    imageWebp: '/assets/img/poster.webp',
    alt: '猫二杯海报：三角 Logo、STRIVE "2" PURRFECT 字样与「火热筹划中」字样。',
    tag: '报名',
    body: [
      '报名表已完成最后一次提交测试，目前暂时关闭，避免在正式报名前产生无效登记。',
      '正式报名开始时，报名页会重新开放提交，并在这里与公告中同步说明。开启前可以先看规则与赛程，准备好游戏 ID、QQ 或邮箱、设备与录屏方案。',
      '本次比赛仅限沈阳二中在校学生。',
    ],
  },
];
