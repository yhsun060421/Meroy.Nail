Component({
  data: {
    current: 0,
    bottom: 0,
    icons: ['home', 'membership', 'works', 'user'],
    labels: ['首页', '会员', '款式', '我的']
  },

  lifetimes: {
    attached() {
      this.updateCurrent();
      this.getSafeAreaBottom();
    }
  },

  pageLifetimes: {
    show() {
      this.updateCurrent();
    }
  },

  methods: {
    getSafeAreaBottom() {
      try {
        const windowInfo = wx.getWindowInfo();
        if (windowInfo.safeArea) {
          this.setData({
            bottom: windowInfo.screenHeight - windowInfo.safeArea.bottom
          });
        }
      } catch (err) {
      }
    },

    updateCurrent() {
      try {
        const pages = getCurrentPages();
        if (!pages || pages.length === 0) {
          return;
        }

        const currentPage = pages[pages.length - 1];
        if (!currentPage || !currentPage.route) {
          return;
        }

        const route = currentPage.route.replace('pages/', '').replace('/index', '');

        const routeMap = {
          'home': 0,
          'membership': 1,
          'index': 2,
          'user': 3
        };

        const current = routeMap[route] || 0;
        
        if (current !== this.data.current) {
          this.setData({ current });
        }
      } catch (error) {
      }
    },

    switchTab(e) {
      try {
        const index = parseInt(e.currentTarget.dataset.index);
        
        if (index < 0 || index > 3) {
          return;
        }

        if (index === this.data.current) {
          return;
        }

        const urls = [
          '/pages/home/index',
          '/pages/membership/index',
          '/pages/index/index',
          '/pages/user/index'
        ];

        wx.switchTab({
          url: urls[index],
          fail: (err) => {
            this.setData({ current: index });
          }
        });
      } catch (err) {
      }
    }
  }
});
