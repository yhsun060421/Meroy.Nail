/**
 * 日历模块
 * 处理日历相关的数据和方法
 */

const { DEFAULT_TIME_RANGE } = require('../../../config/appConfig.js');

module.exports = {
  data: {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    days: [],
    selectedDate: '',
    selectedDateAvailable: false,
    availableDates: [],
    timeSlots: []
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

  loadAvailableDates(storeId) {
    wx.cloud.callFunction({
      name: 'dateFunctions',
      data: { type: 'getAvailableDates', storeId: storeId }
    }).then(res => {
      if (res.result.success) {
        this.setData({ availableDates: res.result.data });
        this.updateDaysAvailability();
      }
    }).catch(() => {});
  },

  prevMonth() {
    let { year, month } = this.data;
    month--;
    if (month < 1) {
      month = 12;
      year--;
    }
    this.setData({ year, month, selectedDate: '', selectedDateAvailable: false, selectedTime: '', timeSlots: [] });
    this.generateCalendar();
  },

  nextMonth() {
    let { year, month } = this.data;
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    this.setData({ year, month, selectedDate: '', selectedDateAvailable: false, selectedTime: '', timeSlots: [] });
    this.generateCalendar();
  },

  generateTimeSlots(startTime, endTime, date) {
    const slots = [];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    let currentHour = startHour;
    let currentMinute = startMinute;

    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
      slots.push({
        time: timeStr,
        available: true
      });

      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour++;
      }
    }

    this.setData({ timeSlots: slots });
    this.loadBookedTimeSlots(date);
  },

  loadBookedTimeSlots(date) {
    wx.cloud.callFunction({
      name: 'appointmentFunctions',
      data: {
        type: 'getAppointmentsByDate',
        data: { date, storeId: 'default' }
      }
    }).then(res => {
      if (res.result.success) {
        const bookedSlots = res.result.data.map(apt => apt.timeSlot);
        const updatedSlots = this.data.timeSlots.map(slot => ({
          ...slot,
          available: !bookedSlots.includes(slot.time)
        }));
        this.setData({ timeSlots: updatedSlots });
      }
    }).catch(() => {});
  },

  selectDate(e) {
    const { date } = e.currentTarget.dataset;
    const dayData = this.data.days.find(d => d.dateStr === date);

    if (dayData.disabled || !dayData.available) return;

    const selectedDateInfo = this.data.availableDates.find(d => d.date === date);
    const startTime = selectedDateInfo ? selectedDateInfo.startTime : DEFAULT_TIME_RANGE.START;
    const endTime = selectedDateInfo ? selectedDateInfo.endTime : DEFAULT_TIME_RANGE.END;

    this.setData({
      selectedDate: date,
      selectedDateAvailable: dayData.available,
      selectedTime: '',
      startTime: startTime,
      endTime: endTime
    });

    this.generateTimeSlots(startTime, endTime, date);
  }
};
