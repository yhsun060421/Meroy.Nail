// index.js - 首页逻辑
const app = getApp();
const { nailWorks } = require('../../data/nailWorks.js');
const { getFavorites } = require('../../utils/storage.js');

Page({
  data: {
    works: [],
    filteredWorks: [],
    selectedTags: [],
    categories: [],
    tagStates: {},
    searchKeyword: '',
    scrollTop: 0,
    isSearchMode: false,
    isFavoritesFilterActive: false,
    showPriceModal: false,
    priceList: [],
    priceUrls: []
  },

  onLoad() {
    this.loadCategories();
    this.loadWorks();
    this.loadPriceList();
  },

  onShow() {
    this.loadCategories();
    this.loadWorks();
    this.loadPriceList();
    
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().updateCurrent();
    }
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

        const tagStates = {};
        categories.forEach(cat => {
          tagStates[cat] = false;
        });

        this.setData({ categories, tagStates });
      }
    } catch (e) {
      const categories = ['手绘', '渐变', '晕染', '猫眼', '腮红', '贴纸', '粘钻'];
      const tagStates = {};
      categories.forEach(cat => {
        tagStates[cat] = false;
      });
      this.setData({ categories, tagStates });
    }
  },

  onPageScroll(e) {
    this.setData({
      scrollTop: e.scrollTop
    });
  },

  async loadWorks() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'workFunctions',
        data: { type: 'getAllWorks' }
      });

      if (res.result && res.result.success) {
        const works = res.result.data.map(work => ({
          ...work,
          id: work._id,
          displayTags: work.tags ? work.tags.slice(0, 3) : [],
          isCategoryArray: Array.isArray(work.category)
        }));
        this.setData({ works });
      }
    } catch (e) {
      const works = nailWorks.map(work => ({
        ...work,
        displayTags: work.tags.slice(0, 3)
      }));
      this.setData({ works });
    }

    this.filterWorks();
  },

  onTagTap(e) {
    const { tag } = e.currentTarget.dataset;

    const { selectedTags, tagStates } = this.data;

    let newSelectedTags;
    const currentState = tagStates[tag] || false;
    let newState = !currentState;

    if (selectedTags.includes(tag)) {
      newSelectedTags = selectedTags.filter(t => t !== tag);
      newState = false;
    } else {
      newSelectedTags = [...selectedTags, tag];
      newState = true;
    }

    this.setData({
      selectedTags: newSelectedTags,
      [`tagStates.${tag}`]: newState
    }, () => {
      this.filterWorks();
    });
  },

  filterWorks() {
    const { works, selectedTags, isFavoritesFilterActive } = this.data;
    let filtered = works;

    if (isFavoritesFilterActive) {
      const favorites = getFavorites();
      filtered = filtered.filter(work => favorites.includes(work.id));
    }

    if (selectedTags.length > 0) {
      filtered = filtered.filter(work => {
        if (!work.category || work.category.length === 0) return false;
        const workCategories = typeof work.category === 'string' ? [work.category] : work.category;
        return selectedTags.every(tag => workCategories.includes(tag));
      });
    }

    this.setData({
      filteredWorks: filtered
    });
  },

  onSearchInput(e) {
    const keyword = e.detail.value.toLowerCase().trim();
    this.setData({ searchKeyword: keyword });
    
    if (!keyword) {
      this.filterWorks();
      return;
    }
    
    const filtered = this.data.works.filter(work => {
      return work.name.toLowerCase().includes(keyword) ||
             work.tags.some(tag => tag.toLowerCase().includes(keyword));
    });
    
    this.setData({
      filteredWorks: filtered,
      selectedTags: []
    });
  },

  onWorkTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/subpkg-functional/pages/detail/index?id=${id}`
    });
  },

  onShareAppMessage() {
    return {
      title: 'Meroy.Nail - 精选美甲款式',
      path: '/pages/index/index'
    };
  },

  async loadPriceList() {
    try {
      const priceList = await app.refreshPrices();
      const priceUrls = priceList.map(p => p.imageUrl);
      this.setData({ priceList: priceList || [], priceUrls });
    } catch (e) {
      this.setData({ priceList: [], priceUrls: [] });
    }
  },

  showPriceList() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().hideTabBar();
    }
    this.setData({ showPriceModal: true });
  },

  hidePriceList() {
    this.setData({ showPriceModal: false });
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().showTabBar();
    }
  },

  stopPropagation() {},

  previewPriceImage(e) {
    const { url, urls } = e.currentTarget.dataset;
    wx.previewImage({
      current: url,
      urls: urls || [url]
    });
  },

  toggleFavoritesFilter() {
    const newState = !this.data.isFavoritesFilterActive;
    this.setData({
      isFavoritesFilterActive: newState
    });
    this.filterWorks();
  }
});
