import { VocabCard, SpeakScript, Level } from '../types';

const now = Date.now();

export const SEED_CARDS: VocabCard[] = [
  {
    id: 'c1', word: 'achieve', chunk: 'achieve a goal', meaning: '实现目标', phonetic: '/əˈtʃiːv/',
    exampleEn: 'If you stay consistent, you will achieve your goal.', exampleZh: '只要保持坚持，你就会实现目标。',
    level: 'L2', formsSummary: 'achieves / achieved / achieving / achievement',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c2', word: 'courage', chunk: 'have the courage to', meaning: '有勇气做某事', phonetic: '/ˈkɜːrɪdʒ/',
    exampleEn: 'It takes courage to speak a new language aloud.', exampleZh: '大声说出一种新语言需要勇气。',
    level: 'L2', formsSummary: 'courageous (adj.) / encourage (v.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c3', word: 'resilient', chunk: 'remain resilient', meaning: '保持韧性，迅速恢复', phonetic: '/rɪˈzɪliənt/',
    exampleEn: 'Resilient learners bounce back quickly from mistakes.', exampleZh: '有韧性的学习者能迅速从错误中恢复。',
    level: 'L4', formsSummary: 'resilience (n.) / more resilient',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c4', word: 'perspective', chunk: 'from my perspective', meaning: '在我看来；新视角', phonetic: '/pərˈspektɪv/',
    exampleEn: 'Shifting your perspective makes the problem easier.', exampleZh: '转换视角会让问题变得更容易。',
    level: 'L3', formsSummary: 'perspectives (pl.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c5', word: 'procrastinate', chunk: 'stop procrastinating', meaning: '停止拖延', phonetic: '/prəˈkræstɪneɪt/',
    exampleEn: 'I used to procrastinate before big exams.', exampleZh: '我以前在大考前总是拖延。',
    level: 'L3', formsSummary: 'procrastinated / procrastination (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c6', word: 'breakthrough', chunk: 'make a breakthrough', meaning: '取得突破', phonetic: '/ˈbreɪkθruː/',
    exampleEn: 'Daily shadowing helped me make a speaking breakthrough.', exampleZh: '每天影子跟读帮我在口语上取得了突破。',
    level: 'L3', formsSummary: 'breakthroughs (pl.) / break through',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c7', word: 'confident', chunk: 'feel confident about', meaning: '对…感到自信', phonetic: '/ˈkɒnfɪdənt/',
    exampleEn: 'She feels confident about her upcoming interview.', exampleZh: '她对即将到来的面试很有信心。',
    level: 'L2', formsSummary: 'confidence (n.) / confidently (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c8', word: 'create', chunk: 'create momentum', meaning: '创造动力/势头', phonetic: '/kriˈeɪt/',
    exampleEn: 'Small wins create lasting momentum.', exampleZh: '小小的胜利会创造持久的动力。',
    level: 'L1', formsSummary: 'creates / created / creative / creativity',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c9', word: 'embrace', chunk: 'embrace change', meaning: '欣然拥抱变化', phonetic: '/ɪmˈbreɪs/',
    exampleEn: 'We should embrace challenges with curiosity.', exampleZh: '我们应该带着好奇心拥抱挑战。',
    level: 'L3', formsSummary: 'embraces / embraced / embracing',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c10', word: 'sustainable', chunk: 'sustainable habit', meaning: '可持续的习惯', phonetic: '/səˈsteɪnəbl/',
    exampleEn: 'Fifteen minutes a day is a sustainable habit.', exampleZh: '每天十五分钟是一个可持续的习惯。',
    level: 'L4', formsSummary: 'sustain (v.) / sustainability (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c11', word: 'overwhelmed', chunk: 'feel overwhelmed by', meaning: '被…压得喘不过气', phonetic: '/ˌoʊvərˈwelmd/',
    exampleEn: 'Do not feel overwhelmed by long English articles.', exampleZh: '不要被长篇英文文章吓到。',
    level: 'L3', formsSummary: 'overwhelm (v.) / overwhelming (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c12', word: 'curious', chunk: 'stay curious', meaning: '保持好奇心', phonetic: '/ˈkjʊriəs/',
    exampleEn: 'Stay curious and keep asking good questions.', exampleZh: '保持好奇心，不断提出好问题。',
    level: 'L2', formsSummary: 'curiosity (n.) / curiously (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c13', word: 'improve', chunk: 'improve fluency', meaning: '提升流利度', phonetic: '/ɪmˈpruːv/',
    exampleEn: 'Listening to podcasts will improve your fluency.', exampleZh: '听播客会提升你的流利度。',
    level: 'L1', formsSummary: 'improves / improved / improvement (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c14', word: 'habit', chunk: 'build a daily habit', meaning: '养成每日习惯', phonetic: '/ˈhæbɪt/',
    exampleEn: 'It takes time to build a healthy habit.', exampleZh: '养成一个健康的习惯需要时间。',
    level: 'L1', formsSummary: 'habits (pl.) / habitual (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c15', word: 'authenticity', chunk: 'speak with authenticity', meaning: '真诚地道地表达', phonetic: '/ˌɔːθenˈtɪsəti/',
    exampleEn: 'Authenticity matters more than fancy words.', exampleZh: '真诚比华丽的辞藻更重要。',
    level: 'L4', formsSummary: 'authentic (adj.) / authentically (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c16', word: 'moment', chunk: 'in the moment', meaning: '活在当下；那一刻', phonetic: '/ˈmoʊmənt/',
    exampleEn: 'Try to enjoy learning in the moment.', exampleZh: '试着享受当下的学习过程。',
    level: 'L1', formsSummary: 'moments (pl.) / momentary (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c17', word: 'make', chunk: 'make sense', meaning: '有道理，讲得通', phonetic: '/meɪk/',
    exampleEn: 'Your explanation makes complete sense to me.', exampleZh: '你的解释对我来说完全讲得通。',
    level: 'L1', formsSummary: 'makes / made / making',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c18', word: 'take', chunk: 'take action', meaning: '采取行动', phonetic: '/teɪk/',
    exampleEn: 'Now is the best time to take action.', exampleZh: '现在就是采取行动的最佳时机。',
    level: 'L1', formsSummary: 'takes / took / taken / taking',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c19', word: 'go', chunk: 'go through', meaning: '经历，度过', phonetic: '/ɡoʊ/',
    exampleEn: 'Everyone goes through tough days sometimes.', exampleZh: '每个人有时都会经历艰难的日子。',
    level: 'L1', formsSummary: 'goes / went / gone / going',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c20', word: 'good', chunk: 'be good at', meaning: '擅长于…', phonetic: '/ɡʊd/',
    exampleEn: 'You are getting really good at pronunciation.', exampleZh: '你的发音越来越棒了。',
    level: 'L1', formsSummary: 'better / best / well',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c21', word: 'friendly', chunk: 'be friendly to', meaning: '对…友善的', phonetic: '/ˈfrendli/',
    exampleEn: 'Everyone in this town is friendly to visitors.', exampleZh: '这个镇上的每个人都对游客很友善。',
    level: 'L1', formsSummary: 'friend (n.) / friendship (n.) / friendlier',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c22', word: 'relax', chunk: 'relax and unwind', meaning: '放松，休息', phonetic: '/rɪˈlæks/',
    exampleEn: 'Listening to music helps me relax after work.', exampleZh: '听音乐帮我在下班后放松下来。',
    level: 'L1', formsSummary: 'relaxes / relaxed / relaxing / relaxation',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c23', word: 'schedule', chunk: 'keep a tight schedule', meaning: '日程安排；计划表', phonetic: '/ˈskedʒuːl/',
    exampleEn: 'My schedule is quite flexible this Friday.', exampleZh: '我这周五的日程非常灵活。',
    level: 'L2', formsSummary: 'schedules / scheduled (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c24', word: 'accidentally', chunk: 'accidentally ordered', meaning: '意外地，不小心', phonetic: '/ˌæksɪˈdentəli/',
    exampleEn: 'I accidentally left my umbrella on the bus.', exampleZh: '我不小心把雨伞忘在公交车上了。',
    level: 'L2', formsSummary: 'accident (n.) / accidental (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c25', word: 'recommend', chunk: 'highly recommend', meaning: '强烈推荐，建议', phonetic: '/ˌrekəˈmend/',
    exampleEn: 'Could you recommend a good podcast for beginners?', exampleZh: '你能给初学者推荐一个好播客吗？',
    level: 'L2', formsSummary: 'recommends / recommended / recommendation',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c26', word: 'opportunity', chunk: 'seize an opportunity', meaning: '机会，时机', phonetic: '/ˌɒpərˈtjuːnəti/',
    exampleEn: 'Traveling abroad is a great opportunity to practice.', exampleZh: '出国旅行是练习英语的绝佳机会。',
    level: 'L2', formsSummary: 'opportunities (pl.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c27', word: 'hesitate', chunk: 'do not hesitate to', meaning: '犹豫，迟疑', phonetic: '/ˈhezɪteɪt/',
    exampleEn: 'Do not hesitate to ask if anything is unclear.', exampleZh: '如果有什么不清楚的，尽管开口问。',
    level: 'L3', formsSummary: 'hesitates / hesitated / hesitation (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c28', word: 'consistent', chunk: 'stay consistent', meaning: '始终如一的，坚持不懈的', phonetic: '/kənˈsɪstənt/',
    exampleEn: 'Consistent practice beats occasional hard work.', exampleZh: '持续不断的练习胜过偶尔的突击努力。',
    level: 'L3', formsSummary: 'consistency (n.) / consistently (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c29', word: 'concentrate', chunk: 'concentrate on', meaning: '全神贯注，专心于', phonetic: '/ˈkɒnsntreɪt/',
    exampleEn: 'Turn off notifications so you can concentrate on reading.', exampleZh: '关掉通知，这样你就能专心阅读了。',
    level: 'L3', formsSummary: 'concentration (n.) / concentrated (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c30', word: 'motivate', chunk: 'stay motivated', meaning: '激励，激发动力', phonetic: '/ˈmoʊtɪveɪt/',
    exampleEn: 'Studying with a friend helps keep me motivated.', exampleZh: '和朋友一起学习能帮我保持动力。',
    level: 'L3', formsSummary: 'motivation (n.) / motivated (adj.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c31', word: 'priority', chunk: 'top priority', meaning: '优先事项，当务之急', phonetic: '/praɪˈɒrəti/',
    exampleEn: 'Health and sleep should always be your top priority.', exampleZh: '健康和睡眠永远应该是你的头等大事。',
    level: 'L3', formsSummary: 'priorities (pl.) / prioritize (v.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c32', word: 'productivity', chunk: 'boost productivity', meaning: '生产力，工作效率', phonetic: '/ˌprɒdʌkˈtɪvəti/',
    exampleEn: 'Morning exercise can significantly boost your productivity.', exampleZh: '晨练能显著提升你的工作效率。',
    level: 'L4', formsSummary: 'productive (adj.) / produce (v.) / product (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c33', word: 'inevitable', chunk: 'almost inevitable', meaning: '不可避免的，必然的', phonetic: '/ɪnˈevɪtəbl/',
    exampleEn: 'Making mistakes is an inevitable part of learning.', exampleZh: '犯错是学习过程中不可避免的一部分。',
    level: 'L4', formsSummary: 'inevitably (adv.) / inevitability (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c34', word: 'significant', chunk: 'make significant progress', meaning: '重大的，显著的', phonetic: '/sɪɡˈnɪfɪkənt/',
    exampleEn: 'She made significant progress in speaking this semester.', exampleZh: '这学期她在口语方面取得了显著进步。',
    level: 'L4', formsSummary: 'significantly (adv.) / significance (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c35', word: 'adapt', chunk: 'adapt to changes', meaning: '适应，调整', phonetic: '/əˈdæpt/',
    exampleEn: 'Humans have an amazing ability to adapt to new environments.', exampleZh: '人类拥有适应新环境的惊人能力。',
    level: 'L3', formsSummary: 'adapts / adapted / adaptation (n.) / adaptable',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c36', word: 'efficient', chunk: 'time-efficient method', meaning: '高效的，有效率的', phonetic: '/ɪˈfɪʃnt/',
    exampleEn: 'Spaced repetition is a very efficient way to memorize words.', exampleZh: '间隔重复是一种非常高效的记单词方法。',
    level: 'L3', formsSummary: 'efficiency (n.) / efficiently (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c37', word: 'clarify', chunk: 'clarify a point', meaning: '澄清，阐明', phonetic: '/ˈklærəfaɪ/',
    exampleEn: 'Let me clarify what I meant in my previous message.', exampleZh: '让我澄清一下我上一条消息的意思。',
    level: 'L4', formsSummary: 'clarifies / clarified / clarification (n.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c38', word: 'enthusiastic', chunk: 'enthusiastic about', meaning: '热情的，满怀激情的', phonetic: '/ɪnˌθjuːziˈæstɪk/',
    exampleEn: 'He is deeply enthusiastic about learning new cultures.', exampleZh: '他对了解新文化充满了热情。',
    level: 'L4', formsSummary: 'enthusiasm (n.) / enthusiastically (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c39', word: 'compromise', chunk: 'reach a compromise', meaning: '妥协，折中方案', phonetic: '/ˈkɒmprəmaɪz/',
    exampleEn: 'Good teamwork often requires us to reach a fair compromise.', exampleZh: '良好的团队合作常常需要我们达成公平的妥协。',
    level: 'L4', formsSummary: 'compromises / compromised',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
  {
    id: 'c40', word: 'gratitude', chunk: 'express gratitude', meaning: '感激，感恩之心', phonetic: '/ˈɡrætɪtjuːd/',
    exampleEn: 'Writing down three good things daily builds gratitude.', exampleZh: '每天写下三件好事能培养感恩之心。',
    level: 'L4', formsSummary: 'grateful (adj.) / gratefully (adv.)',
    repetition: 0, interval: 0, easeFactor: 2.5, nextReviewAt: now - 1000,
  },
];

export const SEED_SPEAK_SCRIPTS: SpeakScript[] = [
  {
    id: 'sp-1',
    title: '老友记经典开场：Coffee Shop Catch-up',
    mode: 'clip',
    tag: '影视剧切片',
    level: 'L1',
    lines: [
      { id: 'sp1-1', speaker: 'Rachel', en: 'How have you been? It feels like forever!', zh: '你最近怎么样？感觉好久不见了！', idioms: ['How have you been', 'feels like forever'] },
      { id: 'sp1-2', speaker: 'Monica', en: "I've been super busy, but I finally caught up on sleep.", zh: '我最近超忙，不过终于把觉补回来了。', idioms: ['caught up on'] },
    ],
  },
  {
    id: 'sp-2',
    title: '脱口秀幽默：Phone Battery Anxiety',
    mode: 'clip',
    tag: '综艺脱口秀',
    level: 'L2',
    lines: [
      { id: 'sp2-1', speaker: 'Host', en: 'Nothing scares me more than seeing my phone drop to one percent.', zh: '没有什么比看到手机电量掉到 1% 更让我害怕的了。', idioms: ['Nothing scares me more than'] },
      { id: 'sp2-2', speaker: 'Host', en: 'Suddenly I become an Olympic sprinter looking for a charger.', zh: '突然间我就变成了找充电器的奥运短跑选手。', idioms: ['looking for'] },
    ],
  },
  {
    id: 'sp-3',
    title: 'TED 演讲金句：Power of Yet',
    mode: 'clip',
    tag: '经典演讲',
    level: 'L3',
    lines: [
      { id: 'sp3-1', speaker: 'Speaker', en: "When you can't solve a problem, just add the word 'yet'.", zh: '当你解决不了某个问题时，只要加上“暂时还没有”这个词。', idioms: ['the power of yet'] },
      { id: 'sp3-2', speaker: 'Speaker', en: 'It shifts your mindset from fixed to resilient.', zh: '它会把你的心态从固守转变为有韧性。', idioms: ['shifts your mindset'] },
    ],
  },
  {
    id: 'sp-4',
    title: '疯狂动物城：Try Everything',
    mode: 'clip',
    tag: '趣味动画',
    level: 'L1',
    lines: [
      { id: 'sp4-1', speaker: 'Judy', en: "I won't give up, no I won't give in till I reach the end.", zh: '我不会放弃，不会屈服，直到我抵达终点。', idioms: ['give up', 'give in'] },
      { id: 'sp4-2', speaker: 'Judy', en: 'I will make mistakes, and then I will learn from them.', zh: '我会犯错，然后我会从错误中学习。', idioms: ['learn from'] },
    ],
  },
  {
    id: 'sp-5',
    title: '当幸福来敲门：Never Give Up',
    mode: 'clip',
    tag: '影视剧切片',
    level: 'L3',
    lines: [
      { id: 'sp5-1', speaker: 'Chris', en: 'If you want something, go get it. Period.', zh: '如果你想要什么，就去争取。就这样。', idioms: ['go get it', 'Period'] },
    ],
  },
  {
    id: 'sp-6',
    title: '雅思 Part 1：Hometown & Daily Routine',
    mode: 'ielts',
    tag: '雅思 Part 1',
    level: 'L2',
    lines: [
      { id: 'sp6-1', speaker: 'Candidate', en: 'I live in a vibrant city which is famous for its street food.', zh: '我住在一座充满活力的城市，它以街头美食闻名。', idioms: ['vibrant city', 'famous for'] },
      { id: 'sp6-2', speaker: 'Candidate', en: 'To be honest, my favorite part of the day is taking an evening walk.', zh: '老实说，我一天中最喜欢的时刻就是晚上散步。', idioms: ['To be honest'] },
    ],
  },
  {
    id: 'sp-7',
    title: '雅思 Part 1：Work or Studies',
    mode: 'ielts',
    tag: '雅思 Part 1',
    level: 'L2',
    lines: [
      { id: 'sp7-1', speaker: 'Candidate', en: 'Although my schedule can be hectic, I try to keep a good work-life balance.', zh: '虽然我的日程有时很忙，但我尽量保持工作与生活的平衡。', idioms: ['hectic', 'work-life balance'] },
    ],
  },
  {
    id: 'sp-8',
    title: '雅思 Part 2：Describe a Skill You Learned',
    mode: 'ielts',
    tag: '雅思 Part 2',
    level: 'L3',
    lines: [
      { id: 'sp8-1', speaker: 'Candidate', en: 'Last year I decided to pick up digital sketching in my spare time.', zh: '去年我决定在业余时间学习数字素描。', idioms: ['pick up', 'in my spare time'] },
      { id: 'sp8-2', speaker: 'Candidate', en: 'At first I felt overwhelmed, but practicing daily helped me make a real breakthrough.', zh: '起初我感到不知所措，但每天练习帮我取得了真正的突破。', idioms: ['feel overwhelmed', 'make a breakthrough'] },
    ],
  },
  {
    id: 'sp-9',
    title: '雅思 Part 3：Technology & Focus',
    mode: 'ielts',
    tag: '雅思 Part 3',
    level: 'L4',
    lines: [
      { id: 'sp9-1', speaker: 'Candidate', en: 'From my perspective, smartphones are a double-edged sword for modern learners.', zh: '在我看来，智能手机对现代学习者来说是一把双刃剑。', idioms: ['From my perspective', 'double-edged sword'] },
      { id: 'sp9-2', speaker: 'Candidate', en: 'Only when we set clear boundaries can technology truly boost our productivity.', zh: '只有当我们设定清晰的边界时，科技才能真正提升效率。', idioms: ['set clear boundaries', 'boost productivity'] },
    ],
  },
  {
    id: 'sp-10',
    title: '雅思 Part 3：Lifelong Learning',
    mode: 'ielts',
    tag: '雅思 Part 3',
    level: 'L4',
    lines: [
      { id: 'sp10-1', speaker: 'Candidate', en: 'In a rapidly changing world, staying curious and resilient is far more valuable than memorizing facts.', zh: '在这个快速变化的世界里，保持好奇心与韧性比死记硬背更有价值。', idioms: ['rapidly changing', 'staying curious'] },
    ],
  },
];

// 单词拆弹 & 你画我猜分级词库
export const GAME_WORD_BANK: Record<Level, { bombCombos: string[]; drawWords: Array<{ word: string; hint: string }> }> = {
  L1: {
    bombCombos: ['ca', 'st', 'ch', 'pl', 'tr', 'ma', 'bo', 'ha'],
    drawWords: [
      { word: 'apple', hint: '一种常见水果' },
      { word: 'bicycle', hint: '两轮交通工具' },
      { word: 'coffee', hint: '提神热饮' },
      { word: 'umbrella', hint: '下雨天用' },
      { word: 'guitar', hint: '六弦乐器' },
    ],
  },
  L2: {
    bombCombos: ['pr', 'sh', 'th', 'gr', 'fl', 'cl', 'br', 'sp'],
    drawWords: [
      { word: 'mountain', hint: '户外爬山' },
      { word: 'camera', hint: '拍照设备' },
      { word: 'sandwich', hint: '两片面包夹馅' },
      { word: 'rainbow', hint: '雨后天空七彩' },
      { word: 'backpack', hint: '双肩书包' },
    ],
  },
  L3: {
    bombCombos: ['cr', 'ex', 'qu', 'ph', 'str', 'thr', 'sc', 'kn'],
    drawWords: [
      { word: 'telescope', hint: '看星星的工具' },
      { word: 'lighthouse', hint: '海边指引船只' },
      { word: 'parachute', hint: '高空跳伞' },
      { word: 'microscope', hint: '观察细胞' },
      { word: 'compass', hint: '辨别方向' },
    ],
  },
  L4: {
    bombCombos: ['psy', 'chr', 'sym', 'hyp', 'epi', 'trans', 'inter', 'sub'],
    drawWords: [
      { word: 'hourglass', hint: '沙漏计时' },
      { word: 'pendulum', hint: '钟摆' },
      { word: 'silhouette', hint: '人物剪影' },
      { word: 'labyrinth', hint: '复杂迷宫' },
      { word: 'aurora', hint: '极光' },
    ],
  },
};

export const BOSS_RAID_QUESTIONS: Array<{
  level: Level;
  clue: string;
  options: string[];
  answerIndex: number;
}> = [
  { level: 'L1', clue: 'Something you drink in the morning to wake up.', options: ['Coffee', 'Pillow', 'Hammer', 'Blanket'], answerIndex: 0 },
  { level: 'L1', clue: 'The opposite of "give up" when facing a hard task.', options: ['Keep going', 'Sleep in', 'Run away', 'Forget it'], answerIndex: 0 },
  { level: 'L2', clue: 'A person who delays tasks until the very last minute.', options: ['Procrastinator', 'Astronaut', 'Chef', 'Architect'], answerIndex: 0 },
  { level: 'L2', clue: 'An idiom meaning "something is very easy to do".', options: ['A piece of cake', 'Under the weather', 'Break a leg', 'Hit the sack'], answerIndex: 0 },
  { level: 'L3', clue: 'Able to recover quickly from difficulties and setbacks.', options: ['Resilient', 'Fragile', 'Hesitant', 'Indifferent'], answerIndex: 0 },
  { level: 'L3', clue: 'A sudden important discovery or progress.', options: ['Breakthrough', 'Breakdown', 'Shortcut', 'Detour'], answerIndex: 0 },
  { level: 'L4', clue: 'Habits or methods that can be maintained in the long run.', options: ['Sustainable', 'Temporary', 'Arbitrary', 'Obsolete'], answerIndex: 0 },
  { level: 'L4', clue: 'Genuine and true to one’s own voice rather than fake.', options: ['Authentic', 'Superficial', 'Ambiguous', 'Redundant'], answerIndex: 0 },
];
