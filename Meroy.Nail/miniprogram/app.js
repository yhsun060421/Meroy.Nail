// app.js
const { CLOUD_ENV } = require('./config/appConfig.js');

App({
  onLaunch: function () {
    this.globalData = {
      env: CLOUD_ENV,
      debugMode: this._isDevelopment(),
      membershipTypes: null,
      membershipTypesLoading: false,
      membershipTypesPromise: null,
      posters: null,
      postersLoading: false,
      postersPromise: null,
      prices: null,
      pricesLoading: false,
      pricesPromise: null
    };

    if (wx.cloud) {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
    }

    setTimeout(() => {
      this._initDeviceInfo();
    }, 100);

    this.preloadMembershipTypes();
  },

  _isDevelopment() {
    try {
      const accountInfo = wx.getAccountInfoSync();
      const envVersion = accountInfo?.miniProgram?.envVersion;
      return envVersion === 'develop' || envVersion === 'trial';
    } catch (e) {
      return false;
    }
  },

  _initDeviceInfo() {
    try {
      const deviceInfo = wx.getDeviceInfo();
      this.globalData.deviceInfo = deviceInfo;
      const isHarmonyOS = deviceInfo.platform === 'harmonyos';
      this.globalData.isHarmonyOS = isHarmonyOS;
      const systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
    } catch (e) {
      const systemInfo = wx.getSystemInfoSync();
      this.globalData.systemInfo = systemInfo;
    }
  },

  preloadMembershipTypes() {
    if (this.globalData.membershipTypesLoading || this.globalData.membershipTypesPromise) {
      return this.globalData.membershipTypesPromise;
    }

    this.globalData.membershipTypesLoading = true;

    this.globalData.membershipTypesPromise = wx.cloud.callFunction({
      name: 'memberFunctions',
      data: { type: 'getMembershipTypes' }
    }).then(res => {
      this.globalData.membershipTypesLoading = false;
      if (res.result && res.result.success && res.result.data) {
        this.globalData.membershipTypes = res.result.data;
        try {
          wx.setStorageSync('membershipTypes', {
            data: res.result.data,
            timestamp: Date.now()
          });
        } catch (e) {}
        return res.result.data;
      }
      return null;
    }).catch(err => {
      this.globalData.membershipTypesLoading = false;
      return null;
    });

    return this.globalData.membershipTypesPromise;
  },

  getMembershipTypes() {
    if (this.globalData.membershipTypes) {
      return Promise.resolve(this.globalData.membershipTypes);
    }

    if (this.globalData.membershipTypesPromise) {
      return this.globalData.membershipTypesPromise;
    }

    try {
      const cached = wx.getStorageSync('membershipTypes');
      if (cached && cached.data && (Date.now() - cached.timestamp < 5 * 60 * 1000)) {
        this.globalData.membershipTypes = cached.data;
        return Promise.resolve(cached.data);
      }
    } catch (e) {}

    return this.preloadMembershipTypes();
  },

  getDefaultMembershipTypes() {
    return [
      {
        type: 'none',
        name: '无会员',
        icon: '🌸',
        price: 0,
        displayPrice: 0,
        period: '永久',
        periodText: '',
        badge: '',
        description: '基础用户，可使用基本预约功能',
        benefits: [
          { text: '在线预约服务', included: true },
          { text: '查看预约记录', included: true },
          { text: '免费美甲次数', included: false },
          { text: '优先预约', included: false },
          { text: '专属折扣', included: false }
        ]
      },
      {
        type: 'monthly',
        name: '月会员',
        icon: '💎',
        price: 99,
        displayPrice: 99,
        period: '月',
        originalPrice: 99,
        periodText: '',
        badge: '推荐',
        saveTip: '',
        description: '月度会员，享受基础会员权益',
        benefits: [
          { text: '在线预约服务', included: true },
          { text: '查看预约记录', included: true },
          { text: '每月3次免费美甲', included: true },
          { text: '优先预约', included: false },
          { text: '专属折扣', included: false }
        ]
      },
      {
        type: 'monthly_super',
        name: '月超级会员',
        icon: '👑',
        price: 199,
        displayPrice: 199,
        period: '月',
        originalPrice: 199,
        periodText: '',
        badge: '超值',
        saveTip: '',
        description: '月度超级会员，享受更多权益',
        benefits: [
          { text: '在线预约服务', included: true },
          { text: '查看预约记录', included: true },
          { text: '每月5次免费美甲', included: true },
          { text: '优先预约', included: true },
          { text: '专属折扣', included: false }
        ]
      },
      {
        type: 'yearly',
        name: '年会员',
        icon: '🌟',
        price: 999,
        displayPrice: 999,
        period: '年',
        originalPrice: 1188,
        periodText: '省16%',
        badge: '省16%',
        saveTip: '省16%',
        description: '年度会员，超值优惠',
        benefits: [
          { text: '在线预约服务', included: true },
          { text: '查看预约记录', included: true },
          { text: '每月4次免费美甲', included: true },
          { text: '优先预约', included: true },
          { text: '专属折扣', included: true }
        ]
      },
      {
        type: 'yearly_super',
        name: '年超级会员',
        icon: '🏆',
        price: 1999,
        displayPrice: 1999,
        period: '年',
        originalPrice: 2388,
        periodText: '省16%',
        badge: '最划算',
        saveTip: '省16%',
        description: '年度超级会员，尊享全部权益',
        benefits: [
          { text: '在线预约服务', included: true },
          { text: '查看预约记录', included: true },
          { text: '每月8次免费美甲', included: true },
          { text: '优先预约', included: true },
          { text: '专属折扣', included: true },
          { text: '生日特惠', included: true }
        ]
      }
    ];
  },

  getPosters() {
    if (this.globalData.posters) {
      return Promise.resolve(this.globalData.posters);
    }

    if (this.globalData.postersPromise) {
      return this.globalData.postersPromise;
    }

    try {
      const cached = wx.getStorageSync('posters');
      if (cached && cached.data && (Date.now() - cached.timestamp < 5 * 60 * 1000)) {
        this.globalData.posters = cached.data;
        return Promise.resolve(cached.data);
      }
    } catch (e) {}

    return this.preloadPosters();
  },

  preloadPosters() {
    if (this.globalData.postersLoading || this.globalData.postersPromise) {
      return this.globalData.postersPromise;
    }

    this.globalData.postersLoading = true;

    this.globalData.postersPromise = wx.cloud.callFunction({
      name: 'posterFunctions',
      data: { type: 'getActivePosters' }
    }).then(res => {
      this.globalData.postersLoading = false;
      if (res.result && res.result.success && res.result.data) {
        this.globalData.posters = res.result.data;
        try {
          wx.setStorageSync('posters', {
            data: res.result.data,
            timestamp: Date.now()
          });
        } catch (e) {}
        return res.result.data;
      }
      return [];
    }).catch(err => {
      this.globalData.postersLoading = false;
      return [];
    });

    return this.globalData.postersPromise;
  },

  refreshPosters() {
    this.globalData.posters = null;
    this.globalData.postersPromise = null;
    this.globalData.postersLoading = false;
    try {
      wx.removeStorageSync('posters');
    } catch (e) {}
    return this.preloadPosters();
  },

  getPrices() {
    if (this.globalData.prices) {
      return Promise.resolve(this.globalData.prices);
    }

    if (this.globalData.pricesPromise) {
      return this.globalData.pricesPromise;
    }

    try {
      const cached = wx.getStorageSync('prices');
      if (cached && cached.data && (Date.now() - cached.timestamp < 5 * 60 * 1000)) {
        this.globalData.prices = cached.data;
        return Promise.resolve(cached.data);
      }
    } catch (e) {}

    return this.preloadPrices();
  },

  preloadPrices() {
    if (this.globalData.pricesLoading || this.globalData.pricesPromise) {
      return this.globalData.pricesPromise;
    }

    this.globalData.pricesLoading = true;

    this.globalData.pricesPromise = wx.cloud.callFunction({
      name: 'priceFunctions',
      data: { type: 'getActivePrices' }
    }).then(res => {
      this.globalData.pricesLoading = false;
      if (res.result && res.result.success && res.result.data) {
        this.globalData.prices = res.result.data;
        try {
          wx.setStorageSync('prices', {
            data: res.result.data,
            timestamp: Date.now()
          });
        } catch (e) {}
        return res.result.data;
      }
      return [];
    }).catch(err => {
      this.globalData.pricesLoading = false;
      return [];
    });

    return this.globalData.pricesPromise;
  },

  refreshPrices() {
    this.globalData.prices = null;
    this.globalData.pricesPromise = null;
    this.globalData.pricesLoading = false;
    try {
      wx.removeStorageSync('prices');
    } catch (e) {}
    return this.preloadPrices();
  }
});
