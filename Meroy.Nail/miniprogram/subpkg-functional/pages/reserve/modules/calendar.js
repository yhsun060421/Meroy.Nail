/**
 * 预约页面日历模块
 */

module.exports = {
  data: {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    days: [],
    selectedDate: '',
    selectedDateAvailable: false,
    availableDates: []
  },

  generateCalendar() {
    const { year, month } = this.data;
    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', disabled: true });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month - 1, i);
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const isPast = date < today;
      const isToday = date.getTime() === today.getTime();

      days.push({
        day: i,
        date: i,
        dateStr: dateStr,
        disabled: isPast,
        isToday: isToday,
        available: true
      });
    }

    this.setData({ days });
    this.updateDaysAvailability();
  },

  updateDaysAvailability() {
    const { days, availableDates } = this.data;
    const availableSet = new Set(availableDates.map(d => d.date));

    const updatedDays = days.map(day => {
      if (!day.dateStr) return day;
      const isAvailable = availableSet.has(day.dateStr);
      return { ...day, available: isAvailable };
    });

    this.setData({ days: updatedDays });
  },

  loadAvailableDates() {
    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: { type: 'getAvailableDates', storeId: 'default' }
    }).then(res => {
      if (res.result.success) {
        this.setData({ availableDates: res.result.data });
        this.updateDaysAvailability();
      }
    }).catch(err => {});
  },

  prevMonth() {
    let { year, month } = this.data;
    month--;
    if (month < 1) {
      month = 12;
      year--;
    }
    this.setData({ year, month, selectedDate: '', selectedDateAvailable: false, selectedTime: '' });
    this.generateCalendar();
  },

  nextMonth() {
    let { year, month } = this.data;
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    this.setData({ year, month, selectedDate: '', selectedDateAvailable: false, selectedTime: '' });
    this.generateCalendar();
  },

  selectDate(e) {
    const { date } = e.currentTarget.dataset;
    
    const dayData = this.data.days.find(d => d.dateStr === date);

    if (dayData.disabled || !dayData.available) {
      return;
    }

    const selectedDateInfo = this.data.availableDates.find(d => d.date === date);

    const startTime = selectedDateInfo ? selectedDateInfo.startTime : '09:00';
    const endTime = selectedDateInfo ? selectedDateInfo.endTime : '18:00';

    this.setData({
      selectedDate: date,
      selectedDateAvailable: dayData.available,
      selectedTime: '',
      startTime: startTime,
      endTime: endTime
    });
  }
};
