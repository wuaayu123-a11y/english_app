import { GrammarAnnotation } from '../types';

interface GrammarRule {
  name: string;
  pattern: RegExp;
  extractSignals: (sentence: string) => string[];
  signalExplanation: string;
  dailyUsage: string;
  examples: Array<{ en: string; zh: string }>;
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    name: '虚拟语气 (Conditional / Unreal)',
    pattern: /\b(if\b.*\b(would|could|might|were)|wish\b.*\b(were|had|could))\b/i,
    extractSignals: (s) => s.match(/\b(if|would|could|might|were|wish)\b/gi) || ['if', 'would'],
    signalExplanation: '通过 if 引导假设条件，主句搭配 would / could / might，表示与现实相反或不太可能发生的设想。',
    dailyUsage: '老外在表达“我要是当时……就好了”或委婉提建议（If I were you, I would...）时每天都会用到！',
    examples: [
      { en: 'If I had more time, I would learn to play the guitar.', zh: '如果我有更多时间，我就会去学吉他。' },
      { en: 'If I were you, I would take that opportunity.', zh: '如果我是你，我就会抓住那个机会。' },
    ],
  },
  {
    name: '现在完成时 (Present Perfect)',
    pattern: /\b(have|has|haven't|hasn't|'ve|'s)\s+(been|done|seen|made|gone|taken|had|given|found|worked|learned|tried|started|already|just|never|ever|[a-z]+ed)\b/i,
    extractSignals: (s) =>
      s.match(/\b(have|has|haven't|hasn't|already|just|ever|never|yet|since|for)\b/gi) || ['have/has + done'],
    signalExplanation: 'have/has + 过去分词 (done) 是现在完成时的核心标志，用来把“过去发生的事”和“现在的结果/经验”连接起来。',
    dailyUsage: '日常聊天问“你去过…吗？”、“我已经搞定了”、“我最近一直在…”，老外首选现在完成时，而不是一般过去时。',
    examples: [
      { en: 'I have already finished my daily English challenge.', zh: '我已经完成了今天的英语挑战。' },
      { en: 'She has lived in London for three years.', zh: '她在伦敦已经住了三年了。' },
    ],
  },
  {
    name: '被动语态 (Passive Voice)',
    pattern: /\b(am|is|are|was|were|be|been|being)\s+(made|done|built|created|designed|called|used|known|given|told|found|written|[a-z]+ed)\b/i,
    extractSignals: (s) =>
      s.match(/\b(is|are|was|were|be|been|by)\b/gi) || ['be + done'],
    signalExplanation: '“be 动词 + 过去分词”构成被动语态，强调动作的承受者，或当我们不想/不需要点明动作是谁做的。',
    dailyUsage: '在描述规则、新闻报道、产品介绍或客观事实时特别常见，比如“这个App是用来学英语的”。',
    examples: [
      { en: 'This movie was filmed in New Zealand.', zh: '这部电影是在新西兰拍摄的。' },
      { en: 'English is spoken all over the world.', zh: '全世界都在说英语。' },
    ],
  },
  {
    name: '定语从句 (Relative Clause)',
    pattern: /\b[a-z]+\s+(which|who|whom|whose|that|where|when)\s+[a-z]+/i,
    extractSignals: (s) => s.match(/\b(which|who|whom|whose|that|where|when)\b/gi) || ['which/that/who'],
    signalExplanation: 'which / who / that / where 等关系词紧跟在名词后面，像“小尾巴”一样用来补充说明这个名词到底指哪一个。',
    dailyUsage: '口语里想要一句话把人和事描述清楚、不想拆成两句干巴巴的话时，直接用 that 或 who 接在名词后面就行！',
    examples: [
      { en: 'The friend who helped me yesterday lives nearby.', zh: '昨天帮我的那个朋友就住在附近。' },
      { en: 'This is the podcast that I listen to every morning.', zh: '这就是我每天早上听的播客。' },
    ],
  },
  {
    name: '让步/因果/条件状语从句 (Adverbial Clause)',
    pattern: /\b(although|though|even though|because|since|unless|while|when|before|after)\b/i,
    extractSignals: (s) =>
      s.match(/\b(although|though|even though|because|since|unless|while|when|before|after)\b/gi) || ['although/because'],
    signalExplanation: '这些连词用来交代句子的逻辑关系：原因（because）、转折让步（although/though）或时间条件（when/unless）。',
    dailyUsage: '注意中文说“虽然…但是…”，英文里用了 although 就绝对不能再加 but，老外一听就知道逻辑清不清楚。',
    examples: [
      { en: 'Although it was raining, we still went for a walk.', zh: '虽然在下雨，我们还是去散步了。' },
      { en: 'You will make progress as long as you keep practicing.', zh: '只要你坚持练习，就会取得进步。' },
    ],
  },
  {
    name: '过去进行时 / 现在进行时 (Continuous Tense)',
    pattern: /\b(am|is|are|was|were|'m|'re)\s+[a-z]+ing\b/i,
    extractSignals: (s) => s.match(/\b(am|is|are|was|were|[a-z]+ing)\b/gi)?.slice(0, 4) || ['be + doing'],
    signalExplanation: 'be 动词 + 动词 -ing 构成进行时，表示“正在做某事”，或者过去某个时间点“正在发生”。',
    dailyUsage: '除了表示“此时此刻正在做”，老外也常用进行时表示“最近这段时间一直在忙的事”或“已经安排好的近期计划”。',
    examples: [
      { en: 'I was watching a great show when you called.', zh: '你打电话时，我正在看一个超棒的节目。' },
      { en: 'We are planning a trip to Tokyo next month.', zh: '我们正计划下个月去东京旅行。' },
    ],
  },
  {
    name: '一般将来时 (Future Tense)',
    pattern: /\b(will|won't|'ll|going to|gonna)\b/i,
    extractSignals: (s) => s.match(/\b(will|won't|going to|gonna)\b/gi) || ['will / going to'],
    signalExplanation: 'will 常用于临时决定或预测未来；be going to（口语常缩读为 gonna）多用于早就打算好的计划。',
    dailyUsage: '点餐或顺手帮忙时用 I will (I\'ll...)；聊周末计划时用 I\'m going to...，听起来最地道！',
    examples: [
      { en: "Don't worry, I'll help you figure it out.", zh: '别担心，我来帮你搞定它。' },
      { en: "I'm going to practice speaking for 15 minutes tonight.", zh: '我今晚打算练 15 分钟口语。' },
    ],
  },
  {
    name: '一般过去时 (Simple Past)',
    pattern: /\b(yesterday|ago|last\s+(night|week|year)|did|didn't|was|were|had|went|made|took|saw|came|said|got)\b/i,
    extractSignals: (s) =>
      s.match(/\b(yesterday|ago|last|did|didn't|was|were|had|went|made|took|saw|came|said|got)\b/gi) || ['过去式'],
    signalExplanation: '通过动词过去式或 did/was/were，明确表示动作发生在过去的某个时间且已经结束。',
    dailyUsage: '讲昨天发生的小故事、吐槽刚才的经历时，全篇主力就是一般过去时。',
    examples: [
      { en: 'I had a really productive morning today.', zh: '我今天上午效率超高。' },
      { en: "Did you see that funny clip I sent you?", zh: '你看到我发给你的那个搞笑片段了吗？' },
    ],
  },
];

/**
 * 本地语法分析引擎：优先返回预置标注，否则通过规则引擎实时解析
 */
export function analyzeSentenceGrammar(
  sentence: string,
  preset?: GrammarAnnotation
): GrammarAnnotation {
  if (preset) return preset;

  const clean = sentence.trim();
  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(clean)) {
      const signals = Array.from(new Set(rule.extractSignals(clean)));
      return {
        sentence: clean,
        tenseOrPattern: rule.name,
        signalWords: signals,
        signalExplanation: rule.signalExplanation,
        dailyUsage: rule.dailyUsage,
        examples: rule.examples,
      };
    }
  }

  // 兜底：一般现在时 / 基础主谓宾结构解析
  return {
    sentence: clean,
    tenseOrPattern: '一般现在时 / 核心主谓结构 (Simple Present)',
    signalWords: clean.split(/\s+/).slice(0, 2),
    signalExplanation: '使用动词原形或第三人称单数，表达日常习惯、客观事实或当下的想法态度。',
    dailyUsage: '这是英语口语中使用频率最高的基础骨架，日常表达观点（I think...）、描述喜好和作息都靠它。',
    examples: [
      { en: 'Consistency matters more than perfection.', zh: '坚持比完美更重要。' },
      { en: 'She practices English every single day.', zh: '她每天都练习英语。' },
    ],
  };
}
