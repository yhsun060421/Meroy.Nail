// 会员类型管理页面
Page({
  data: {
    membershipTypes: [],
    showEditModal: false,
    editingType: null,
    editingIndex: -1,
    isNewType: false,
    saving: false
  },

  onLoad() {
    this.loadMembershipTypes();
  },

  loadMembershipTypes() {
    wx.showLoading({ title: '加载中...' });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'getMembershipTypes'
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success && res.result.data.length > 0) {
          this.setData({ membershipTypes: res.result.data });
        } else {
          this.setData({ membershipTypes: this.getDefaultTypes() });
        }
      },
      fail: err => {
        wx.hideLoading();
        this.setData({ membershipTypes: this.getDefaultTypes() });
        wx.showToast({
          title: '加载失败，使用默认数据',
          icon: 'none'
        });
      }
    });
  },

  getDefaultTypes() {
    return [
      {
        type: 'none',
        name: '无会员',
        icon: '🌸',
        price: 0,
        displayPrice: 0,
        period: '永久',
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
        badge: '推荐',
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
        badge: '超值',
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
        badge: '省16%',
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
        badge: '最划算',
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

  addNewType() {
    const newType = {
      type: '',
      name: '',
      icon: '⭐',
      price: 0,
      displayPrice: 0,
      period: '月',
      badge: '',
      description: '',
      benefits: [
        { text: '在线预约服务', included: true },
        { text: '查看预约记录', included: true }
      ]
    };

    this.setData({
      editingType: newType,
      editingIndex: -1,
      isNewType: true,
      showEditModal: true
    });
  },

  deleteType(e) {
    const index = e.currentTarget.dataset.index;
    const type = this.data.membershipTypes[index];

    if (type.type === 'none') {
      wx.showToast({
        title: '默认类型不可删除',
        icon: 'none'
      });
      return;
    }

    wx.showModal({
      title: '确认删除',
      content: `确定要删除"${type.name}"吗？此操作不可恢复。`,
      success: res => {
        if (res.confirm) {
          this.performDeleteType(index);
        }
      }
    });
  },

  performDeleteType(index) {
    const userInfo = wx.getStorageSync('userInfo');
    const type = this.data.membershipTypes[index];

    wx.showLoading({ title: '删除中...' });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'deleteMembershipType',
        operatorOpenid: userInfo.openid,
        data: {
          typeId: type.type
        }
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success) {
          const newTypes = this.data.membershipTypes.filter((_, i) => i !== index);
          this.setData({ membershipTypes: newTypes });
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: res.result?.errMsg || '删除失败',
            icon: 'none'
          });
        }
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '删除失败',
          icon: 'none'
        });
      }
    });
  },

  editType(e) {
    const index = e.currentTarget.dataset.index;
    const type = this.data.membershipTypes[index];

    const defaultBenefits = type.benefits && type.benefits.length > 0 
      ? type.benefits 
      : [{ text: '新权益', included: true }];

    this.setData({
      editingType: {
        ...type,
        benefits: defaultBenefits
      },
      editingIndex: index,
      isNewType: false,
      showEditModal: true
    });
  },

  closeModal() {
    this.setData({
      showEditModal: false,
      editingType: null,
      editingIndex: -1,
      isNewType: false
    });
  },

  onTypeCodeChange(e) {
    this.setData({
      'editingType.type': e.detail.value
    });
  },

  onNameChange(e) {
    this.setData({
      'editingType.name': e.detail.value
    });
  },

  onPriceChange(e) {
    this.setData({
      'editingType.price': Number(e.detail.value)
    });
  },

  onDisplayPriceChange(e) {
    this.setData({
      'editingType.displayPrice': e.detail.value ? Number(e.detail.value) : ''
    });
  },

  onPeriodChange(e) {
    this.setData({
      'editingType.period': e.detail.value
    });
  },

  onOriginalPriceChange(e) {
    this.setData({
      'editingType.originalPrice': e.detail.value ? Number(e.detail.value) : ''
    });
  },

  onBadgeChange(e) {
    this.setData({
      'editingType.badge': e.detail.value
    });
  },

  onDescriptionChange(e) {
    this.setData({
      'editingType.description': e.detail.value
    });
  },

  addBenefit() {
    const newBenefit = {
      text: '新权益',
      included: true
    };

    this.setData({
      'editingType.benefits': [...this.data.editingType.benefits, newBenefit]
    });
  },

  removeBenefit(e) {
    const index = e.currentTarget.dataset.index;
    const benefits = this.data.editingType.benefits.filter((_, i) => i !== index);
    this.setData({
      'editingType.benefits': benefits
    });
  },

  onBenefitTextChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].text`;
    this.setData({
      [key]: e.detail.value
    });
  },

  onBenefitIncludedChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].included`;
    this.setData({
      [key]: e.detail.value
    });
  },

  confirmEdit() {
    const { editingType, editingIndex, membershipTypes, isNewType } = this.data;

    if (!editingType.type) {
      wx.showToast({
        title: '请填写类型代码',
        icon: 'none'
      });
      return;
    }

    if (!editingType.name) {
      wx.showToast({
        title: '请填写会员名称',
        icon: 'none'
      });
      return;
    }

    const userInfo = wx.getStorageSync('userInfo');
    wx.showLoading({ title: '保存中...' });

    const typeData = {
      ...editingType,
      typeId: editingType.type
    };

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'updateMembershipType',
        operatorOpenid: userInfo.openid,
        data: {
          typeData: typeData
        }
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success) {
          let newTypes;
          if (isNewType) {
            newTypes = [...membershipTypes, editingType];
          } else {
            newTypes = membershipTypes.map((type, index) =>
              index === editingIndex ? editingType : type
            );
          }
          
          this.setData({
            membershipTypes: newTypes,
            showEditModal: false,
            editingType: null,
            editingIndex: -1,
            isNewType: false
          });

          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
        } else {
          wx.showToast({
            title: res.result?.errMsg || '保存失败',
            icon: 'none'
          });
        }
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
    });
  },

  goBack() {
    wx.navigateBack();
  }
});
