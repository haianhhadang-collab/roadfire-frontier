// LIT Education: shared vocabulary set (English + Chinese) for game prototypes.
// One entry per word. pic = emoji picture shown in-game; vi = Vietnamese meaning.
// Format is shared across games: {id, topic, pic, en, zh, py (pinyin with tone marks), tones, vi}.
window.LIT_VOCAB = {
  version: 1,
  words: [
    // Fruit / 水果
    { id: 'apple', topic: 'fruit', pic: '🍎', en: 'apple', zh: '苹果', py: 'píngguǒ', tones: [2, 3], vi: 'quả táo' },
    { id: 'banana', topic: 'fruit', pic: '🍌', en: 'banana', zh: '香蕉', py: 'xiāngjiāo', tones: [1, 1], vi: 'quả chuối' },
    { id: 'grapes', topic: 'fruit', pic: '🍇', en: 'grapes', zh: '葡萄', py: 'pútao', tones: [2, 0], vi: 'quả nho' },
    { id: 'orange', topic: 'fruit', pic: '🍊', en: 'orange', zh: '橙子', py: 'chéngzi', tones: [2, 0], vi: 'quả cam' },
    { id: 'watermelon', topic: 'fruit', pic: '🍉', en: 'watermelon', zh: '西瓜', py: 'xīguā', tones: [1, 1], vi: 'dưa hấu' },
    { id: 'strawberry', topic: 'fruit', pic: '🍓', en: 'strawberry', zh: '草莓', py: 'cǎoméi', tones: [3, 2], vi: 'dâu tây' },
    // Animals / 动物
    { id: 'cat', topic: 'animal', pic: '🐱', en: 'cat', zh: '猫', py: 'māo', tones: [1], vi: 'con mèo' },
    { id: 'dog', topic: 'animal', pic: '🐶', en: 'dog', zh: '狗', py: 'gǒu', tones: [3], vi: 'con chó' },
    { id: 'fish', topic: 'animal', pic: '🐟', en: 'fish', zh: '鱼', py: 'yú', tones: [2], vi: 'con cá' },
    { id: 'bird', topic: 'animal', pic: '🐦', en: 'bird', zh: '鸟', py: 'niǎo', tones: [3], vi: 'con chim' },
    { id: 'horse', topic: 'animal', pic: '🐴', en: 'horse', zh: '马', py: 'mǎ', tones: [3], vi: 'con ngựa' },
    { id: 'rabbit', topic: 'animal', pic: '🐰', en: 'rabbit', zh: '兔子', py: 'tùzi', tones: [4, 0], vi: 'con thỏ' },
    { id: 'elephant', topic: 'animal', pic: '🐘', en: 'elephant', zh: '大象', py: 'dàxiàng', tones: [4, 4], vi: 'con voi' },
    { id: 'monkey', topic: 'animal', pic: '🐵', en: 'monkey', zh: '猴子', py: 'hóuzi', tones: [2, 0], vi: 'con khỉ' },
    // Vehicles / 交通工具
    { id: 'car', topic: 'vehicle', pic: '🚗', en: 'car', zh: '汽车', py: 'qìchē', tones: [4, 1], vi: 'xe ô tô' },
    { id: 'bus', topic: 'vehicle', pic: '🚌', en: 'bus', zh: '公共汽车', py: 'gōnggòng qìchē', tones: [1, 4, 4, 1], vi: 'xe buýt' },
    { id: 'bike', topic: 'vehicle', pic: '🚲', en: 'bike', zh: '自行车', py: 'zìxíngchē', tones: [4, 2, 1], vi: 'xe đạp' },
    { id: 'train', topic: 'vehicle', pic: '🚆', en: 'train', zh: '火车', py: 'huǒchē', tones: [3, 1], vi: 'tàu hỏa' },
    { id: 'plane', topic: 'vehicle', pic: '✈️', en: 'plane', zh: '飞机', py: 'fēijī', tones: [1, 1], vi: 'máy bay' },
    { id: 'boat', topic: 'vehicle', pic: '⛵', en: 'boat', zh: '船', py: 'chuán', tones: [2], vi: 'con thuyền' },
    // Nature / 自然
    { id: 'sun', topic: 'nature', pic: '☀️', en: 'sun', zh: '太阳', py: 'tàiyáng', tones: [4, 2], vi: 'mặt trời' },
    { id: 'moon', topic: 'nature', pic: '🌙', en: 'moon', zh: '月亮', py: 'yuèliang', tones: [4, 0], vi: 'mặt trăng' },
    { id: 'star', topic: 'nature', pic: '⭐', en: 'star', zh: '星星', py: 'xīngxing', tones: [1, 0], vi: 'ngôi sao' },
    { id: 'tree', topic: 'nature', pic: '🌳', en: 'tree', zh: '树', py: 'shù', tones: [4], vi: 'cái cây' },
    { id: 'flower', topic: 'nature', pic: '🌸', en: 'flower', zh: '花', py: 'huā', tones: [1], vi: 'bông hoa' },
    { id: 'rain', topic: 'nature', pic: '🌧️', en: 'rain', zh: '雨', py: 'yǔ', tones: [3], vi: 'mưa' },
    // Things / 东西
    { id: 'book', topic: 'thing', pic: '📖', en: 'book', zh: '书', py: 'shū', tones: [1], vi: 'quyển sách' },
    { id: 'ball', topic: 'thing', pic: '⚽', en: 'ball', zh: '球', py: 'qiú', tones: [2], vi: 'quả bóng' },
    { id: 'clock', topic: 'thing', pic: '⏰', en: 'clock', zh: '钟', py: 'zhōng', tones: [1], vi: 'đồng hồ' },
    { id: 'house', topic: 'thing', pic: '🏠', en: 'house', zh: '房子', py: 'fángzi', tones: [2, 0], vi: 'ngôi nhà' },
    { id: 'hat', topic: 'thing', pic: '🎩', en: 'hat', zh: '帽子', py: 'màozi', tones: [4, 0], vi: 'cái mũ' },
    { id: 'cake', topic: 'thing', pic: '🎂', en: 'cake', zh: '蛋糕', py: 'dàngāo', tones: [4, 1], vi: 'bánh ngọt' }
  ]
};
