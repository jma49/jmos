// What the pond says that the rest of the site doesn't: its words in
// Chinese and Japanese, and what it plays. The paragraphs may
// hold <i> and <a href="/os">; they are the owner's text, never a visitor's.

/**
 * The pond in Chinese, chosen with 中 apart from the look: the same words in plain, natural Chinese, set in the brush.
 * `{u}` is filled in by the script.
 */
export const ZH = {
  greetings: {
    night: ['这么晚，还没睡？', '夜深了，进来坐坐。'],
    morning: ['早上好。', '早，今天也来看鱼？'],
    afternoon: ['下午好。', '午后，坐一会儿吧。'],
    evening: ['晚上好。', '傍晚了，多待一会儿。'],
    any: ['欢迎来到池塘。', '你好呀。', '你找到这儿了。', '慢慢看，不着急。', '来了就坐一会儿。', '谢谢你来。'],
    // (one for each season the pond shows: spring, summer, autumn, winter)
    season: [['池塘醒过来了。'], ['小心荷叶。', '水正好，进来吧。'], ['叶子黄了。'], ['天冷了，进来暖暖。']]
  },
  say: '你是那条带红点的白色锦鲤。点一下水面，可以喂其他的鱼。',
  faces: '找找池塘别的样子',
  talk: '聊天',
  you: '你',
  visitor: '访客',
  firstLine: '留下第一句话',
  clock: { yours: '你的时间' },
  gauge: { label: '对焦深度', surface: '水面', koi: '锦鲤', bed: '池底' },
  ui: {
    close: '关闭',
    play: '播放音乐',
    pause: '暂停音乐',
    prev: '上一首',
    next: '下一首',
    soundOff: '关闭声音',
    soundOn: '打开声音',
    glassHide: '隐藏玻璃',
    glassShow: '显示玻璃',
    backWater: '回到水面',
    chapters: '章节',
    rooms: '聊天室',
    backTo: '返回{c}'
  },
  chapters: {
    music: '音乐',
    notes: '留言',
    chat: '聊天',
    account: '账号'
  } as Record<string, string>,
  music: {
    title: '在听',
    lede: '坂本龙一，多是钢琴，安静的时候我就放这些（其余的歌在<a href="/os">旧桌面</a>）。池塘的声音开关也管着它。',
    empty: '歌单正在来的路上。',
    unavailable: '暂时连不上 YouTube，音乐没法播放。'
  },
  notes: {
    title: '纸船',
    lede: '这是留言簿。留一句话，每天几条，它会变成纸船漂过池塘，路过的人都能看到。',
    placeholder: '留一句话',
    empty: '还没有纸船。',
    why: '后就能留言'
  },
  chat: {
    title: '聊天',
    placeholder: '对大家说点什么',
    empty: '这里还没人说话。',
    anyone: '谁都可以看，登录后可以发言。',
    you: '你是 {u}。友善一点，大家都看得到。',
    why: '后就能发言',
    rooms: { lobby: '大厅', music: '音乐', dev: '开发', photography: '摄影' } as Record<string, string>
  },
  account: {
    signIn: '登录',
    signUp: '注册',
    lede: '和<a href="/os">旧桌面</a>是同一个账号。',
    ledeUp: '用户名和密码就够了，找回邮箱可以不填。',
    signedIn: '已登录。你的锦鲤会带着你的名字，可以留言和聊天。',
    signOut: '退出登录',
    username: '用户名',
    password: '密码',
    recovery: '找回邮箱',
    optional: '（可选）',
    make: '注册',
    have: '已有账号',
    makeOne: '注册账号',
    closed: '这个版本的网站没有开放登录。'
  }
};

/**
 * The pond in Japanese, chosen with 日: the same words as ZH, in plain Japanese, set in Yuji Syuku and
 * Shippori Mincho (kana.css). Shaped like ZH so the script reads either the same way.
 */
export const JA: typeof ZH = {
  greetings: {
    night: ['夜更かしですね。', 'こんな時間に、ようこそ。'],
    morning: ['おはようございます。', 'おはよう。今日も鯉を見に？'],
    afternoon: ['こんにちは。', '午後のひととき、どうぞ。'],
    evening: ['こんばんは。', '夕方ですね。ゆっくりしていって。'],
    any: ['ようこそ、池へ。', 'こんにちは。', 'よく見つけましたね。', 'ゆっくりどうぞ。', '少し座っていきませんか。', '来てくれてありがとう。'],
    season: [['池が目を覚ましました。'], ['睡蓮に気をつけて。', '水はちょうどいいですよ。'], ['葉が色づいてきました。'], ['寒いですね。どうぞ中へ。']]
  },
  say: 'あなたは赤い斑点のある白い鯉です。水面に触れると、ほかの鯉に餌をあげられます。',
  faces: '池のほかの姿を探す',
  talk: 'チャット',
  you: 'あなた',
  visitor: 'お客さん',
  firstLine: '最初のひとことを',
  clock: { yours: 'あなたの時間' },
  gauge: { label: 'ピントの深さ', surface: '水面', koi: '鯉', bed: '池底' },
  ui: {
    close: '閉じる',
    play: '音楽を再生',
    pause: '音楽を一時停止',
    prev: '前の曲',
    next: '次の曲',
    soundOff: '音を消す',
    soundOn: '音を戻す',
    glassHide: 'ガラスを隠す',
    glassShow: 'ガラスを表示',
    backWater: '水面に帰る',
    chapters: '章',
    rooms: 'ルーム',
    backTo: '{c}に戻る'
  },
  chapters: {
    music: '音楽',
    notes: '伝言',
    chat: 'チャット',
    account: 'アカウント'
  },
  music: {
    title: 'いま聴いている曲',
    lede: 'くり返し聴いている曲です。<a href="/os">前のデスクトップ</a>と同じプレイリストで、池の音のスイッチでまとめて消せます。',
    empty: 'プレイリストを読み込んでいます。',
    unavailable: 'YouTube に接続できないため、いま音楽を再生できません。'
  },
  notes: {
    title: '紙の舟',
    lede: 'ゲストブックです。ひとこと残すと紙の舟になって池を渡り、通りかかった人が読めます。一日に数件まで。',
    placeholder: 'ひとこと残す',
    empty: '紙の舟はまだありません。',
    why: 'すると書き込めます'
  },
  chat: {
    title: 'チャット',
    placeholder: 'みんなにひとこと',
    empty: 'まだ誰も話していません。',
    anyone: '誰でも読めます。話すにはサインインしてください。',
    you: 'あなたは {u} です。みんなに見えるので、やさしい言葉で。',
    why: 'すると話せます',
    rooms: { lobby: 'ロビー', music: '音楽', dev: '開発', photography: '写真' }
  },
  account: {
    signIn: 'サインイン',
    signUp: '新規登録',
    lede: '<a href="/os">前のデスクトップ</a>と同じアカウントです。',
    ledeUp: 'ユーザー名とパスワードだけで作れます。復旧用のメールは任意です。',
    signedIn: 'サインインしています。あなたの鯉に名前がつき、伝言とチャットができます。',
    signOut: 'サインアウト',
    username: 'ユーザー名',
    password: 'パスワード',
    recovery: '復旧用のメール',
    optional: '（任意）',
    make: '登録する',
    have: 'アカウントを持っています',
    makeOne: 'アカウントを作る',
    closed: 'このサイトでは、いまサインインできません。'
  }
};

/**
 * What the pond plays: Ryuichi Sakamoto only, quiet piano for the water. The desktop's iPod keeps the
 * whole library. These come first, in this order; the songs not in the library (`/api/songs`, or
 * src/data/songs.json) are named here, all official uploads. After them, the rest of his songs the
 * library has. Sakamoto's songs are found by artist.
 */
// `lead` is the first song's name, shown in the contents before the library has loaded (it loads when
// the music is opened or played)
export const POND_MUSIC: {
  artist: RegExp;
  lead: { title: string; artist: string };
  first: string[];
  extra: { id: string; title: string; artist: string; album: string }[];
} = {
  artist: /sakamoto|坂本/i,
  lead: { title: 'aqua', artist: 'Ryuichi Sakamoto' },
  first: ['SJcbMTz2oNw', 'ELJf83TelA0', 'pygwK0sBUdM', 'n6OqLXvri3M', 'jHC_yMY9N0I', '__aJL8i1kL4', 'Se8cQsuBhaA', 'n59qeMSCAgA'],
  extra: [
    { id: 'ELJf83TelA0', title: 'Merry Christmas Mr. Lawrence', artist: 'Ryuichi Sakamoto', album: 'Playing the Piano 2022' },
    { id: 'pygwK0sBUdM', title: 'andata', artist: 'Ryuichi Sakamoto', album: 'async' },
    { id: 'n6OqLXvri3M', title: 'solari', artist: 'Ryuichi Sakamoto', album: 'async' },
    { id: '__aJL8i1kL4', title: 'The Sheltering Sky', artist: 'Ryuichi Sakamoto', album: 'The Sheltering Sky' },
    { id: 'Se8cQsuBhaA', title: '20220304', artist: 'Ryuichi Sakamoto', album: '12' }
  ]
};
