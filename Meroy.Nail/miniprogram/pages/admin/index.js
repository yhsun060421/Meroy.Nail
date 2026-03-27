// pages/admin/index.js
Page({
  data: {
    pendingCount: 0,
    stats: {
      totalUsers: 0,
      totalMembers: 0,
      pendingAppointments: 0,
      cancelRequests: 0
    }
  },

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const pendingActionsCount = wx.getStorageSync('pendingActionsCount') || 0;
    this.setData({
      pendingCount: pendingActionsCount
    });
    this.loadStats();
  },

  loadStats() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) return;

    wx.showLoading({ title: '加载中...' });

    wx.cloud.callFunction({
      name: 'adminFunctions',
      data: {
        type: 'getDashboardStats',
        operatorOpenid: userInfo.openid
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success) {
          const stats = res.result.data;
          this.setData({
            stats: {
              totalUsers: stats.totalUsers || 0,
              totalMembers: stats.totalMembers || 0,
              pendingAppointments: stats.pendingAppointments || 0,
              cancelRequests: stats.cancelRequests || 0
            },
            pendingCount: (stats.pendingAppointments || 0) + (stats.cancelRequests || 0)
          });

          const totalPending = (stats.pendingAppointments || 0) + (stats.cancelRequests || 0);
          wx.setStorageSync('pendingActionsCount', totalPending);
        }
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      }
    });
  },

  goToAppointments() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/admin/index'
    });
  },

  goToWorks() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/works/index'
    });
  },

  goToMembershipTypes() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/membership/types/index'
    });
  },

  goToMembershipUsers() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/membership/users/index'
    });
  },

  goToPosters() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/posters/index'
    });
  },

  goToPrices() {
    wx.navigateTo({
      url: '/subpkg-admin/pages/prices/index'
    });
  },

  refreshData() {
    this.loadStats();
  }
});
