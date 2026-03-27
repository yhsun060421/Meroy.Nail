// posters/index.js - 海报管理页面逻辑
Page({
  data: {
    posters: [],
    loading: true,
    showModal: false,
    submitting: false,
    formData: {
      imageUrl: ''
    }
  },

  onLoad() {
    this.loadPosters();
  },

  onShow() {
    this.loadPosters();
  },

  async loadPosters() {
    this.setData({ loading: true });

    try {
      const res = await wx.cloud.callFunction({
        name: 'posterFunctions',
        data: { type: 'getActivePosters' }
      });

      if (res.result.success) {
        this.setData({
          posters: res.result.data,
          loading: false
        });
      } else {
        this.setData({ loading: false });
      }
    } catch (err) {
      this.setData({ loading: false });
    }
  },

  showAddPoster() {
    this.setData({
      showModal: true,
      formData: { imageUrl: '' }
    });
  },

  deletePoster(e) {
    const posterId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这张海报吗？',
      success: (res) => {
        if (res.confirm) {
          this.doDeletePoster(posterId);
        }
      }
    });
  },

  async doDeletePoster(posterId) {
    wx.showLoading({ title: '删除中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'posterFunctions',
        data: { type: 'deletePoster', posterId }
      });

      wx.hideLoading();

      if (res.result.success) {
        wx.showToast({ title: '删除成功', icon: 'success' });
        this.loadPosters();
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
            content: '请上传16:9比例的图片（如1920×1080、1280×720等）',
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
          const targetRatio = 16 / 9;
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
      const fileName = `posters/${timestamp}_${random}.jpg`;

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

  async submitPoster() {
    const { imageUrl } = this.data.formData;

    if (!imageUrl) {
      wx.showToast({ title: '请选择图片', icon: 'none' });
      return;
    }

    this.setData({ submitting: true });
    wx.showLoading({ title: '提交中...' });

    try {
      const res = await wx.cloud.callFunction({
        name: 'posterFunctions',
        data: {
          type: 'addPoster',
          imageUrl
        }
      });

      wx.hideLoading();
      this.setData({ submitting: false });

      if (res.result.success) {
        wx.showToast({ title: '添加成功', icon: 'success' });
        this.hideModal();
        this.loadPosters();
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
