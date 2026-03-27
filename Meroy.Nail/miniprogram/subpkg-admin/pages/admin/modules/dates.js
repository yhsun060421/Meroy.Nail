/**
 * 日期管理模块
 */

module.exports = {
  data: {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    miniDays: [],
    availableDateList: [],
    showPicker: false,
    pickerValue: [0, 0, 0],
    years: [],
    months: [],
    days: [],
    maxYear: 2
  },

  getDaysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  },

  updateDaysForMonth(selectedYear, selectedMonth) {
    const daysInMonth = this.getDaysInMonth(selectedYear, selectedMonth);
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
  
    const currentValue = this.data.pickerValue[2] || 0;
    const newValue = Math.min(currentValue, daysInMonth - 1);
  
    this.setData({
      days: days,
      'pickerValue[2]': newValue
    });
  },

  initPicker() {
    const now = new Date();
    const years = [];
    const months = [];

    for (let i = now.getFullYear(); i <= now.getFullYear() + this.data.maxYear; i++) {
      years.push(i);
    }

    for (let i = 1; i <= 12; i++) {
      months.push(i);
    }

    this.setData({
      years,
      months
    });
  
    this.updateDaysForMonth(now.getFullYear(), now.getMonth() + 1);
  
    this.setData({
      pickerValue: [0, now.getMonth(), Math.min(now.getDate() - 1, this.getDaysInMonth(now.getFullYear(), now.getMonth() + 1) - 1)]
    });
  },

  generateMiniCalendar() {
    const { year, month } = this.data;
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const miniDays = [];

    for (let i = 0; i < firstDay; i++) {
      miniDays.push({ day: '' });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month - 1, i);
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isPast = date < today;

      miniDays.push({
        day: i,
        dateStr: dateStr,
        disabled: isPast,
        isAvailable: false
      });
    }

    this.setData({ miniDays });
    this.updateMiniCalendarAvailability();
  },

  updateMiniCalendarAvailability() {
    const { miniDays, availableDateList } = this.data;
    const availableSet = new Set(availableDateList.map(d => d.date));

    const updatedDays = miniDays.map(day => {
      if (!day.dateStr) return day;
      return {
        ...day,
        isAvailable: availableSet.has(day.dateStr)
      };
    });

    this.setData({ miniDays: updatedDays });
  },

  prevMonth() {
    let { year, month } = this.data;
    month--;
    if (month < 1) {
      month = 12;
      year--;
    }
    this.setData({ year, month });
    this.generateMiniCalendar();
  },

  nextMonth() {
    let { year, month } = this.data;
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    this.setData({ year, month });
    this.generateMiniCalendar();
  },

  loadAvailableDates() {
    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: {
        type: 'getAvailableDates',
        storeId: 'default'
      }
    }).then(res => {
      if (res.result.success) {
        this.setData({ availableDateList: res.result.data });
        this.updateMiniCalendarAvailability();
      }
    }).catch(err => {
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  toggleDateAvailability(e) {
    const { date } = e.currentTarget.dataset;
    if (!date) return;

    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: {
        type: 'addAvailableDate',
        data: { date: date },
        storeId: 'default',
        openid: openid
      }
    }).then(() => {
      this.loadAvailableDates();
    }).catch(err => {
      wx.showToast({ title: '操作失败', icon: 'none' });
    });
  },

  showAddDatePicker() {
    this.setData({ showPicker: true });
  },

  hideAddDatePicker() {
    this.setData({ showPicker: false });
  },

  onPickerChange(e) {
    const [yearIndex, monthIndex, dayIndex] = e.detail.value;
    const { years, months } = this.data;
  
    const selectedYear = years[yearIndex];
    const selectedMonth = months[monthIndex];
    
    const currentMonthIndex = this.data.pickerValue[1];
    if (monthIndex !== currentMonthIndex) {
      this.updateDaysForMonth(selectedYear, selectedMonth);
    }
    
    this.setData({ pickerValue: e.detail.value });
  },

  confirmAddDate() {
    const { pickerValue, years, months, days } = this.data;
    const year = years[pickerValue[0]];
    const month = months[pickerValue[1]];
    const day = days[pickerValue[2]];
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '添加中...' });

    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: {
        type: 'addAvailableDate',
        data: { date: dateStr },
        storeId: 'default',
        openid: openid
      }
    }).then(res => {
      wx.hideLoading();
      if (res.result.success) {
        this.setData({ showPicker: false });
        this.loadAvailableDates();
        wx.showToast({ title: '添加成功', icon: 'success' });
      } else {
        wx.showToast({ title: res.result.errMsg || '添加失败', icon: 'none' });
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({ title: '添加失败', icon: 'none' });
    });
  },

  removeDate(e) {
    const { date } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除日期',
      content: `确定要删除 ${date} 吗？`,
      success: (res) => {
        if (res.confirm) {
          const userInfo = wx.getStorageSync('userInfo');
          const openid = userInfo ? userInfo.openid : '';

          if (!openid) {
            wx.showToast({ title: '请先登录', icon: 'none' });
            return;
          }

          wx.cloud.callFunction({
            name: 'dateFunctions',
            data: {
              type: 'deleteDateSettings',
              data: { date: date },
              storeId: 'default',
              openid: openid
            }
          }).then(() => {
            this.loadAvailableDates();
            wx.showToast({ title: '已删除', icon: 'success' });
          }).catch(err => {
            wx.showToast({ title: '删除失败', icon: 'none' });
          });
        }
      }
    });
  },

  editDateSettings(e) {
    const { date, startTime, endTime, maxCount } = e.currentTarget.dataset;
    this.setData({
      showEditModal: true,
      editDate: date,
      editStartTime: startTime,
      editEndTime: endTime,
      editMaxCount: maxCount
    });
  },

  hideEditModal() {
    this.setData({ showEditModal: false });
  },

  onStartTimeChange(e) {
    this.setData({ editStartTime: e.detail.value });
  },

  onEndTimeChange(e) {
    this.setData({ editEndTime: e.detail.value });
  },

  onMaxCountChange(e) {
    this.setData({ editMaxCount: e.detail.value });
  },

  saveDateSettings() {
    const { editDate, editStartTime, editEndTime, editMaxCount } = this.data;

    if (!editDate || !editStartTime || !editEndTime || !editMaxCount) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    const userInfo = wx.getStorageSync('userInfo');
    const openid = userInfo ? userInfo.openid : '';

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: {
        type: 'updateDateSettings',
        data: {
          date: editDate,
          startTime: editStartTime,
          endTime: editEndTime,
          maxCount: parseInt(editMaxCount)
        },
        storeId: 'default',
        openid: openid
      }
    }).then(() => {
      wx.showToast({ title: '保存成功', icon: 'success' });
      this.hideEditModal();
      this.loadAvailableDates();
    }).catch(err => {
      wx.showToast({ title: '保存失败', icon: 'none' });
    });
  }
};
