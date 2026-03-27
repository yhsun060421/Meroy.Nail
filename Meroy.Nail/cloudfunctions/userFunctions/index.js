// cloudfunctions/userFunctions/index.js
// 用户管理云函数 - 处理用户信息相关功能

const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

/**
 * 验证用户是否为管理员
 */
async function checkAdmin(db, openid) {
  if (!openid) {
    return false;
  }

  try {
    const userRes = await db.collection('users').where({ openid }).get();
    if (userRes.data.length === 0) {
      return false;
    }
    return Boolean(userRes.data[0].isAdmin);
  } catch (error) {
    return false;
  }
}

/**
 * 获取用户信息
 */
const getUserInfo = async (openid) => {
  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const res = await db.collection('users').where({ openid }).get();

    if (res.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    return { success: true, data: res.data[0] };
  } catch (error) {
    return { success: false, errMsg: '查询失败: ' + error.message };
  }
};

/**
 * 保存/更新用户信息
 */
const saveUserInfo = async (userInfo) => {
  if (!userInfo || !userInfo.openid) {
    return { success: false, errMsg: '用户信息不完整' };
  }

  try {
    const existingRes = await db.collection('users').where({ openid: userInfo.openid }).get();

    if (existingRes.data.length > 0) {
      const existingUser = existingRes.data[0];
      const updateData = {
        ...userInfo,
        isAdmin: existingUser.isAdmin,
        membershipType: existingUser.membershipType || 'none',
        membershipEndTime: existingUser.membershipEndTime || null,
        remainingManicureCount: existingUser.remainingManicureCount || 0,
        updatedAt: new Date().toLocaleString()
      };

      await db.collection('users')
        .doc(existingUser._id)
        .update({ data: updateData });

      return { success: true, data: { ...existingUser, ...updateData } };
    } else {
      const newUserData = {
        ...userInfo,
        isAdmin: false,
        membershipType: 'none',
        membershipEndTime: null,
        remainingManicureCount: 0,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString()
      };

      const result = await db.collection('users').add({ data: newUserData });
      return { success: true, data: { ...newUserData, _id: result._id } };
    }
  } catch (error) {
    return { success: false, errMsg: '保存失败: ' + error.message };
  }
};

/**
 * 更新用户信息
 */
const updateUserInfo = async (openid, updateData, operatorOpenid) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可更新用户信息' };
  }

  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const existingRes = await db.collection('users').where({ openid }).get();

    if (existingRes.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    await db.collection('users')
      .doc(existingRes.data[0]._id)
      .update({
        data: {
          ...updateData,
          updatedAt: new Date().toLocaleString()
        }
      });

    return { success: true };
  } catch (error) {
    return { success: false, errMsg: '更新失败: ' + error.message };
  }
};

/**
 * 设置管理员权限
 */
const setAdminRole = async (openid, isAdmin, operatorOpenid) => {
  const operator = await checkAdmin(db, operatorOpenid);
  if (!operator) {
    return { success: false, errMsg: '无权限，仅管理员可设置管理员权限' };
  }

  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const existingRes = await db.collection('users').where({ openid }).get();

    if (existingRes.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    await db.collection('users')
      .doc(existingRes.data[0]._id)
      .update({
        data: {
          isAdmin: Boolean(isAdmin),
          updatedAt: new Date().toLocaleString()
        }
      });

    return { success: true };
  } catch (error) {
    return { success: false, errMsg: '设置失败: ' + error.message };
  }
};

// 云函数入口
exports.main = async (event, context) => {
  const { type, openid, data, operatorOpenid } = event;

  try {
    switch (type) {
      case 'getUserInfo':
        return await getUserInfo(openid);

      case 'saveUserInfo':
        return await saveUserInfo(data);

      case 'updateUserInfo':
        return await updateUserInfo(openid, data, operatorOpenid);

      case 'setAdminRole':
        return await setAdminRole(openid, data.isAdmin, operatorOpenid);

      default:
        return { success: false, errMsg: '未知操作类型' };
    }
  } catch (error) {
    return { success: false, errMsg: error.message };
  }
};
