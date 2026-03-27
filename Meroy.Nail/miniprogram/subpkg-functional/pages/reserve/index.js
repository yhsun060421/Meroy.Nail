/**
 * 预约页面
 */

const app = getApp();

const calendarModule = require('./modules/calendar');
const bookingModule = require('./modules/booking');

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
    ...calendarModule.data,
    ...bookingModule.data,
    isLoggedIn: false
  },

  ...pickMethods(calendarModule),
  ...pickMethods(bookingModule),

  onLoad() {
    this.checkLoginStatus();
    this.generateCalendar();
    this.loadAvailableDates();
  },

  onShow() {
    this.checkLoginStatus();
    this.loadAvailableDates();
    if (this.data.isLoggedIn) {
      this.loadMyAppointments();
    }
  },

  goToLogin() {
    wx.switchTab({ url: '/pages/user/index' });
  }
});
