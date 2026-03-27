// home.js - 新主页逻辑 - 门店信息 + 预约日历
const app = getApp();
const { DEFAULT_STORE, DEFAULT_TIME_RANGE } = require('../../config/appConfig.js');

// 引入模块
const storeModule = require('./modules/store');
const calendarModule = require('./modules/calendar');
const reservationModule = require('./modules/reservation');

// 辅助函数：只提取方法，排除 data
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
  // 合并所有模块的 data
  data: {
    ...storeModule.data,
    ...calendarModule.data,
    ...reservationModule.data,
    // 页面自身的 data
    userInfo: {},
    isLoggedIn: false,
    isAdmin: false,
    myAppointments: [],
    // 活动海报相关
    posters: [],
    posterUrls: [],
    // 时间段列表（点击日期后展开）
    timeSlots: [],
  },

  // 混入模块的方法
  ...pickMethods(storeModule),
  ...pickMethods(calendarModule),
  ...pickMethods(reservationModule),

  onLoad() {
    this.loadUserInfo();
    this.loadStores();
    this.loadPosters();
  },

  // 重写 loadStores，在门店加载完成后加载预约
  async loadStores() {
    const storeLoadStores = pickMethods(storeModule).loadStores;
    if (storeLoadStores) {
      await storeLoadStores.call(this);
    }
    if (this.data.isLoggedIn && this.data.store && this.data.store._id) {
      this.loadMyAppointments();
    }
  },

  onShow() {
    this.checkLoginStatus();
    this.loadAvailableDates('default');
    
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().updateCurrent();
    }
  },

  // ========== 用户信息 ==========
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo: userInfo,
        isLoggedIn: true
      });
    }
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.openid) {
      this.setData({
        isLoggedIn: true,
        isAdmin: userInfo.isAdmin || false
      });
      if (this.data.store && this.data.store._id) {
        this.loadMyAppointments();
      }
    } else {
      this.setData({ isLoggedIn: false });
    }
  },

  goToLogin() {
    wx.switchTab({ url: '/pages/user/index' });
  },

  // ========== 加载我的预约 ==========
  loadMyAppointments() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) return;

    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'getMyAppointments',
        openid: userInfo.openid,
        storeId: 'default'
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({ myAppointments: res.result.data });
      }
    }).catch(err => {
    });
  },

  // ========== 分享功能 ==========
  onShareAppMessage() {
    return {
      title: '七喵美甲 - 专业美甲服务',
      path: '/pages/home/index'
    };
  },

  // ========== 活动海报功能 ==========
  async loadPosters() {
    try {
      const posters = await app.refreshPosters();
      const posterUrls = posters.map(p => p.imageUrl);
      this.setData({
        posters: posters || [],
        posterUrls
      });
    } catch (err) {
      this.setData({
        posters: [],
        posterUrls: []
      });
    }
  },

  previewPosterImage(e) {
    const { url, urls } = e.currentTarget.dataset;
    wx.previewImage({
      current: url,
      urls: urls || [url]
    });
  },

  stopPropagation() {
  },

  // ========== 时间段选择功能 ==========
  selectTime(e) {
    const { time, available } = e.currentTarget.dataset;
    if (!available) return;

    this.setData({
      selectedTime: time
    });
  },
});
