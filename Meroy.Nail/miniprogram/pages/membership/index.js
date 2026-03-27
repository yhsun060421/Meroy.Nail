// 会员页面逻辑 - 粉色弥散渐变风格（性能优化版）
const app = getApp()

Page({
  data: {
    currentCard: 0,
    membershipTypes: [],
    isLoading: true
  },

  onLoad(options) {
    this.loadMembershipTypes()
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().updateCurrent()
    }
    
    if (!this.data.membershipTypes || this.data.membershipTypes.length === 0) {
      this.loadMembershipTypes()
    }
  },

  async loadMembershipTypes() {
    this.setData({ isLoading: true })

    try {
      const data = await app.getMembershipTypes()
      
      if (data && data.length > 0) {
        this.setData({
          membershipTypes: this.processMembershipData(data),
          isLoading: false
        })
      } else {
        this.setData({
          membershipTypes: app.getDefaultMembershipTypes(),
          isLoading: false
        })
      }
    } catch (error) {
      this.setData({
        membershipTypes: app.getDefaultMembershipTypes(),
        isLoading: false
      })
    }
  },

  processMembershipData(data) {
    return data.map((item) => {
      return {
        ...item,
        displayPrice: item.displayPrice || item.price
      }
    })
  },

  onCardChange(e) {
    this.setData({
      currentCard: e.detail.current
    })
  },

  handleSubscribe(e) {
    if (e.stopPropagation) {
      e.stopPropagation()
    }

    const type = e.currentTarget.dataset.type || e.target.dataset.type

    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.openid) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/user/index'
        })
      }, 1500)
      return
    }

    wx.navigateTo({
      url: `/pages/membership/detail/index?type=${type}`
    })
  },

  onShareAppMessage() {
    return {
      title: '会员中心 - 开启您的美甲之旅',
      path: '/pages/membership/index',
      imageUrl: ''
    }
  },

  onShareTimeline() {
    return {
      title: '会员中心 - 开启您的美甲之旅',
      imageUrl: ''
    }
  }
})
