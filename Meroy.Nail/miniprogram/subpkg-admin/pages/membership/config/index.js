// subpkg-admin/pages/membership/config/index.js
Page({
  data: {
    membershipTypes: [],
    showEditModal: false,
    editingType: null,
    editingIndex: -1,
    customColor: '#FF69B4',
    saving: false
  },

  onLoad() {
    this.loadConfig();
  },

  /**
   * 加载配置
   */
  loadConfig() {
    wx.showLoading({ title: '加载中...' });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'getMembershipConfig'
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success) {
          const config = res.result.data;
          this.setData({
            membershipTypes: config.membershipTypes || []
          });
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

  /**
   * 编辑会员类型
   */
  editType(e) {
    const index = e.currentTarget.dataset.index;
    const type = this.data.membershipTypes[index];

    this.setData({
      editingType: JSON.parse(JSON.stringify(type)),
      editingIndex: index,
      customColor: type.color,
      showEditModal: true
    });
  },

  /**
   * 关闭弹窗
   */
  closeModal() {
    this.setData({
      showEditModal: false,
      editingType: null,
      editingIndex: -1
    });
  },

  /**
   * 添加新类型
   */
  addNewType() {
    const newType = {
      typeId: 'new_type_' + Date.now(),
      typeName: '新会员类型',
      price: 99,
      duration: 30,
      color: '#FF69B4',
      benefits: []
    };

    this.setData({
      editingType: newType,
      editingIndex: -1,
      customColor: '#FF69B4',
      showEditModal: true
    });
  },

  /**
   * 选择颜色
   */
  selectColor(e) {
    const color = e.currentTarget.dataset.color;
    this.setData({
      'editingType.color': color,
      customColor: color
    });
  },

  /**
   * 自定义颜色
   */
  onCustomColorChange(e) {
    const color = e.detail.value;
    this.setData({
      customColor: color,
      'editingType.color': color
    });
  },

  /**
   * 基本信息
   */
  onTypeNameChange(e) {
    this.setData({
      'editingType.typeName': e.detail.value
    });
  },

  onTypeIdChange(e) {
    this.setData({
      'editingType.typeId': e.detail.value
    });
  },

  onPriceChange(e) {
    this.setData({
      'editingType.price': Number(e.detail.value)
    });
  },

  onDurationChange(e) {
    this.setData({
      'editingType.duration': Number(e.detail.value)
    });
  },

  /**
   * 权益相关
   */
  addBenefit() {
    const newBenefit = {
      title: '新权益',
      description: '权益描述',
      category: 'new_category',
      count: 1,
      unit: '次'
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

  onBenefitTitleChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].title`;
    this.setData({
      [key]: e.detail.value
    });
  },

  onBenefitDescChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].description`;
    this.setData({
      [key]: e.detail.value
    });
  },

  onBenefitCategoryChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].category`;
    this.setData({
      [key]: e.detail.value
    });
  },

  onBenefitCountChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].count`;
    this.setData({
      [key]: Number(e.detail.value)
    });
  },

  onBenefitUnitChange(e) {
    const index = e.currentTarget.dataset.index;
    const key = `editingType.benefits[${index}].unit`;
    this.setData({
      [key]: e.detail.value
    });
  },

  /**
   * 确认编辑
   */
  confirmEdit() {
    const { editingType, editingIndex, membershipTypes } = this.data;

    if (!editingType.typeName || !editingType.typeId) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    let newTypes;
    if (editingIndex >= 0) {
      // 编辑现有
      newTypes = membershipTypes.map((type, index) =>
        index === editingIndex ? editingType : type
      );
    } else {
      // 添加新类型
      newTypes = [...membershipTypes, editingType];
    }

    this.setData({
      membershipTypes: newTypes,
      showEditModal: false,
      editingType: null,
      editingIndex: -1
    });

    wx.showToast({
      title: '已更新，请保存配置',
      icon: 'none'
    });
  },

  /**
   * 保存配置
   */
  saveConfig() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    this.setData({ saving: true });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'updateMembershipConfig',
        operatorOpenid: userInfo.openid,
        data: {
          config: {
            membershipTypes: this.data.membershipTypes
          }
        }
      },
      success: res => {
        this.setData({ saving: false });
        if (res.result && res.result.success) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.result?.errMsg || '保存失败',
            icon: 'none'
          });
        }
      },
      fail: err => {
        this.setData({ saving: false });
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
    });
  }
});
