// prices/index.js - 价目表管理页面逻辑
Page({
  data: {
    priceList: [],
    loading: true,
    showModal: false,
    submitting: false,
    formData: {
      imageUrl: ''
    }
  },

  onLoad() {
    this.loadPriceList();
  },

  onShow() {
    this.loadPriceList();
  },

  async loadPriceList() {
    this.setData({ loading: true });

    try {
      const res = await wx.cloud.callFunction({
        name: 'priceFunctions',
        data: { type: 'getAllPrices' }
      });

      if (res.result.success) {
        this.setData({
          priceList: res.result.data,
          loading: false
        });
      } else {
        this.setData({ loading: false });
      }
    } catch (err) {
      this.setData({ loading: false });
    }
  },

  showAddPrice() {
    this.setData({
      showModal: true,
      formData: { imageUrl: '' }
    });
  },

  deletePrice(e) {
    const priceId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这张价目表吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDeletePrice(priceId);
        }
      }
    });
  },

  async doDeletePrice(priceId) {
    wx.showLoading({ title: '删除中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'priceFunctions',
        data: { type: 'deletePrice', priceId }
      });

      wx.hideLoading();

      if (res.result.success) {
        wx.showToast({ title: '删除成功', icon: 'success' });
        this.loadPriceList();
      } else {
        wx.showToast({ title: res.result.errMsg || '删除失败', icon: 'none' });
      }
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '删除失败', icon: 'none' });
    }
  },

  hideModal() {
    this.setData({ showModal: false });
  },

  stopPropagation() {},

  async chooseImage() {
    try {
      const res = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        sizeType: ['compressed']
      });

      if (res.tempFiles && res.tempFiles.length > 0) {
        const tempFile = res.tempFiles[0];
        
        const isValidRatio = await this.checkImageRatio(tempFile.tempFilePath);
        if (!isValidRatio) {
          wx.showModal({
            title: '图片比例不符',
            content: '请上传3:4比例的图片（如750×1000、1200×1600等）',
            showCancel: false
          });
          return;
        }
        
        await this.uploadImage(tempFile.tempFilePath);
      }
    } catch (err) {
    }
  },

  checkImageRatio(filePath) {
    return new Promise((resolve) => {
      wx.getImageInfo({
        src: filePath,
        success: (res) => {
          const { width, height } = res;
          const ratio = width / height;
          const targetRatio = 3 / 4;
          const tolerance = 0.05;
          
          const isValid = Math.abs(ratio - targetRatio) < tolerance;
          resolve(isValid);
        },
        fail: () => resolve(false)
      });
    });
  },

  async uploadImage(tempFilePath) {
    wx.showLoading({ title: '上传中...' });

    try {
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 8);
      const fileName = `prices/${timestamp}_${random}.jpg`;

      const uploadRes = await wx.cloud.uploadFile({
        cloudPath: fileName,
        filePath: tempFilePath
      });

      if (uploadRes.fileID) {
        this.setData({ 'formData.imageUrl': uploadRes.fileID });

        wx.hideLoading();
        wx.showToast({ title: '上传成功', icon: 'success' });
      }
    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '上传失败', icon: 'none' });
    }
  },

  removeImage() {
    this.setData({ 'formData.imageUrl': '' });
  },

  async submitPrice() {
    const { imageUrl } = this.data.formData;

    if (!imageUrl) {
      wx.showToast({ title: '请选择图片', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'priceFunctions',
        data: {
          type: 'addPrice',
          imageUrl
        }
      });

      wx.hideLoading();
      this.setData({ submitting: false });

      if (res.result.success) {
        wx.showToast({ title: '添加成功', icon: 'success' });
        this.hideModal();
        this.loadPriceList();
      } else {
        wx.showToast({ title: res.result.errMsg || '操作失败', icon: 'none' });
      }
    } catch (err) {
      wx.hideLoading();
      this.setData({ submitting: false });
      wx.showToast({ title: '操作失败', icon: 'none' });
    }
  }
});
