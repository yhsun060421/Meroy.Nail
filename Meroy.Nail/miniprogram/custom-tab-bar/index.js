Component({
  data: {
    current: 0,
    bottom: 0,
    icons: ['home', 'membership', 'works', 'user'],
    labels: ['首页', '会员', '款式', '我的'],
    activeAnimData: '',
    leftGroupAnimData: '',
    rightGroupAnimData: '',
    tabBarOpacityAnimData: '',
    tabBarVisible: true,
    tabBarInteractable: true
  },

  _isAnimating: false,
  _animationTimer: null,
  _initialized: false,

  lifetimes: {
    attached() {
      this.getSafeAreaBottom();
      this._initialized = true;
      this._syncCurrentFromGlobal();
    },

    detached() {
      this._clearAllTimers();
    }
  },

  pageLifetimes: {
    show() {
      if (!this._initialized) {
        return;
      }
      this.updateCurrent();
    }
  },

  methods: {
    _clearAllTimers() {
      if (this._animationTimer) {
        clearTimeout(this._animationTimer);
        this._animationTimer = null;
      }
    },

    _getGlobalTabBarState() {
      const app = getApp();
      if (!app) {
        return { switching: false, targetIndex: -1 };
      }
      if (app._tabBarState === undefined) {
        app._tabBarState = { switching: false, targetIndex: -1 };
      }
      return app._tabBarState;
    },

    _setGlobalSwitching(value, targetIndex = -1) {
      const app = getApp();
      if (app) {
        if (app._tabBarState === undefined) {
          app._tabBarState = { switching: false, targetIndex: -1 };
        }
        app._tabBarState.switching = value;
        if (targetIndex >= 0) {
          app._tabBarState.targetIndex = targetIndex;
        }
      }
    },

    _syncCurrentFromGlobal() {
      const state = this._getGlobalTabBarState();
      if (state.targetIndex >= 0 && state.targetIndex !== this.data.current) {
        this.setData({ current: state.targetIndex }, () => {
          setTimeout(() => {
            this._triggerAnimations();
          }, 50);
        });
      }
    },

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

    createAnim(duration = 300, timing = 'cubic-bezier(0.34, 1.56, 0.64, 1)') {
      return wx.createAnimation({
        duration,
        timingFunction: timing,
        delay: 0,
        transformOrigin: '50% 50% 0'
      });
    },

    runActiveAnimation() {
      const anim = this.createAnim(300);
      anim.scale(0.92).opacity(0.85).step();
      anim.scale(1).opacity(1).step({ duration: 200 });
      this.setData({ activeAnimData: anim.export() });
    },

    runLeftGroupAnimation() {
      if (this.data.current === 0) {
        this.setData({ leftGroupAnimData: '' });
        return;
      }
      const anim = this.createAnim(250, 'ease-out');
      anim.opacity(0.75).translate(10, 0).step();
      anim.opacity(1).translate(0, 0).step({ duration: 150 });
      this.setData({ leftGroupAnimData: anim.export() });
    },

    runRightGroupAnimation() {
      if (this.data.current === 3) {
        this.setData({ rightGroupAnimData: '' });
        return;
      }
      const anim = this.createAnim(250, 'ease-out');
      anim.opacity(0.75).translate(-10, 0).step();
      anim.opacity(1).translate(0, 0).step({ duration: 150 });
      this.setData({ rightGroupAnimData: anim.export() });
    },

    hideTabBar() {
      if (!this.data.tabBarVisible) return;
      
      const anim = wx.createAnimation({
        duration: 250,
        timingFunction: 'ease-out',
        transformOrigin: '50% 50% 0'
      });
      
      anim.opacity(0).translateY(16).step();
      
      this.setData({ 
        tabBarOpacityAnimData: anim.export(),
        tabBarVisible: false
      });

      setTimeout(() => {
        this.setData({ tabBarInteractable: false });
      }, 250);
    },

    showTabBar() {
      if (this.data.tabBarVisible) return;
      
      this.setData({ tabBarInteractable: true });
      
      const anim = wx.createAnimation({
        duration: 250,
        timingFunction: 'ease-out',
        transformOrigin: '50% 50% 0'
      });
      
      anim.opacity(1).translateY(0).step();
      
      this.setData({ 
        tabBarOpacityAnimData: anim.export(),
        tabBarVisible: true
      });
      
      setTimeout(() => {
        this._triggerAnimations();
      }, 280);
    },

    _triggerAnimations() {
      if (this._isAnimating) {
        return;
      }

      this._clearAllTimers();
      this._isAnimating = true;

      this.runActiveAnimation();
      this.runLeftGroupAnimation();
      this.runRightGroupAnimation();

      this._animationTimer = setTimeout(() => {
        this._isAnimating = false;
        this._animationTimer = null;
      }, 500);
    },

    updateCurrent() {
      const state = this._getGlobalTabBarState();
      
      if (state.switching && state.targetIndex >= 0) {
        if (state.targetIndex !== this.data.current) {
          this.setData({ current: state.targetIndex }, () => {
            setTimeout(() => {
              this._triggerAnimations();
            }, 50);
          });
        }
        return;
      }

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

        const current = routeMap[route] !== undefined ? routeMap[route] : 0;

        if (current !== this.data.current) {
          this.setData({ current }, () => {
            setTimeout(() => {
              this._triggerAnimations();
            }, 50);
          });
        }
      } catch (error) {
      }
    },

    switchTab(e) {
      try {
        if (!this.data.tabBarInteractable) {
          return;
        }

        const index = parseInt(e.currentTarget.dataset.index);

        if (isNaN(index) || index < 0 || index > 3) {
          return;
        }

        if (index === this.data.current) {
          return;
        }

        this._setGlobalSwitching(true, index);
        this._clearAllTimers();

        this.setData({ current: index });
        this._triggerAnimations();

        const urls = [
          '/pages/home/index',
          '/pages/membership/index',
          '/pages/index/index',
          '/pages/user/index'
        ];

        setTimeout(() => {
          wx.switchTab({
            url: urls[index],
            complete: () => {
              setTimeout(() => {
                this._setGlobalSwitching(false);
              }, 300);
            }
          });
        }, 120);

      } catch (err) {
        this._setGlobalSwitching(false);
      }
    }
  }
});
