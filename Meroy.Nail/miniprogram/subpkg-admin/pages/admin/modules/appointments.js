/**
 * 预约管理模块
 */

module.exports = {
  data: {
    currentTab: 'appointments',
    appointments: [],
    searchKeyword: '',
    filterDate: ''
  },

  loadAppointments() {
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'getAllAppointments',
        storeId: 'default',
        openid: openid
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({ appointments: res.result.data });
      }
    }).catch(err => {
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  searchAppointments(e) {
    this.setData({ searchKeyword: e.detail.value });
    this.loadAppointments();
  },

  filterByDate(e) {
    this.setData({ filterDate: e.detail.value });
    this.loadAppointments();
  },

  confirmAppointment(e) {
    const { id } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认预约',
      content: '确定要确认这个预约吗？',
      success: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'appointmentFunctions',
            data: {
              type: 'updateAppointmentStatus',
              data: {
                id: id,
                status: 'confirmed'
              },
              openid: openid
            }
          }).then(() => {
            wx.showToast({ title: '操作成功', icon: 'success' });
            this.loadAppointments();
          }).catch(err => {
            wx.showToast({ title: '操作失败', icon: 'none' });
          });
        }
      }
    });
  },

  cancelAppointment(e) {
    const { id } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '取消预约',
      content: '确定要取消这个预约吗？',
      success: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'appointmentFunctions',
            data: {
              type: 'updateAppointmentStatus',
              data: {
                id: id,
                status: 'cancelled'
              },
              openid: openid
            }
          }).then(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.loadAppointments();
          }).catch(err => {
            wx.showToast({ title: '操作失败', icon: 'none' });
          });
        }
      }
    });
  },

  approveCancelRequest(e) {
    const { id } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '同意取消申请',
      content: '确定同意该用户的取消申请吗？',
      success: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'appointmentFunctions',
            data: {
              type: 'handleCancelRequest',
              data: {
                id: id,
                approve: true
              },
              openid: openid
            }
          }).then(() => {
            wx.showToast({ title: '已同意取消', icon: 'success' });
            this.loadAppointments();
          }).catch(err => {
            wx.showToast({ title: '操作失败', icon: 'none' });
          });
        }
      }
    });
  },

  rejectCancelRequest(e) {
    const { id } = e.currentTarget.dataset;
    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '拒绝取消申请',
      content: '确定拒绝该用户的取消申请吗？预约将保持已确认状态。',
      success: (res) => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'appointmentFunctions',
            data: {
              type: 'handleCancelRequest',
              data: {
                id: id,
                approve: false
              },
              openid: openid
            }
          }).then(() => {
            wx.showToast({ title: '已拒绝申请', icon: 'success' });
            this.loadAppointments();
          }).catch(err => {
            wx.showToast({ title: '操作失败', icon: 'none' });
          });
        }
      }
    });
  }
};
