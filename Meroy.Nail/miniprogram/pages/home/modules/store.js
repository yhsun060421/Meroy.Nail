/**
 * 门店管理模块
 * 处理门店相关的数据和方法
 */

const { DEFAULT_STORE } = require('../../../config/appConfig.js');

module.exports = {
  data: {
    store: {},
    stores: [],
    showStoreSelector: false,
    mapMarkers: []
  },

  async loadStores() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'storeFunctions',
        data: { type: 'getAllStores' }
      });

      if (res.result && res.result.success && res.result.data.length > 0) {
        const stores = res.result.data.filter(s => s.isActive);
        const currentStoreId = wx.getStorageSync('selectedStoreId') || stores[0]._id;
        const currentStore = stores.find(s => s._id === currentStoreId) || stores[0];

        this.setData({
          stores: stores,
          store: currentStore,
          mapMarkers: [{
            id: 0,
            latitude: currentStore.location.latitude,
            longitude: currentStore.location.longitude,
            title: currentStore.name,
            callout: {
              content: currentStore.name,
              color: '#FF69B4',
              fontSize: 14,
              borderRadius: 10,
              bgColor: '#FFFFFF',
              padding: 10
            }
          }]
        });

        this.loadAvailableDates('default');
      } else {
        const defaultStore = DEFAULT_STORE;

        this.setData({
          stores: [defaultStore],
          store: defaultStore,
          mapMarkers: [{
            id: 0,
            latitude: defaultStore.location.latitude,
            longitude: defaultStore.location.longitude,
            title: defaultStore.name,
            callout: {
              content: defaultStore.name,
              color: '#FF69B4',
              fontSize: 14,
              borderRadius: 10,
              bgColor: '#FFFFFF',
              padding: 10
            }
          }]
        });

        this.loadAvailableDates('default');
      }
    } catch (e) {
      const defaultStore = DEFAULT_STORE;

      this.setData({
        stores: [defaultStore],
        store: defaultStore,
        mapMarkers: [{
          id: 0,
          latitude: defaultStore.location.latitude,
          longitude: defaultStore.location.longitude,
          title: defaultStore.name,
          callout: {
            content: defaultStore.name,
            color: '#FF69B4',
            fontSize: 14,
            borderRadius: 10,
            bgColor: '#FFFFFF',
            padding: 10
          }
        }]
      });

      this.loadAvailableDates('default');
    }

    this.generateCalendar();
  },

  showStoreSelector() {
    this.setData({ showStoreSelector: true });
  },

  hideStoreSelector() {
    this.setData({ showStoreSelector: false });
  },

  selectStore(e) {
    const { store } = e.currentTarget.dataset;
    this.setData({
      store: store,
      showStoreSelector: false,
      selectedDate: '',
      selectedTime: ''
    });

    wx.setStorageSync('selectedStoreId', store._id);
    this.loadAvailableDates('default');
    this.generateCalendar();
  },

  openMap() {
    const { store } = this.data;
    if (store.location && store.location.latitude && store.location.longitude) {
      wx.openLocation({
        latitude: store.location.latitude,
        longitude: store.location.longitude,
        name: store.name,
        address: store.address
      });
    } else {
      wx.showToast({
        title: '门店位置信息不完整',
        icon: 'none'
      });
    }
  },

  showStoreDetail() {
    wx.showModal({
      title: this.data.store.name,
      content: `地址：${this.data.store.address}\n营业时间：${this.data.store.businessHours}\n${this.data.store.phone ? '电话：' + this.data.store.phone : ''}`,
      showCancel: false
    });
  },

  copyAddress() {
    const { store } = this.data;
    wx.setClipboardData({
      data: store.address,
      success: () => {
        wx.showToast({
          title: '地址已复制',
          icon: 'success'
        });
      }
    });
  },

  callPhone() {
    const { store } = this.data;
    if (store.phone) {
      wx.makePhoneCall({
        phoneNumber: store.phone
      });
    } else {
      wx.showToast({
        title: '暂无联系电话',
        icon: 'none'
      });
    }
  }
};
