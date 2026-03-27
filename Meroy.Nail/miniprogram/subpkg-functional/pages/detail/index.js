// detail/index.js - 款式详情页逻辑
const { nailWorks } = require('../../../data/nailWorks.js')
const { isFavorite, toggleFavorite } = require('../../../utils/storage.js')

Page({
  data: {
    styleId: '',
    styleInfo: {},
    images: [],
    currentImageIndex: 0
  },

  async onLoad(options) {
    const { id } = options

    if (!id) {
      wx.showToast({
        title: '参数错误',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    let styleInfo = {};
    try {
      const res = await wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'getWorkById', id }
      });

      if (res.result && res.result.success && res.result.data) {
        styleInfo = res.result.data;
      }
    } catch (e) {}

    if (!styleInfo.id) {
      styleInfo = nailWorks.find(style => style.id === id) || {};
    }

    if (!styleInfo.id) {
      wx.showToast({
        title: '款式不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    const styleWithFavorite = {
      ...styleInfo,
      isFavorite: isFavorite(id),
      isCategoryArray: Array.isArray(styleInfo.category)
    }

    this.setData({
      styleId: id,
      styleInfo: styleWithFavorite,
      images: styleInfo.images || (styleInfo.image ? [styleInfo.image] : []),
      currentImageIndex: 0
    })

    wx.setNavigationBarTitle({
      title: styleInfo.name || '款式详情'
    })
  },

  goBack() {
    wx.navigateBack()
  },

  onImageChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    })
  },

  previewImage(e) {
    const { url } = e.currentTarget.dataset
    const { images } = this.data

    wx.previewImage({
      current: url,
      urls: images
    })
  },

  toggleFavorite() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.openid) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 1500
      })
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/user/index'
        })
      }, 1500)
      return
    }

    const isFav = toggleFavorite(this.data.styleId)

    this.setData({
      'styleInfo.isFavorite': isFav
    })

    wx.showToast({
      title: isFav ? '已收藏' : '已取消收藏',
      icon: 'success',
      duration: 1500
    })
  },

  goToReserve() {
    wx.switchTab({
      url: '/pages/home/index'
    })
  },

  onShareAppMessage() {
    const { styleInfo, images } = this.data

    return {
      title: `我发现了一款超美的${styleInfo.name}美甲!`,
      path: `/subpkg-functional/pages/detail/index?id=${this.data.styleId}`,
      imageUrl: images[0] || ''
    }
  },

  onShareTimeline() {
    const { styleInfo, images } = this.data

    return {
      title: `${styleInfo.name} - 美甲款式馆`,
      imageUrl: images[0] || ''
    }
  }
})
