/**
 * 预约表单模块
 */

const { DEFAULT_TIME_RANGE } = require('../../../../config/appConfig.js');

module.exports = {
  data: {
    selectedTime: '',
    startTime: DEFAULT_TIME_RANGE.START,
    endTime: DEFAULT_TIME_RANGE.END,
    showTimePicker: false,
    customerName: '',
    customerPhone: '',
    customerRemark: '',
    myAppointments: [],
    hours: Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0')),
    minutes: Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0')),
    pickerValue: [9, 0]
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.openid) {
      this.setData({ isLoggedIn: true });
      this.loadMyAppointments();
    }
  },

  showTimePicker() {
    if (!this.data.selectedDate) {
      wx.showToast({ title: '请先选择日期', icon: 'none' });
      return;
    }
    this.setData({ showTimePicker: true });
  },

  hideTimePicker() {
    this.setData({ showTimePicker: false });
  },

  onTimeChange(e) {
    const [hourIndex, minuteIndex] = e.detail.value;
    const hours = this.data.hours;
    const minutes = this.data.minutes;
    const selectedTime = `${hours[hourIndex]}:${minutes[minuteIndex]}`;
    this.setData({
      selectedTime: selectedTime,
      pickerValue: e.detail.value
    });
  },

  confirmTimeSelection() {
    this.setData({ showTimePicker: false });
  },

  inputName(e) {
    this.setData({ customerName: e.detail.value });
  },

  inputPhone(e) {
    this.setData({ customerPhone: e.detail.value });
  },

  inputRemark(e) {
    this.setData({ customerRemark: e.detail.value });
  },

  submitReservation() {
    if (!this.data.isLoggedIn) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    if (!this.data.selectedDate || !this.data.selectedTime) {
      wx.showToast({ title: '请选择日期和时间', icon: 'none' });
      return;
    }

    if (!this.data.customerName || !this.data.customerPhone) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    const selectedTime = this.data.selectedTime;
    const startTime = this.data.startTime;
    const endTime = this.data.endTime;

    if (selectedTime < startTime || selectedTime > endTime) {
      wx.showToast({ title: '请选择允许范围内的时间', icon: 'none' });
      return;
    }

    const userInfo = wx.getStorageSync('userInfo');

    wx.showLoading({ title: '提交中...' });

    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'createAppointment',
        data: {
          date: this.data.selectedDate,
          timeSlot: selectedTime,
          customerName: this.data.customerName,
          customerPhone: this.data.customerPhone,
          customerRemark: this.data.customerRemark,
          userInfo: userInfo,
          storeId: 'default'
        }
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.success) {
        wx.showToast({ title: '预约成功！', icon: 'success' });
        this.setData({
          selectedDate: '',
          selectedTime: '',
          customerName: '',
          customerPhone: '',
          customerRemark: ''
        });
        this.loadMyAppointments();
      } else {
        wx.showToast({ title: res.result.errMsg || '预约失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '预约失败', icon: 'none' });
    });
  },

  loadMyAppointments() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) return;

    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'getMyAppointments',
        openid: userInfo.openid,
        storeId: 'default'
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({ myAppointments: res.result.data });
      }
    }).catch(err => {});
  }
};
