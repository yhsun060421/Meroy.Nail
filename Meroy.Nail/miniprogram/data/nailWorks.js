// 美甲作品数据 - 所有分类整合
// 数据结构：
// - id: 作品ID
// - name: 作品名称
// - image: 主图图片
// - images: 所有图片数组（可多张）
// - tags: 标签数组
// - category: 分类
// - description: 描述

const nailWorks = [
  // 手绘系列
  {
    id: 'handpaint_001',
    name: '可爱小熊',
    image: '/images/nail-styles/handpaint/hp001.jpg',
    images: [
      '/images/nail-styles/handpaint/hp001.jpg',
      '/images/nail-styles/handpaint/hp002.jpg',
      '/images/nail-styles/handpaint/hp003.jpg'
    ],
    tags: ['手绘', '可爱', '卡通', '小熊'],
    category: 'handpaint',
    description: '萌系小熊手绘图案'
  },
  {
    id: 'handpaint_002',
    name: '清新花卉',
    image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=花卉手绘',
    images: ['https://via.placeholder.com/400x400/FFB6C1/ffffff?text=花卉手绘'],
    tags: ['手绘', '花卉', '清新', '优雅'],
    category: 'handpaint',
    description: '精致花卉手绘'
  },
  {
    id: 'handpaint_003',
    name: '梦幻星空',
    image: 'https://via.placeholder.com/400x400/9370DB/ffffff?text=星空手绘',
    images: ['https://via.placeholder.com/400x400/9370DB/ffffff?text=星空手绘'],
    tags: ['手绘', '星空', '梦幻', '神秘'],
    category: 'handpaint',
    description: '浪漫星空主题手绘'
  },
  {
    id: 'handpaint_004',
    name: '萌系猫咪',
    image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=猫咪手绘',
    images: ['https://via.placeholder.com/400x400/FFB6C1/ffffff?text=猫咪手绘'],
    tags: ['手绘', '猫咪', '可爱', '萌系'],
    category: 'handpaint',
    description: '超萌猫咪图案'
  },
  {
    id: 'handpaint_005',
    name: '唯美蝴蝶',
    image: 'https://via.placeholder.com/400x400/FF69B4/ffffff?text=蝴蝶手绘',
    images: ['https://via.placeholder.com/400x400/FF69B4/ffffff?text=蝴蝶手绘'],
    tags: ['手绘', '蝴蝶', '浪漫', '唯美'],
    category: 'handpaint',
    description: '唯美蝴蝶手绘'
  },

  // 渐变系列
  {
    id: 'gradient_001',
    name: '粉色渐变',
    image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=粉色晕染',
    images: ['https://via.placeholder.com/400x400/FFB6C1/ffffff?text=粉色晕染'],
    tags: ['渐变', '晕染', '粉色', '温柔'],
    category: 'gradient',
    description: '温柔粉色渐变晕染'
  },
  {
    id: 'gradient_002',
    name: '紫色浪漫',
    image: 'https://via.placeholder.com/400x400/DDA0DD/ffffff?text=紫色晕染',
    images: ['https://via.placeholder.com/400x400/DDA0DD/ffffff?text=紫色晕染'],
    tags: ['渐变', '晕染', '紫色', '神秘'],
    category: 'gradient',
    description: '神秘紫色渐变'
  },
  {
    id: 'gradient_003',
    name: '清爽蓝色',
    image: 'https://via.placeholder.com/400x400/87CEEB/ffffff?text=蓝色晕染',
    images: ['https://via.placeholder.com/400x400/87CEEB/ffffff?text=蓝色晕染'],
    tags: ['渐变', '晕染', '蓝色', '清新'],
    category: 'gradient',
    description: '清爽蓝色渐变'
  },
  {
    id: 'gradient_004',
    name: '红白经典',
    image: 'https://via.placeholder.com/400x400/FFA07A/ffffff?text=红白渐变',
    images: ['https://via.placeholder.com/400x400/FFA07A/ffffff?text=红白渐变'],
    tags: ['渐变', '渐变', '红白', '经典'],
    category: 'gradient',
    description: '经典红白渐变'
  },
  {
    id: 'gradient_005',
    name: '彩虹梦幻',
    image: 'https://via.placeholder.com/400x400/FF69B4/ffffff?text=彩虹渐变',
    images: ['https://via.placeholder.com/400x400/FF69B4/ffffff?text=彩虹渐变'],
    tags: ['渐变', '彩虹', '梦幻', '彩色'],
    category: 'gradient',
    description: '鲜艳彩虹渐变'
  },

  // 猫眼系列
  {
    id: 'cateye_001',
    name: '银色猫眼',
    image: 'https://via.placeholder.com/400x400/C0C0C0/ffffff?text=银色猫眼',
    images: ['https://via.placeholder.com/400x400/C0C0C0/ffffff?text=银色猫眼'],
    tags: ['猫眼', '银色', '高级', '闪亮'],
    category: 'cateye',
    description: '高级银色猫眼光泽'
  },
  {
    id: 'cateye_002',
    name: '金色奢华',
    image: 'https://via.placeholder.com/400x400/FFD700/ffffff?text=金色猫眼',
    images: ['https://via.placeholder.com/400x400/FFD700/ffffff?text=金色猫眼'],
    tags: ['猫眼', '金色', '奢华', '闪耀'],
    category: 'cateye',
    description: '奢华金色猫眼'
  },
  {
    id: 'cateye_003',
    name: '彩色猫眼',
    image: 'https://via.placeholder.com/400x400/FF69B4/ffffff?text=彩色猫眼',
    images: ['https://via.placeholder.com/400x400/FF69B4/ffffff?text=彩色猫眼'],
    tags: ['猫眼', '彩色', '独特', '时尚'],
    category: 'cateye',
    description: '独特彩色猫眼'
  },

  // 腮红系列
  {
    id: 'blush_001',
    name: '蜜桃腮红',
    image: 'https://via.placeholder.com/400x400/FFCCCB/ffffff?text=蜜桃腮红',
    images: ['https://via.placeholder.com/400x400/FFCCCB/ffffff?text=蜜桃腮红'],
    tags: ['腮红', '蜜桃', '甜美', '少女'],
    category: 'blush',
    description: '甜美蜜桃腮红'
  },
  {
    id: 'blush_002',
    name: '樱花浪漫',
    image: 'https://via.placeholder.com/400x400/FFB7C5/ffffff?text=樱花腮红',
    images: ['https://via.placeholder.com/400x400/FFB7C5/ffffff?text=樱花腮红'],
    tags: ['腮红', '樱花', '浪漫', '温柔'],
    category: 'blush',
    description: '浪漫樱花腮红'
  },

  // 贴纸系列
  {
    id: 'sticker_001',
    name: '卡通贴纸',
    image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=卡通贴纸',
    images: ['https://via.placeholder.com/400x400/FFB6C1/ffffff?text=卡通贴纸'],
    tags: ['贴纸', '卡通', '可爱', '趣味'],
    category: 'sticker',
    description: '超Q卡通贴纸'
  },
  {
    id: 'sticker_002',
    name: '星星贴纸',
    image: 'https://via.placeholder.com/400x400/FFD700/ffffff?text=星星贴纸',
    images: ['https://via.placeholder.com/400x400/FFD700/ffffff?text=星星贴纸'],
    tags: ['贴纸', '星星', '闪亮', '梦幻'],
    category: 'sticker',
    description: '闪亮星星贴纸'
  },

  // 粘钻系列
  {
    id: 'diamond_001',
    name: '简约粘钻',
    image: 'https://via.placeholder.com/400x400/E0FFFF/ffffff?text=简约粘钻',
    images: ['https://via.placeholder.com/400x400/E0FFFF/ffffff?text=简约粘钻'],
    tags: ['粘钻', '简约', '闪亮', '日常'],
    category: 'diamond',
    description: '简约粘钻设计'
  },
  {
    id: 'diamond_002',
    name: '奢华满钻',
    image: 'https://via.placeholder.com/400x400/FFFFFF/000000?text=奢华粘钻',
    images: ['https://via.placeholder.com/400x400/FFFFFF/000000?text=奢华粘钻'],
    tags: ['粘钻', '奢华', '派对', '闪亮'],
    category: 'diamond',
    description: '奢华满钻款式'
  }
];

// 所有可用标签 - 仅展示七大主要标签
const allTags = [
  '手绘', '渐变', '晕染', '猫眼', '腮红', '贴纸', '粘钻'
];

module.exports = {
  nailWorks: nailWorks,
  allTags: allTags
};
