// cloudfunctions/authFunctions/index.js
// 认证云函数 - 处理用户认证相关功能

const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

/**
 * 获取用户 OpenID
 */
const getOpenId = async () => {
  try {
    const wxContext = cloud.getWXContext();

    return {
      success: true,
      openid: wxContext.OPENID,
      appid: wxContext.APPID
    };
  } catch (error) {
    return {
      success: false,
      errMsg: '获取 OpenID 失败: ' + error.message
    };
  }
};

// 云函数入口
exports.main = async (event, context) => {
  const { type } = event;

  try {
    switch (type) {
      case 'getOpenId':
        return await getOpenId();

      default:
        return { success: false, errMsg: '未知操作类型' };
    }
  } catch (error) {
    return { success: false, errMsg: error.message };
  }
};
