/**
 * 作品表单模块
 */

module.exports = {
  data: {
    addCategories: [],
    addCategoryCheckedState: {},
    uploadedImages: [],
    formData: {
      name: '',
      selectedCategories: [],
      description: ''
    }
  },

  goToAdd() {
    this.setData({
      currentTab: 'add',
      formData: { name: '', selectedCategories: [], description: '' },
      uploadedImages: []
    });
  },

  onNameInput(e) {
    this.setData({
      'formData.name': e.detail.value
    });
  },

  onDescInput(e) {
    this.setData({
      'formData.description': e.detail.value
    });
  },

  onCategoryChange(e) {
    const values = e.detail.value;

    if (values.length > 3) {
      wx.showToast({
        title: '最多选择3个分类',
        icon: 'none'
      });
      this.setData({
        'formData.selectedCategories': values.slice(0, 3)
      });
      return;
    }

    this.setData({
      'formData.selectedCategories': values
    }, () => {
      this.updateAddCategoryCheckedState();
    });
  },

  updateAddCategoryCheckedState() {
    const { addCategories, formData } = this.data;
    const addCategoryCheckedState = {};

    addCategories.forEach(cat => {
      addCategoryCheckedState[cat] = formData.selectedCategories.includes(cat);
    });

    this.setData({ addCategoryCheckedState });
  },

  chooseImage() {
    const { uploadedImages } = this.data;
    const count = Math.min(9 - uploadedImages.length, 9);

    wx.chooseImage({
      count: count,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths;
        this.uploadImages(tempFilePaths);
      }
    });
  },

  async uploadImages(filePaths) {
    const uploadPromises = filePaths.map((filePath, index) => {
      return new Promise((resolve, reject) => {
        wx.cloud.uploadFile({
          cloudPath: `works/${Date.now()}_${index}`,
          filePath: filePath,
          success: (res) => resolve(res.fileID),
          fail: reject
        });
      });
    });

    try {
      wx.showLoading({ title: '上传中...' });

      const fileIDs = await Promise.all(uploadPromises);

      wx.hideLoading();

      this.setData({
        uploadedImages: [...this.data.uploadedImages, ...fileIDs]
      });
    } catch (e) {
      wx.hideLoading();
      wx.showToast({
        title: '上传失败',
        icon: 'none'
      });
    }
  },

  deleteImage(e) {
    const { index } = e.currentTarget.dataset;
    const { uploadedImages } = this.data;
    uploadedImages.splice(index, 1);
    this.setData({ uploadedImages });
  },

  resetForm() {
    this.setData({
      formData: { name: '', selectedCategories: [], description: '' },
      uploadedImages: []
    });
  },

  async onSubmit() {
    const { formData, uploadedImages } = this.data;
    const userInfo = wx.getStorageSync('userInfo');

    if (!formData.name.trim()) {
      wx.showToast({
        title: '请输入作品名称',
        icon: 'none'
      });
      return;
    }

    if (uploadedImages.length === 0) {
      wx.showToast({
        title: '请至少上传一张作品图片',
        icon: 'none'
      });
      return;
    }

    if (formData.selectedCategories.length === 0) {
      wx.showToast({
        title: '请至少选择一个分类',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '保存中...' });

      const workData = {
        name: formData.name,
        image: uploadedImages[0],
        images: uploadedImages,
        category: formData.selectedCategories,
        description: formData.description
      };

      wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'addWork', data: workData, openid: userInfo.openid }
      }).then(res => {
        wx.hideLoading();

        if (res.result && res.result.success) {
          this.setData({
            currentTab: 'list',
            formData: { name: '', selectedCategories: [], description: '' },
            uploadedImages: []
          });
          this.loadWorks();
          wx.showToast({
            title: '添加成功',
            icon: 'success'
          });
        }
      }).catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: '添加失败',
          icon: 'none'
        });
      });
    } catch (e) {
      wx.hideLoading();
    }
  }
};
