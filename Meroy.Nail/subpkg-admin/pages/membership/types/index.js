// 会员类型管理页面逻辑
Page({
  data: {
    membershipTypes: [],
    showEditModal: false,
    editingType: null,
    editingIndex: -1
  },

  onLoad(options) {
    this.loadMembershipTypes()
  },

  onShow() {
    this.loadMembershipTypes()
  },

  onBeforeEnter() {},

  async loadMembershipTypes() {
    wx.showLoading({
      title: '加载中...',
      mask: true
    })

    try {
      const res = await wx.cloud.callFunction({
        name: 'memberFunctions',
        data: {
          type: 'getMembershipTypes'
        }
      })

      if (res.result && res.result.success) {
        this.setData({
          membershipTypes: res.result.data
        })
      }
    } catch (error) {
      console.error('加载会员类型失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  },

  editType(e) {
    const typeData = e.currentTarget.dataset.type
    this.setData({
      editingType: JSON.parse(JSON.stringify(typeData)),
      editingIndex: this.data.membershipTypes.findIndex(t => t.type === typeData.type),
      showEditModal: true
    })
  },

  closeEditModal() {
    this.setData({
      showEditModal: false,
      editingType: null,
      editingIndex: -1
    })
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    this.setData({
      [`editingType.${field}`]: value
    })
  },

  toggleBenefit(e) {
    const index = e.currentTarget.dataset.index
    const benefits = [...this.data.editingType.benefits]
    benefits[index].included = !benefits[index].included
    
    this.setData({
      'editingType.benefits': benefits
    })
  },

  onBenefitChange(e) {
    const index = e.currentTarget.dataset.index
    const value = e.detail.value
    const benefits = [...this.data.editingType.benefits]
    benefits[index].text = value
    
    this.setData({
      'editingType.benefits': benefits
    })
  },

  addBenefit() {
    const benefits = [...this.data.editingType.benefits]
    benefits.push({
      text: '',
      included: true
    })
    
    this.setData({
      'editingType.benefits': benefits
    })
  },

  async saveType() {
    const { editingType } = this.data
    
    if (!editingType.name) {
      wx.showToast({
        title: '请输入会员名称',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '保存中...',
      mask: true
    })

    try {
      const userInfo = wx.getStorageSync('userInfo')
      if (!userInfo || !userInfo.openid) {
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        return
      }

      const res = await wx.cloud.callFunction({
        name: 'memberFunctions',
        data: {
          type: 'updateMembershipType',
          operatorOpenid: userInfo.openid,
          data: {
            typeData: editingType
          }
        }
      })

      if (res.result && res.result.success) {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
        
        await this.loadMembershipTypes()
        this.closeEditModal()
      } else {
        wx.showToast({
          title: res.result?.errMsg || '保存失败',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('保存失败:', error)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    } finally {
      wx.hideLoading()
    }
  }
})
