window.PORTFOLIO_DATA = {
  profile: {
    siteName: "你的名字 | 翻译作品集",
    kicker: "Translator Portfolio",
    headline: "在语气、节奏和意思之间，找到准确的中文。",
    intro:
      "这里展示我的翻译样本与项目片段，涵盖文学、商务、本地化和字幕文本。每篇作品都可查看摘要、标签、原文与译文对照。",
    aboutTitle: "关于译者",
    aboutText:
      "把这里替换成你的个人简介：语言方向、服务领域、代表项目、合作方式、邮箱或社交链接。公开网站会优先呈现这段内容，而不是编辑表单。",
    facts: {
      语言方向: "英语 / 日语 / 其他语言 → 中文",
      擅长领域: "文学文本、品牌内容、产品本地化、字幕翻译",
      联系方式: "yourname@example.com",
    },
  },
  categories: [
    {
      id: "literature",
      name: "文学翻译",
      description: "小说、散文、诗歌与出版样章",
      createdAt: "2026-07-30T00:00:00.000Z",
    },
    {
      id: "business",
      name: "商务与品牌",
      description: "品牌文案、演示稿、网站内容与提案",
      createdAt: "2026-07-30T00:00:00.000Z",
    },
    {
      id: "localization",
      name: "本地化",
      description: "产品界面、帮助中心、应用商店与用户邮件",
      createdAt: "2026-07-30T00:00:00.000Z",
    },
  ],
  works: [
    {
      id: "sample-literary-essay",
      categoryId: "literature",
      title: "文学散文节选",
      author: "Sample Author",
      tags: ["英译中", "散文", "语气保留"],
      summary: "一段偏抒情的文学文本，重点展示节奏、意象和中文可读性的处理。",
      source:
        "The city had folded itself into the rain, and every window seemed to hold a small, private weather.",
      translation:
        "雨把整座城市折进了自己的褶皱里，每一扇窗中都像藏着一小片私人的天气。",
      featured: true,
      createdAt: "2026-07-30T00:00:00.000Z",
      updatedAt: "2026-07-30T00:00:00.000Z",
    },
    {
      id: "sample-brand-copy",
      categoryId: "business",
      title: "品牌网站首页文案",
      author: "Client Sample",
      tags: ["品牌", "网站", "语气转写"],
      summary: "面向消费者的网站文案，重点处理信息密度、品牌调性和中文行动号召。",
      source:
        "Built for teams who need fewer meetings, clearer decisions, and a calmer way to move work forward.",
      translation:
        "为需要更少会议、更清晰决策和更从容推进工作的团队而打造。",
      featured: true,
      createdAt: "2026-07-30T00:00:00.000Z",
      updatedAt: "2026-07-30T00:00:00.000Z",
    },
    {
      id: "sample-product-ui",
      categoryId: "localization",
      title: "产品界面提示语",
      author: "Product Sample",
      tags: ["本地化", "UI", "简洁表达"],
      summary: "短文本本地化样本，强调清晰、自然和界面空间限制下的表达。",
      source:
        "Your changes are saved automatically. You can restore an earlier version from the history panel.",
      translation:
        "更改会自动保存。你可以在历史记录面板中恢复到早前版本。",
      featured: false,
      createdAt: "2026-07-30T00:00:00.000Z",
      updatedAt: "2026-07-30T00:00:00.000Z",
    },
  ],
};
