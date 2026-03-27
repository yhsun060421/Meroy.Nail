/**
 * 作品编辑页面逻辑
 */

Page({
  data: {
    formData: {
      name: '',
      selectedCategories: [],
      description: ''
    },
    categories: [],
    uploadedImages: [],
    workId: '',
    isWorkLoaded: false,
    categoryCheckedState: {}
  },

  async onLoad(options) {
    const { id } = options;
    if (!id) {
      wx.showToast({ title: '作品ID不能为空', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    this.setData({ workId: id, isWorkLoaded: false });
    await this.loadCategories();
    this.loadWork();
  },

  onShow() {
  },

  async loadCategories() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'tagFunctions',
        data: { type: 'getAllTags' }
      });

      if (res.result && res.result.success) {
        const categories = res.result.data
          .filter(tag => tag.type === 'default' || !tag.type || tag.type === 'custom')
          .map(tag => tag.name);

        const categoryCheckedState = {};
        categories.forEach(cat => {
          categoryCheckedState[cat] = false;
        });

        this.setData({ categories, categoryCheckedState });
      }
    } catch (e) {
      const categories = ['手绘', '渐变', '晕染', '猫眼', '腮红', '贴纸', '粘钻'];
      const categoryCheckedState = {};
      categories.forEach(cat => {
        categoryCheckedState[cat] = false;
      });
      this.setData({ categories, categoryCheckedState });
    }
  },

  updateCategoryCheckedState() {
    const { categories, formData } = this.data;
    const categoryCheckedState = {};

    categories.forEach(cat => {
      categoryCheckedState[cat] = formData.selectedCategories.includes(cat);
    });

    this.setData({ categoryCheckedState });
  },

  async loadWork() {
    if (this.data.isWorkLoaded) {
      return;
    }

    const { workId } = this.data;

    try {
      const res = await wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'getWorkById', id: workId }
      });

      if (res.result && res.result.success && res.result.data) {
        const work = res.result.data;

        let workCategories = work.category;
        if (typeof workCategories === 'string') {
          workCategories = [workCategories];
        } else if (!Array.isArray(workCategories)) {
          workCategories = [];
        }

        this.setData({
          formData: {
            name: work.name || '',
            selectedCategories: workCategories,
            description: work.description || ''
          },
          uploadedImages: work.images || [work.image],
          isWorkLoaded: true
        });

        this.updateCategoryCheckedState();
      }
    } catch (e) {
      wx.showToast({
        title: '加载作品失败',
        icon: 'none'
      });
    }
  },

  onNameInput(e) {
    this.setData({ 'formData.name': e.detail.value });
  },

  onDescInput(e) {
    this.setData({ 'formData.description': e.detail.value });
  },

  onCategoryChange(e) {
    const values = e.detail.value;

    if (values.length > 3) {
      wx.showToast({
        title: '最多选择3个分类',
        icon: 'none'
      });
      return;
    }

    this.setData({
      'formData.selectedCategories': values
    }, () => {
      this.updateCategoryCheckedState();
    });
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

  async onSubmit() {
    const { formData, uploadedImages, workId } = this.data;
    const userInfo = wx.getStorageSync('userInfo');

    if (!formData.name.trim()) {
      wx.showToast({ title: '请输入作品名称', icon: 'none' });
      return;
    }

    if (uploadedImages.length === 0) {
      wx.showToast({ title: '请至少上传一张作品图片', icon: 'none' });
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
        data: { type: 'updateWork', id: workId, data: workData, openid: userInfo.openid }
      }).then(res => {
        wx.hideLoading();

        if (res.result.success) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        } else {
          wx.showToast({
            title: res.result.message || '保存失败',
            icon: 'none'
          });
        }
      }).catch(err => {
        wx.hideLoading();
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        });
      });
    } catch (e) {
      wx.hideLoading();
    }
  },

  goBack() {
    wx.navigateBack();
  }
});
