const app = getApp();
const { CUSTOMER_SERVICE, DEFAULT_AVATAR } = require('../../config/appConfig.js');

const authModule = require('./modules/auth');
const adminModule = require('./modules/admin');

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
    ...authModule.data,
    ...adminModule.data,
    isLoggedIn: false,
    userInfo: {},
    membershipInfo: null,
    hasMembership: false,
    isLoadingMembership: false
  },

  ...pickMethods(authModule),
  ...pickMethods(adminModule),

  onLoad() {
    this.checkLoginStatus();
  },

  onShow() {
    this.checkLoginStatus();
    this.loadMembershipInfo();
    const pendingActionsCount = wx.getStorageSync('pendingActionsCount') || 0;
    this.setData({ pendingActionsCount });
    
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().updateCurrent();
    }
  },

  onHide() {
    if (this.data.avatarChooseTimer) {
      clearTimeout(this.data.avatarChooseTimer);
    }
  },

  onUnload() {
    if (this.data.avatarChooseTimer) {
      clearTimeout(this.data.avatarChooseTimer);
    }
  },



  saveUserAndLogin(userInfo) {
    wx.cloud.callFunction({
      name: 'userFunctions',
      data: {
        type: 'getUserInfo',
        openid: userInfo.openid
      },
      success: (res) => {
        let finalUserInfo = userInfo;
        let isAdmin = false;

        if (res.result && res.result.success && res.result.data) {
          finalUserInfo = res.result.data;
          isAdmin = finalUserInfo.isAdmin || false;
        }

        finalUserInfo.isAdmin = isAdmin;
        wx.setStorageSync('userInfo', finalUserInfo);

        this.setData({
          isLoggedIn: true,
          userInfo: finalUserInfo,
          isAdmin: isAdmin,
          showLoginModal: false
        });

        wx.hideLoading();
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });

        this.showTabBar();
      },
      fail: (err) => {
        wx.setStorageSync('userInfo', userInfo);
        this.setData({
          isLoggedIn: true,
          userInfo: userInfo,
          isAdmin: false,
          showLoginModal: false
        });
        wx.hideLoading();
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        this.showTabBar();
      }
    });
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.openid) {
      this.setData({
        isLoggedIn: true,
        userInfo: userInfo,
        isAdmin: userInfo.isAdmin || false
      });

      wx.cloud.callFunction({
        name: 'userFunctions',
        data: {
          type: 'getUserInfo',
          openid: userInfo.openid
        },
        success: (res) => {
          if (res.result && res.result.success && res.result.data) {
            const latestUserInfo = res.result.data;
            const isAdmin = latestUserInfo.isAdmin || false;
            latestUserInfo.isAdmin = isAdmin;
            wx.setStorageSync('userInfo', latestUserInfo);
            this.setData({
              userInfo: latestUserInfo,
              isAdmin: isAdmin
            });
          }
        },
        fail: (err) => {
          const updatedUserInfo = {
            ...userInfo,
            isAdmin: userInfo.isAdmin || false
          };
          wx.setStorageSync('userInfo', updatedUserInfo);
        }
      });
    } else {
      this.setData({
        isLoggedIn: false,
        userInfo: {},
        isAdmin: false,
        membershipInfo: null,
        hasMembership: false
      });
    }
  },

  async loadMembershipInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) {
      this.setData({ membershipInfo: null, hasMembership: false, isLoadingMembership: false });
      return;
    }

    if (this.data.isLoadingMembership) {
      return;
    }

    this.setData({ isLoadingMembership: true });

    try {
      const res = await wx.cloud.callFunction({
        name: 'memberFunctions',
        data: {
          type: 'getUserMembershipStatus',
          openid: userInfo.openid
        }
      });

      if (res.result && res.result.success) {
        const data = res.result.data;
        
        if (data.hasMembership && data.membershipInfo) {
          this.setData({
            hasMembership: true,
            membershipInfo: data.membershipInfo,
            isLoadingMembership: false
          });
        } else {
          this.setData({
            hasMembership: false,
            membershipInfo: null,
            isLoadingMembership: false
          });
        }
      } else {
        this.setData({
          hasMembership: false,
          membershipInfo: null,
          isLoadingMembership: false
        });
      }
    } catch (error) {
      this.setData({
        hasMembership: false,
        membershipInfo: null,
        isLoadingMembership: false
      });
    }
  },

  goToMembershipPage() {
    wx.switchTab({
      url: '/pages/membership/index'
    });
  },

  goToAdminPortal() {
    wx.navigateTo({
      url: '/pages/admin/index'
    });
  }
});
