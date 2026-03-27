/**
 * 预约模块
 * 处理预约相关的数据和方法
 */

const { DEFAULT_TIME_RANGE } = require('../../../config/appConfig.js');

module.exports = {
  data: {
    customerPhone: '',
    customerRemark: '',
    selectedTime: '',
    startTime: DEFAULT_TIME_RANGE.START,
    endTime: DEFAULT_TIME_RANGE.END,
    showTimePicker: false,
    hours: Array.from({length: 24}, (_, i) => i.toString().padStart(2, '0')),
    minutes: Array.from({length: 60}, (_, i) => i.toString().padStart(2, '0')),
    pickerValue: [9, 0],
    defaultStartTime: DEFAULT_TIME_RANGE.START,
    defaultEndTime: DEFAULT_TIME_RANGE.END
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

  stopPropagation() {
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

    if (!this.data.customerPhone) {
      wx.showToast({ title: '请填写联系电话', icon: 'none' });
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
          storeId: 'default',
          date: this.data.selectedDate,
          timeSlot: selectedTime,
          customerPhone: this.data.customerPhone,
          customerRemark: this.data.customerRemark,
          userInfo: userInfo
        }
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.success) {
        wx.showToast({ title: '预约成功！', icon: 'success' });
        this.setData({
          selectedDate: '',
          selectedTime: '',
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

  cancelAppointment(e) {
    const { id, status } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    
    if (!userInfo || !userInfo.openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    if (status === 'pending') {
      wx.showModal({
        title: '取消预约',
        content: '确定要取消这个预约吗？',
        success: (res) => {
          if (res.confirm) {
            this.doCancelAppointment(id, 'cancelMyAppointment', '预约已取消');
          }
        }
      });
    } else if (status === 'confirmed') {
      wx.showModal({
        title: '申请取消预约',
        content: '您的预约已确认，取消需经管理员同意，确定要申请取消吗？',
        confirmText: '申请取消',
        success: (res) => {
          if (res.confirm) {
            this.doCancelAppointment(id, 'requestCancelAppointment', '取消申请已提交，请等待管理员确认');
          }
        }
      });
    } else {
      wx.showToast({ title: '当前状态无法取消', icon: 'none' });
    }
  },

  doCancelAppointment(appointmentId, type, successMsg) {
    wx.showLoading({ title: '处理中...' });
    
    const userInfo = wx.getStorageSync('userInfo');
    
    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: type,
        data: {
          appointmentId: appointmentId
        },
        openid: userInfo?.openid || ''
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.success) {
        wx.showToast({ title: successMsg, icon: 'success' });
        this.loadMyAppointments();
      } else {
        wx.showToast({ title: res.result.errMsg || '操作失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '操作失败', icon: 'none' });
    });
  },

  deleteAppointment(e) {
    const { id } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    
    if (!userInfo || !userInfo.openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条预约记录吗？删除后无法恢复。',
      confirmText: '删除',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          
          wx.cloud.callFunction({
            name: 'appointmentFunctions',
            data: {
              type: 'deleteMyAppointment',
              data: {
                appointmentId: id
              },
              openid: userInfo.openid
            }
          }).then(res => {
            wx.hideLoading();
            if (res.result.success) {
              wx.showToast({ title: '记录已删除', icon: 'success' });
              this.loadMyAppointments();
            } else {
              wx.showToast({ title: res.result.errMsg || '删除失败', icon: 'none' });
            }
          }).catch(err => {
            wx.hideLoading();
            wx.showToast({ title: '删除失败', icon: 'none' });
          });
        }
      }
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
    }).catch(() => {});
  }
};
