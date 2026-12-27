import { followChannels } from './site';

export interface FaqLink {
  before: string;
  label: string;
  href: string;
  after?: string;
}

export interface FaqItem {
  q: string;
  body: string[];
  link?: FaqLink;
}

export interface FaqGroup {
  no: string;
  title: string;
  items: FaqItem[];
}

const qqGroup = followChannels.find((channel) => channel.key === 'qq')!;
const tencentChannel = followChannels.find((channel) => channel.key === 'channel')!;

export const faqGroups: FaqGroup[] = [
  {
    no: '01',
    title: '参赛之前',
    items: [
      {
        q: '猫二杯是什么？',
        body: [
          '猫二杯是沈阳二中音游玩家自己办的线上比赛，设 Phigros 与 Phira 两个项目，预计于 2027 年寒假举办。它由学生自发组织，不是官方赛事。',
          '比赛分为预选、小组赛、决赛三个赛段；预选与小组赛仅设 Phigros，Phira 在决赛加入。具体赛程、曲池、晋级名额与奖品会在确认后陆续公布。',
        ],
      },
      {
        q: '谁可以参加？',
        body: [
          '仅限沈阳二中在校学生，不限年级、班级与RKS。第一次参赛的人也欢迎，比赛不设最低成绩门槛。',
        ],
      },
      {
        q: '怎么报名？',
        body: [
          '在报名页填写表单，提交后会直接发送到赛事组邮箱。收到后，我们会通过你留下的 QQ 或邮箱联系确认。',
          '报名通道尚未开启，正式报名开始后会在这里启用。开启前可以先看规则与赛程，准备好游戏 ID、QQ 或邮箱、设备与录屏方案。',
        ],
        link: {
          before: '报名入口在',
          label: '报名页',
          href: '/register/',
          after: '。',
        },
      },
      {
        q: '需要报名费吗？',
        body: [
          'free。',
        ],
      },
      {
        q: 'Phira 怎么参加？',
        body: [
          'Phira 只在决赛阶段加入，不设预选与小组赛。具体参与方式、与 Phigros 的计分关系及排名规则仍在确认中，将在后续公告中说明。',
          '目前可以先按 Phigros 的赛程准备；Phira 的参与方式公布后，我们会同步更新报名页与规则页。',
        ],
      },
    ],
  },
  {
    no: '02',
    title: '比赛期间',
    items: [
      {
        q: '可以使用模拟器吗？',
        body: [
          'Phigros 项目默认不允许使用模拟器或非官方客户端(但可以开启引导式访问)。Phira 项目仅在决赛加入，只允许移动端。',
          '如有特殊设备或无障碍需求，请在报名时提前申请，赛事组会根据公平性原则单独评估。',
        ],
      },
    ],
  },
  {
    no: '03',
    title: '结果与申诉',
    items: [
      {
        q: '对成绩有异议怎么办？',
        body: [
          '在成绩或判罚公布后 12 小时内通过赛事组指定渠道提交申诉，说明具体问题与发生时间，并附上录屏、截图或原始文件。',
          '裁判组会复核材料，必要时要求双方补充证据。',
        ],
        link: {
          before: '处理结果将在官方 QQ 群或腾讯频道公示。详细流程请查看',
          label: '规则页的申诉章节',
          href: '/rules/#appeal',
          after: '。',
        },
      },
      {
        q: '奖品怎么发放？',
        body: [
          '结果公布后，赛事组将通过报名时留下的联系方式联系获奖者，确认收货信息与发放方式。具体奖品与发放方式待公布。',
          '如果奖品涉及邮寄，可能需要获奖者承担部分运费；我们会在公布奖品时一并说明，不会临时增加费用。',
        ],
      },
      {
        q: '怎么联系赛事组？',
        body: [
          '可以通过报名页或页脚公布的赛事组邮箱联系我们，也可以加入 QQ 群（群号 ' +
            qqGroup.id +
            '）或腾讯频道「' +
            tencentChannel.name +
            '」（频道号 ' +
            tencentChannel.id +
          '请在提问时尽量描述清楚问题，附上相关页面或截图，能帮我们更快回复。',
        ],
      },
      {
        q: '我可以加入内务组吗？',
        body: [
          '可以。我们缺谱师、曲绘、裁判、直播和宣传，也欢迎赞助与合作。发邮件简单介绍你能做什么、每周大概能投入多少时间就行。',
        ],
        link: {
          before: '岗位说明在',
          label: '加入我们',
          href: '/faq/#join',
          after: '。',
        },
      },
    ],
  },
];

export const faqCount = faqGroups.reduce((total, group) => total + group.items.length, 0);

export const registerFaq: FaqItem[] = [
  {
    q: '报名收费吗？',
    body: [
      '目前计划不收取报名费，最终以报名公告为准。如果后续涉及费用，我们会提前写清楚用途与退款规则。',
    ],
  },
  {
    q: '提交后多久有回复？',
    body: [
      '赛事组会尽快通过 QQ 或邮箱联系确认。如果长时间没收到回复，可以再发一封邮件问一下，别默认自己被漏掉了。',
    ],
  },
  {
    q: 'Phira 什么时候比？',
    body: [
      'Phira 只在决赛阶段加入，不设预选与小组赛。具体参与方式、与 Phigros 的计分关系及排名规则待公布。',
    ],
  },
  {
    q: '没有录屏经验怎么办？',
    body: [
      '手机和平板通常自带录屏功能，电脑可以使用系统录制工具。要求只有三个：完整、清晰、不剪辑。建议提前录一段完整游玩，检查画面是否包含选曲、游玩与结算。',
    ],
  },
  {
    q: '报名后可以退赛吗？',
    body: [
      '可以。请尽早告知赛事组，方便调整赛程与对阵。无故失联可能影响后续赛事的报名资格，但不会有人因为你打不过而怪你。',
    ],
  },
  {
    q: '信息填错了怎么办？',
    body: [
      '再发一封邮件说明要修改的内容即可。游戏 ID 和联系方式尤其重要，确认前请多检查一遍。',
    ],
  },
];
