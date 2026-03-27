// cloudfunctions/workFunctions/index.js
// 美甲作品管理云函数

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

// 获取所有作品
const getAllWorks = async () => {
  const res = await db.collection('works')
    .orderBy('updatedAt', 'desc')
    .get();
  return { success: true, data: res.data };
};

// 根据ID获取作品
const getWorkById = async (id) => {
  const res = await db.collection('works').doc(id).get();

  const workData = res.data;
  if (workData && workData._id) {
    workData.id = workData._id;
  }

  return { success: true, data: workData };
};

// 添加作品
const addWork = async (data, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  const result = await db.collection('works').add({
    data: {
      ...data,
      isCustom: true,
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString()
    }
  });
  return { success: true, id: result._id };
};

// 更新作品
const updateWork = async (id, data, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  await db.collection('works').doc(id).update({
    data: {
      ...data,
      updatedAt: new Date().toLocaleString()
    }
  });
  return { success: true };
};

// 删除作品
const deleteWork = async (id, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  await db.collection('works').doc(id).remove();
  return { success: true };
};

exports.main = async (event, context) => {
  const { type, openid } = event;

  switch (type) {
    case 'getAllWorks':
      return await getAllWorks();
    case 'getWorkById':
      return await getWorkById(event.id);
    case 'addWork':
      return await addWork(event.data, openid);
    case 'updateWork':
      return await updateWork(event.id, event.data, openid);
    case 'deleteWork':
      return await deleteWork(event.id, openid);
    default:
      return { success: false, message: '未知操作类型' };
  }
};
