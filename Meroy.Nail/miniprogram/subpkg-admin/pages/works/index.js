const app = getApp();

const listModule = require('./modules/list');
const formModule = require('./modules/form');
const tagsModule = require('./modules/tags');

function pickMethods(module) {
  const result = {};
  for (const key in module) {
    if (key !== 'data' && typeof module[key] === 'function') {
      result[key] = module[key];
    }
  }
  return result;
}

Page({
  data: {
    ...listModule.data,
    ...formModule.data,
    ...tagsModule.data,
    currentTab: 'list'
  },

  ...pickMethods(listModule),
  ...pickMethods(formModule),
  ...pickMethods(tagsModule),

  onLoad() {
    this.checkAdminPermission();
    this.loadCategories();
    this.loadWorks();
  },

  onShow() {
    this.loadWorks();
  },

  checkAdminPermission() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.isAdmin) {
      wx.showModal({
        title: '权限不足',
        content: '仅管理员可访问此页面',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
    }
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
    if (tab === 'tags') {
      this.loadCategories();
    }
  }
});
