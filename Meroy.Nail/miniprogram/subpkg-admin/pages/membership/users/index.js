// subpkg-admin/pages/membership/users/index.js
Page({
  data: {
    userList: [],
    total: 0,
    activeCount: 0,
    expiredCount: 0,
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    keyword: '',
    showEditModal: false,
    selectedUser: null,
    editEndTime: '',
    editRemainingCount: 0,
    editMembershipType: 'none',
    editMembershipTypeIndex: 0,
    membershipTypeOptions: []
  },

  onLoad() {
    this.loadMembershipTypes();
    this.loadUsers();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMoreUsers();
    }
  },

  loadMembershipTypes() {
    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'getMembershipTypes'
      },
      success: res => {
        if (res.result && res.result.success && res.result.data.length > 0) {
          const options = res.result.data.map(type => ({
            value: type.type,
            label: type.name
          }));
          this.setData({ membershipTypeOptions: options });
        } else {
          this.setData({
            membershipTypeOptions: [
              { value: 'none', label: '非会员' },
              { value: 'monthly', label: '月会员' },
              { value: 'monthly_super', label: '月超级会员' },
              { value: 'yearly', label: '年会员' },
              { value: 'yearly_super', label: '年超级会员' }
            ]
          });
        }
      },
      fail: () => {
        this.setData({
          membershipTypeOptions: [
            { value: 'none', label: '非会员' },
            { value: 'monthly', label: '月会员' },
            { value: 'monthly_super', label: '月超级会员' },
            { value: 'yearly', label: '年会员' },
            { value: 'yearly_super', label: '年超级会员' }
          ]
        });
      }
    });
  },

  loadUsers() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'getAllUsers',
        operatorOpenid: userInfo.openid,
        options: {
          page: 1,
          pageSize: this.data.pageSize,
          keyword: this.data.keyword
        }
      },
      success: res => {
        this.setData({ loading: false });
        if (res.result && res.result.success) {
          const { list, total } = res.result.data;
          const processedList = this.processUserList(list);
          const stats = this.calculateStats(processedList);

          this.setData({
            userList: processedList,
            total,
            ...stats,
            page: 1,
            hasMore: list.length >= this.data.pageSize
          });
        }
      },
      fail: err => {
        this.setData({ loading: false });
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        });
      }
    });
  },

  loadMoreUsers() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo || !userInfo.openid) return;

    this.setData({ loading: true });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'getAllUsers',
        operatorOpenid: userInfo.openid,
        options: {
          page: this.data.page + 1,
          pageSize: this.data.pageSize,
          keyword: this.data.keyword
        }
      },
      success: res => {
        this.setData({ loading: false });
        if (res.result && res.result.success) {
          const { list } = res.result.data;
          const processedList = this.processUserList(list);

          this.setData({
            userList: [...this.data.userList, ...processedList],
            page: this.data.page + 1,
            hasMore: list.length >= this.data.pageSize
          });
        }
      },
      fail: err => {
        this.setData({ loading: false });
      }
    });
  },

  processUserList(list) {
    return list.map(user => {
      const benefitsSummary = [
        { category: 'manicure', name: '美甲次数', count: user.remainingManicureCount || 0 }
      ];

      return {
        ...user,
        membershipTypeName: user.membershipTypeName || '非会员',
        membershipColor: this.getMembershipColor(user.membershipType),
        benefitsSummary,
        membershipStatus: this.getMembershipStatus(user.membershipEndTime)
      };
    });
  },

  getMembershipStatus(endTime) {
    if (!endTime) return 'none';
    const now = new Date();
    const end = new Date(endTime);
    if (now > end) return 'expired';
    return 'active';
  },

  getMembershipColor(membershipType) {
    const colors = {
      'none': '#999999',
      'monthly': '#4facfe',
      'monthly_super': '#f093fb',
      'yearly': '#FFD700',
      'yearly_super': '#FF69B4'
    };
    return colors[membershipType] || '#999999';
  },

  calculateStats(list) {
    const activeCount = list.filter(u => u.membershipType && u.membershipType !== 'none').length;
    const expiredCount = list.filter(u => u.membershipStatus === 'expired').length;
    return { activeCount, expiredCount };
  },

  onSearchInput(e) {
    this.setData({
      keyword: e.detail.value
    });
  },

  onSearch() {
    this.setData({
      page: 1,
      userList: []
    });
    this.loadUsers();
  },

  showUserDetail(e) {
    const user = e.currentTarget.dataset.user;
  },

  editMemberInfo(e) {
    const user = e.currentTarget.dataset.user;
    const membershipType = user.membershipType || 'none';
    const typeIndex = this.data.membershipTypeOptions.findIndex(t => t.value === membershipType);

    this.setData({
      selectedUser: user,
      showEditModal: true,
      editMembershipType: membershipType,
      editMembershipTypeIndex: typeIndex >= 0 ? typeIndex : 0,
      editEndTime: user.membershipEndTime || '',
      editRemainingCount: user.remainingManicureCount || 0
    });
  },

  onMembershipTypeChange(e) {
    const index = parseInt(e.detail.value);
    const selectedType = this.data.membershipTypeOptions[index];
    this.setData({
      editMembershipTypeIndex: index,
      editMembershipType: selectedType.value
    });
  },

  closeEditModal() {
    this.setData({
      showEditModal: false,
      selectedUser: null,
      editEndTime: '',
      editRemainingCount: 0,
      editMembershipType: 'none',
      editMembershipTypeIndex: 0
    });
  },

  onEndTimeChange(e) {
    this.setData({
      editEndTime: e.detail.value
    });
  },

  onRemainingCountChange(e) {
    this.setData({
      editRemainingCount: Number(e.detail.value) || 0
    });
  },

  confirmEditMemberInfo() {
    const { selectedUser, editEndTime, editRemainingCount, editMembershipType } = this.data;

    const userInfo = wx.getStorageSync('userInfo');

    wx.showLoading({ title: '保存中...' });

    wx.cloud.callFunction({
      name: 'memberFunctions',
      data: {
        type: 'updateUserInfo',
        openid: selectedUser.openid,
        operatorOpenid: userInfo.openid,
        data: {
          membershipType: editMembershipType,
          membershipEndTime: editEndTime,
          remainingManicureCount: editRemainingCount
        }
      },
      success: res => {
        wx.hideLoading();
        if (res.result && res.result.success) {
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          });
          this.closeEditModal();
          this.loadUsers();
        } else {
          wx.showToast({
            title: res.result?.errMsg || '保存失败',
            icon: 'none'
          });
        }
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
    });
  }
});
