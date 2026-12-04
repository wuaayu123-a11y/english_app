import { WordMorphology } from '../types';

// 高频核心词族库（涵盖不规则动词、常见名词、形容词、副词及同根衍生词）
const WORD_FAMILY_DB: Record<string, WordMorphology> = {
  achieve: {
    word: 'achieve',
    phonetic: '/əˈtʃiːv/',
    pos: 'v.',
    meaning: '实现，达到，完成（目标）',
    collocations: ['achieve a goal 实现目标', 'achieve success 取得成功'],
    forms: [
      { label: '第三人称单数', value: 'achieves' },
      { label: '过去式/过去分词', value: 'achieved' },
      { label: '动名词 (-ing)', value: 'achieving' },
      { label: '同根名词', value: 'achievement (成就)' },
      { label: '同根形容词', value: 'achievable (可实现的)' },
    ],
  },
  courage: {
    word: 'courage',
    phonetic: '/ˈkɜːrɪdʒ/',
    pos: 'n.',
    meaning: '勇气，胆量',
    collocations: ['have the courage to do 有勇气做', 'take courage 鼓起勇气'],
    forms: [
      { label: '不可数名词', value: 'courage' },
      { label: '同根动词', value: 'encourage (鼓励) / discourage (使气馁)' },
      { label: '同根形容词', value: 'courageous (勇敢的)' },
      { label: '同根副词', value: 'courageously (勇敢地)' },
    ],
  },
  resilient: {
    word: 'resilient',
    phonetic: '/rɪˈzɪliənt/',
    pos: 'adj.',
    meaning: '有韧性的，能迅速恢复的',
    collocations: ['remain resilient 保持韧性', 'resilient mindset 坚韧心态'],
    forms: [
      { label: '比较级', value: 'more resilient' },
      { label: '最高级', value: 'most resilient' },
      { label: '同根名词', value: 'resilience (韧性，复原力)' },
      { label: '同根副词', value: 'resiliently (有韧性地)' },
    ],
  },
  perspective: {
    word: 'perspective',
    phonetic: '/pərˈspektɪv/',
    pos: 'n.',
    meaning: '视角，观点，看待事物的角度',
    collocations: ['from my perspective 在我看来', 'gain perspective 获得新视角'],
    forms: [
      { label: '复数', value: 'perspectives' },
      { label: '同根副词', value: 'perspectively' },
    ],
  },
  procrastinate: {
    word: 'procrastinate',
    phonetic: '/prəˈkræstɪneɪt/',
    pos: 'v.',
    meaning: '拖延，耽搁',
    collocations: ['stop procrastinating 停止拖延', 'procrastinate on sth 在某事上拖延'],
    forms: [
      { label: '第三人称单数', value: 'procrastinates' },
      { label: '过去式/过去分词', value: 'procrastinated' },
      { label: '动名词 (-ing)', value: 'procrastinating' },
      { label: '同根名词', value: 'procrastination (拖延症) / procrastinator (拖延者)' },
    ],
  },
  breakthrough: {
    word: 'breakthrough',
    phonetic: '/ˈbreɪkθruː/',
    pos: 'n.',
    meaning: '突破，重大进展',
    collocations: ['make a breakthrough 取得突破', 'scientific breakthrough 科学突破'],
    forms: [
      { label: '复数', value: 'breakthroughs' },
      { label: '关联动词短语', value: 'break through (突破)' },
    ],
  },
  confident: {
    word: 'confident',
    phonetic: '/ˈkɒnfɪdənt/',
    pos: 'adj.',
    meaning: '自信的，确信的',
    collocations: ['be confident about 对…有信心', 'feel confident 感到自信'],
    forms: [
      { label: '比较级', value: 'more confident' },
      { label: '最高级', value: 'most confident' },
      { label: '同根名词', value: 'confidence (信心)' },
      { label: '同根副词', value: 'confidently (自信地)' },
    ],
  },
  create: {
    word: 'create',
    phonetic: '/kriˈeɪt/',
    pos: 'v.',
    meaning: '创造，创作，引起',
    collocations: ['create value 创造价值', 'create an atmosphere 营造氛围'],
    forms: [
      { label: '第三人称单数', value: 'creates' },
      { label: '过去式/过去分词', value: 'created' },
      { label: '动名词 (-ing)', value: 'creating' },
      { label: '同根名词', value: 'creation (创造) / creativity (创造力)' },
      { label: '同根形容词', value: 'creative (有创造力的)' },
      { label: '同根副词', value: 'creatively (有创造力地)' },
    ],
  },
  go: {
    word: 'go',
    phonetic: '/ɡoʊ/',
    pos: 'v.',
    meaning: '去，进行，变得',
    collocations: ['go ahead 尽管去做', 'go through 经历'],
    forms: [
      { label: '第三人称单数', value: 'goes' },
      { label: '过去式', value: 'went' },
      { label: '过去分词', value: 'gone' },
      { label: '动名词 (-ing)', value: 'going' },
    ],
  },
  make: {
    word: 'make',
    phonetic: '/meɪk/',
    pos: 'v.',
    meaning: '制作，使…，做出（决定）',
    collocations: ['make sense 有道理', 'make a difference 产生影响'],
    forms: [
      { label: '第三人称单数', value: 'makes' },
      { label: '过去式/过去分词', value: 'made' },
      { label: '动名词 (-ing)', value: 'making' },
      { label: '同根名词', value: 'maker (制造者)' },
    ],
  },
  take: {
    word: 'take',
    phonetic: '/teɪk/',
    pos: 'v.',
    meaning: '拿，采取，花费（时间）',
    collocations: ['take it easy 放轻松', 'take action 采取行动'],
    forms: [
      { label: '第三人称单数', value: 'takes' },
      { label: '过去式', value: 'took' },
      { label: '过去分词', value: 'taken' },
      { label: '动名词 (-ing)', value: 'taking' },
    ],
  },
  good: {
    word: 'good',
    phonetic: '/ɡʊd/',
    pos: 'adj.',
    meaning: '好的，擅长的，愉快的',
    collocations: ['be good at 擅长', 'feel good 感觉不错'],
    forms: [
      { label: '比较级', value: 'better' },
      { label: '最高级', value: 'best' },
      { label: '同根副词', value: 'well (好地)' },
      { label: '同根名词', value: 'goodness (善良)' },
    ],
  },
  embrace: {
    word: 'embrace',
    phonetic: '/ɪmˈbreɪs/',
    pos: 'v./n.',
    meaning: '拥抱，欣然接受（新事物/挑战）',
    collocations: ['embrace change 拥抱变化', 'warm embrace 温暖的拥抱'],
    forms: [
      { label: '第三人称单数', value: 'embraces' },
      { label: '过去式/过去分词', value: 'embraced' },
      { label: '动名词 (-ing)', value: 'embracing' },
    ],
  },
  authenticity: {
    word: 'authenticity',
    phonetic: '/ˌɔːθenˈtɪsəti/',
    pos: 'n.',
    meaning: '真实性，真诚，地道',
    collocations: ['speak with authenticity 真诚地表达'],
    forms: [
      { label: '同根形容词', value: 'authentic (真实的，地道的)' },
      { label: '同根副词', value: 'authentically (真实地)' },
    ],
  },
  overwhelmed: {
    word: 'overwhelmed',
    phonetic: '/ˌoʊvərˈwelmd/',
    pos: 'adj.',
    meaning: '不知所措的，压力过大的',
    collocations: ['feel overwhelmed 感到喘不过气'],
    forms: [
      { label: '动词原形', value: 'overwhelm (淹没，压倒)' },
      { label: '同根形容词', value: 'overwhelming (压倒性的)' },
      { label: '同根副词', value: 'overwhelmingly (压倒性地)' },
    ],
  },
  sustainable: {
    word: 'sustainable',
    phonetic: '/səˈsteɪnəbl/',
    pos: 'adj.',
    meaning: '可持续的，能长期坚持的',
    collocations: ['sustainable habit 可持续的习惯', 'sustainable energy 可持续能源'],
    forms: [
      { label: '动词原形', value: 'sustain (维持)' },
      { label: '同根名词', value: 'sustainability (可持续性)' },
      { label: '同根副词', value: 'sustainably (可持续地)' },
      { label: '比较级/最高级', value: 'more sustainable / most sustainable' },
    ],
  },
  curious: {
    word: 'curious',
    phonetic: '/ˈkjʊriəs/',
    pos: 'adj.',
    meaning: '好奇的，求知欲强的',
    collocations: ['be curious about 对…感到好奇'],
    forms: [
      { label: '比较级', value: 'more curious' },
      { label: '最高级', value: 'most curious' },
      { label: '同根名词', value: 'curiosity (好奇心)' },
      { label: '同根副词', value: 'curiously (好奇地)' },
    ],
  },
  habit: {
    word: 'habit',
    phonetic: '/ˈhæbɪt/',
    pos: 'n.',
    meaning: '习惯，习性',
    collocations: ['build a habit 养成习惯', 'break a habit 戒掉习惯'],
    forms: [
      { label: '复数', value: 'habits' },
      { label: '同根形容词', value: 'habitual (习惯性的)' },
      { label: '同根副词', value: 'habitually (习惯性地)' },
    ],
  },
  improve: {
    word: 'improve',
    phonetic: '/ɪmˈpruːv/',
    pos: 'v.',
    meaning: '提高，改善，进步',
    collocations: ['improve fluency 提高流利度', 'room to improve 提升空间'],
    forms: [
      { label: '第三人称单数', value: 'improves' },
      { label: '过去式/过去分词', value: 'improved' },
      { label: '动名词 (-ing)', value: 'improving' },
      { label: '同根名词', value: 'improvement (提升，改善)' },
    ],
  },
  moment: {
    word: 'moment',
    phonetic: '/ˈmoʊmənt/',
    pos: 'n.',
    meaning: '时刻，瞬间，片刻',
    collocations: ['in the moment 活在当下', 'wait a moment 等一下'],
    forms: [
      { label: '复数', value: 'moments' },
      { label: '同根形容词', value: 'momentary (短暂的) / momentous (重大的)' },
    ],
  },
};

// 常见基础词汇简明中文释义映射（保证常见词零网络也秒出中文）
const MINI_ZH_DICT: Record<string, string> = {
  hello: '你好', world: '世界', time: '时间；次', people: '人们', think: '思考，认为',
  know: '知道，了解', want: '想要', need: '需要', feel: '感觉，觉得', try: '尝试，努力',
  start: '开始', stop: '停止', learn: '学习', speak: '说话，讲', listen: '听，倾听',
  read: '阅读', write: '写', practice: '练习', friend: '朋友', family: '家人，家庭',
  work: '工作', life: '生活，生命', day: '天，日子', way: '方式，道路', thing: '事情，东西',
  dream: '梦想；做梦', believe: '相信', change: '改变', focus: '专注；焦点',
  simple: '简单的', small: '小的', big: '大的', great: '极好的，伟大的',
  easy: '容易的', hard: '困难的；努力地', important: '重要的', different: '不同的',
  amazing: '令人惊叹的', awesome: '太棒了，极好的', actually: '实际上，其实',
  finally: '最终，终于', always: '总是', never: '从不', maybe: '也许，可能',
  because: '因为', although: '尽管，虽然', however: '然而', story: '故事',
  future: '未来', choice: '选择', mistake: '错误', success: '成功',
  journey: '旅程', energy: '能量，精力', mind: '头脑；介意', heart: '心，内心',
};

/**
 * 根据词形还原词根（轻量级词形还原器）
 */
function guessBaseWord(clean: string): string {
  if (WORD_FAMILY_DB[clean]) return clean;
  if (clean.endsWith('ies') && clean.length > 4) return clean.slice(0, -3) + 'y';
  if (clean.endsWith('ied') && clean.length > 4) return clean.slice(0, -3) + 'y';
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    if (WORD_FAMILY_DB[stem]) return stem;
    if (WORD_FAMILY_DB[stem + 'e']) return stem + 'e';
    return stem;
  }
  if (clean.endsWith('ed') && clean.length > 4) {
    const stem = clean.slice(0, -2);
    if (WORD_FAMILY_DB[stem]) return stem;
    if (WORD_FAMILY_DB[stem + 'e']) return stem + 'e';
    return clean.slice(0, -1);
  }
  if (clean.endsWith('es') && clean.length > 4) return clean.slice(0, -2);
  if (clean.endsWith('s') && clean.length > 3 && !clean.endsWith('ss')) return clean.slice(0, -1);
  if (clean.endsWith('ly') && clean.length > 4) return clean.slice(0, -2);
  return clean;
}

/**
 * 规则推演词形变化（当单词不在预置词族库时使用）
 */
function inferMorphologyByRules(word: string): WordMorphology {
  const lower = word.toLowerCase();
  const base = guessBaseWord(lower);
  const meaning = MINI_ZH_DICT[lower] || MINI_ZH_DICT[base] || '点击下方发音聆听，或点击「+ 收入语料库」收藏精学';

  const endsWithE = base.endsWith('e');
  const endsWithY = base.endsWith('y') && !/[aeiou]y$/.test(base);

  const pluralOr3rd = endsWithY
    ? base.slice(0, -1) + 'ies'
    : /(s|x|z|ch|sh)$/.test(base)
    ? base + 'es'
    : base + 's';

  const pastForm = endsWithE
    ? base + 'd'
    : endsWithY
    ? base.slice(0, -1) + 'ied'
    : base + 'ed';

  const ingForm = endsWithE && !base.endsWith('ee')
    ? base.slice(0, -1) + 'ing'
    : base + 'ing';

  const advForm = endsWithY ? base.slice(0, -1) + 'ily' : base + 'ly';
  const erForm = endsWithE ? base + 'r' : base + 'er';
  const estForm = endsWithE ? base + 'st' : base + 'est';

  return {
    word: lower,
    phonetic: `/${lower}/`,
    pos: lower.endsWith('ly') ? 'adv.' : lower.endsWith('tion') || lower.endsWith('ment') ? 'n.' : 'word',
    meaning,
    collocations: [`use "${lower}" in context 在语境中使用`, `master "${base}" 掌握词根`],
    forms: [
      { label: '原形/词根', value: base },
      { label: '复数/第三人称单数', value: pluralOr3rd },
      { label: '过去式/过去分词', value: pastForm },
      { label: '动名词 (-ing)', value: ingForm },
      { label: '比较级 / 最高级', value: `${erForm} / ${estForm}` },
      { label: '副词推演', value: advForm },
    ],
  };
}

/**
 * 获取单词完整词族与词形变化信息（同步秒开，零 API 依赖）
 */
export function lookupWordMorphology(rawWord: string): WordMorphology {
  const clean = rawWord.toLowerCase().replace(/[^a-z'-]/g, '');
  if (!clean) {
    return inferMorphologyByRules(rawWord);
  }
  if (WORD_FAMILY_DB[clean]) {
    return WORD_FAMILY_DB[clean];
  }
  const base = guessBaseWord(clean);
  if (WORD_FAMILY_DB[base]) {
    return {
      ...WORD_FAMILY_DB[base],
      word: clean,
    };
  }
  // 遍历词族库值中是否包含该变形词
  for (const entry of Object.values(WORD_FAMILY_DB)) {
    if (entry.forms.some((f) => f.value.toLowerCase().split(/[\s(/]+/).includes(clean))) {
      return { ...entry, word: clean };
    }
  }
  return inferMorphologyByRules(clean);
}
