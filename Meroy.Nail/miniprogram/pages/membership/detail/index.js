/**
 * 会员详情页面
 */
Page({
  data: {
    membershipData: null,
    remainingBenefits: {},
    usageHistory: [],
    showHistory: false
  },

  onLoad() {
    this.loadMembershipData();
  },

  loadMembershipData() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    wx.showLoading({ title: '加载中...' });

    Promise.all([
      this.getUserMembership(userInfo.openid),
      this.getMembershipConfig()
    ]).then(([membershipRes, configRes]) => {
      wx.hideLoading();

      if (configRes.success && configRes.data) {
        const config = configRes.data;
        const membership = membershipRes.data;

        if (membership && membership.membershipStatus === 'active') {
          const membershipType = config.membershipTypes?.find(
            type => type.typeId === membership.membershipType
          );

          this.setData({
            membershipData: {
              typeName: membershipType?.typeName || '会员',
              color: membershipType?.color || '#FF69B4',
              status: membership.membershipStatus,
              startTime: membership.startTime,
              endTime: membership.endTime,
              benefits: membershipType?.benefits || []
            },
            remainingBenefits: membership.remainingBenefits || {},
            usageHistory: (membership.benefitHistory || []).reverse()
          });
        } else {
          this.setData({
            membershipData: null
          });
        }
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    });
  },

  getUserMembership(openid) {
    return new Promise((resolve) => {
      wx.cloud.callFunction({
        name: 'memberFunctions',
        data: {
          type: 'getUserMembership',
          openid
        },
        success: res => {
          resolve(res.result);
        },
        fail: err => {
          resolve({ success: false, errMsg: err.message });
        }
      });
    });
  },

  getMembershipConfig() {
    return new Promise((resolve) => {
      wx.cloud.callFunction({
        name: 'memberFunctions',
        data: {
          type: 'getMembershipConfig'
        },
        success: res => {
          resolve(res.result);
        },
        fail: err => {
          resolve({ success: false, errMsg: err.message });
        }
      });
    });
  },

  openMembership() {
    wx.showModal({
      title: '开通会员',
      content: '请联系客服开通会员',
      confirmText: '联系客服',
      success: res => {
        if (res.confirm) {
          wx.navigateTo({
            url: '/pages/user/index'
          });
        }
      }
    });
  },

  renewMembership() {
    wx.showModal({
      title: '续费会员',
      content: '请联系客服续费会员',
      confirmText: '联系客服',
      success: res => {
        if (res.confirm) {
          wx.navigateTo({
            url: '/pages/user/index'
          });
        }
      }
    });
  },

  viewUsageHistory() {
    this.setData({
      showHistory: true
    });
  },

  closeHistory() {
    this.setData({
      showHistory: false
    });
  },

  stopPropagation() {
  }
});
