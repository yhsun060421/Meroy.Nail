/**
 * 作品列表模块
 */

module.exports = {
  data: {
    works: [],
    filteredWorks: [],
    searchKeyword: '',
    categoryIndex: null,
    showDeleteModal: false,
    deleteWorkId: '',
    deleteWorkName: ''
  },

  async loadWorks() {
    try {
      wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'getAllWorks' }
      }).then(res => {
        if (res.result && res.result.success) {
          const works = res.result.data.map(work => ({
            ...work,
            id: work._id
          }));
          this.setData({
            works: works,
            filteredWorks: works
          });
        }
      }).catch(err => {
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      });
    } catch (e) {}
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
    this.filterWorks();
  },

  onCategoryChange(e) {
    this.setData({ categoryIndex: e.detail.value });
    this.filterWorks();
  },

  filterWorks() {
    const { works, searchKeyword, categoryIndex, categories } = this.data;
    let filtered = works;

    if (searchKeyword) {
      filtered = filtered.filter(work =>
        work.name.toLowerCase().includes(searchKeyword.toLowerCase())
      );
    }

    if (categoryIndex !== null && categoryIndex !== 0) {
      const category = categories[categoryIndex];
      filtered = filtered.filter(work => work.category === category);
    }

    this.setData({ filteredWorks: filtered });
  },

  editWork(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/subpkg-admin/pages/works/edit?id=${id}`
    });
  },

  deleteWork(e) {
    const { id } = e.currentTarget.dataset;
    const work = this.data.works.find(w => w.id === id);

    if (!work) return;

    this.setData({
      showDeleteModal: true,
      deleteWorkId: id,
      deleteWorkName: work.name
    });
  },

  async confirmDelete() {
    const { deleteWorkId } = this.data;
    const userInfo = wx.getStorageSync('userInfo');

    try {
      wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'deleteWork', id: deleteWorkId, openid: userInfo.openid }
      }).then(res => {
        if (res.result && res.result.success) {
          this.setData({ showDeleteModal: false });
          this.loadWorks();
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }).catch(err => {
        wx.showToast({
          title: '删除失败',
          icon: 'none'
        });
      });
    } catch (e) {}
  },

  hideDeleteModal() {
    this.setData({ showDeleteModal: false });
  }
};
