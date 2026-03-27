/**
 * 标签管理模块
 */

module.exports = {
  data: {
    categories: [],
    newTagName: '',
    showEditTagModal: false,
    editTagName: '',
    originalTagName: ''
  },

  async loadCategories() {
    try {
      wx.cloud.callFunction({
        name: 'tagFunctions',
        data: { type: 'getAllTags' }
      }).then(res => {
        if (res.result && res.result.success) {
          const categoryNames = res.result.data
            .filter(tag => tag.type === 'default' || !tag.type || tag.type === 'custom')
            .map(tag => tag.name);

          const addCategoryCheckedState = {};
          categoryNames.forEach(cat => {
            addCategoryCheckedState[cat] = false;
          });

          this.setData({
            categories: ['全部', ...categoryNames],
            addCategories: categoryNames,
            addCategoryCheckedState
          });
        }
      }).catch(err => {
        const defaultCategories = ['手绘', '渐变', '晕染', '猫眼', '腮红', '贴纸', '粘钻'];
        this.setData({
          categories: ['全部', ...defaultCategories],
          addCategories: defaultCategories
        });
      });
    } catch (e) {}
  },

  onTagNameInput(e) {
    this.setData({
      newTagName: e.detail.value
    });
  },

  async confirmAddTag() {
    const { newTagName } = this.data;
    const userInfo = wx.getStorageSync('userInfo');

    if (!newTagName.trim()) {
      wx.showToast({
        title: '请输入分类名称',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '添加中...' });

      const res = await wx.cloud.callFunction({
        name: 'tagFunctions',
        data: {
          type: 'addTag',
          name: newTagName.trim(),
          tagType: 'custom',
          openid: userInfo.openid
        }
      });

      wx.hideLoading();

      if (res.result && res.result.success) {
        this.setData({ newTagName: '' });
        this.loadCategories();
        wx.showToast({
          title: '添加成功',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: res.result?.message || '添加失败',
          icon: 'none'
        });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({
        title: '添加失败',
        icon: 'none'
      });
    }
  },

  editTag(e) {
    const { name } = e.currentTarget.dataset;
    this.setData({
      showEditTagModal: true,
      editTagName: name,
      originalTagName: name
    });
  },

  onEditTagNameInput(e) {
    this.setData({
      editTagName: e.detail.value
    });
  },

  async saveTagEdit() {
    const { editTagName, originalTagName } = this.data;
    const userInfo = wx.getStorageSync('userInfo');

    if (!editTagName.trim()) {
      wx.showToast({
        title: '请输入分类名称',
        icon: 'none'
      });
      return;
    }

    if (editTagName === originalTagName) {
      this.setData({ showEditTagModal: false });
      return;
    }

    try {
      wx.showLoading({ title: '保存中...' });

      const updateRes = await wx.cloud.callFunction({
        name: 'tagFunctions',
        data: {
          type: 'updateTag',
          oldName: originalTagName,
          newName: editTagName.trim(),
          openid: userInfo.openid
        }
      });

      wx.hideLoading();

      if (updateRes.result && updateRes.result.success) {
        this.setData({ showEditTagModal: false });
        this.loadCategories();
        wx.showToast({
          title: '编辑成功',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: updateRes.result?.message || '编辑失败',
          icon: 'none'
        });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({
        title: '编辑失败',
        icon: 'none'
      });
    }
  },

  hideEditTagModal() {
    this.setData({
      showEditTagModal: false,
      editTagName: '',
      originalTagName: ''
    });
  },

  confirmDeleteTag(e) {
    const { name } = e.currentTarget.dataset;

    wx.showModal({
      title: '确认删除',
      content: `确定要删除分类"${name}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          await this.deleteTag(name);
        }
      }
    });
  },

  async deleteTag(name) {
    const userInfo = wx.getStorageSync('userInfo');

    try {
      wx.showLoading({ title: '删除中...' });

      const deleteRes = await wx.cloud.callFunction({
        name: 'tagFunctions',
        data: {
          type: 'deleteTag',
          name: name,
          openid: userInfo.openid
        }
      });

      wx.hideLoading();

      if (deleteRes.result && deleteRes.result.success) {
        this.loadCategories();
        wx.showToast({
          title: '删除成功',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: deleteRes.result?.message || '删除失败',
          icon: 'none'
        });
      }
    } catch (e) {
      wx.hideLoading();
      wx.showToast({
        title: '删除失败',
        icon: 'none'
      });
    }
  }
};
