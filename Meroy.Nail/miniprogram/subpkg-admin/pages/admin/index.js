const app = getApp();

const appointmentsModule = require('./modules/appointments');
const datesModule = require('./modules/dates');

function pickMethods(module) {
  const result = {};
  for (const key in module) {
    if (key !== 'data' && typeof module[key] === 'function') {
      result[key] = module[key];
    }
  }
  return result;
}

Page({
  data: {
    ...appointmentsModule.data,
    ...datesModule.data,
    showEditModal: false,
    editDate: '',
    editStartTime: '09:00',
    editEndTime: '16:00',
    editMaxCount: 10,
    pendingActionsCount: 0
  },

  ...pickMethods(appointmentsModule),
  ...pickMethods(datesModule),

  onLoad() {
    this.initPicker();
    this.generateMiniCalendar();
    this.loadAvailableDates();
    this.loadAppointments();
    this.loadPendingActionsCount();
  },

  onShow() {
    this.loadPendingActionsCount();
  },

  onHide() {
    const { pendingActionsCount } = this.data;
    if (pendingActionsCount > 0) {
      wx.setStorageSync('pendingActionsCount', pendingActionsCount);
    } else {
      wx.setStorageSync('pendingActionsCount', 0);
    }
  },

  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ currentTab: tab });
  },

  loadPendingActionsCount() {
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';
    
    if (!openid) {
      return;
    }

    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'getPendingActionsCount',
        storeId: 'default'
      },
      success: (res) => {
        if (res.result && res.result.success) {
          const count = res.result.data.totalCount || 0;
          this.setData({ pendingActionsCount: count });
        }
      }
    });
  }
});
