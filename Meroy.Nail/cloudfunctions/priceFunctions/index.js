// priceFunctions/index.js - 价目表管理云函数
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { type } = event;
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  console.log('[价目表云函数] 请求类型:', type);

  try {
    switch (type) {
      case 'getActivePrices':
        return await getActivePrices();
      case 'addPrice':
        return await addPrice(event, openid);
      case 'deletePrice':
        return await deletePrice(event, openid);
      case 'getAllPrices':
        return await getAllPrices(openid);
      default:
        return { success: false, errMsg: '未知的请求类型' };
    }
  } catch (err) {
    console.error('[价目表云函数] 错误:', err);
    return { success: false, errMsg: err.message };
  }
};

async function getActivePrices() {
  console.log('[价目表云函数] 获取活动价目表');

  try {
    const result = await db
      .collection('prices')
      .where({ isActive: true })
      .orderBy('order', 'asc')
      .get();

    return { success: true, data: result.data };
  } catch (err) {
    console.error('[价目表云函数] 获取价目表失败:', err);
    throw err;
  }
}

async function getAllPrices(openid) {
  try {
    const result = await db
      .collection('prices')
      .orderBy('order', 'asc')
      .get();

    return { success: true, data: result.data };
  } catch (err) {
    throw err;
  }
}

async function addPrice(event, openid) {
  const { imageUrl, title } = event;

  if (!imageUrl) {
    return { success: false, errMsg: '图片不能为空' };
  }

  try {
    const result = await db.collection('prices').add({
      data: {
        title: title || '价目表',
        imageUrl,
        isActive: true,
        order: 1,
        createTime: db.serverDate(),
        createBy: openid
      }
    });

    return { success: true, data: { _id: result._id } };
  } catch (err) {
    throw err;
  }
}

async function deletePrice(event, openid) {
  const { priceId } = event;

  if (!priceId) {
    return { success: false, errMsg: '价目表ID不能为空' };
  }

  try {
    await db.collection('prices').doc(priceId).remove();
    return { success: true };
  } catch (err) {
    throw err;
  }
}

async function checkAdminPermission(openid) {
  try {
    const result = await db
      .collection('users')
      .where({ openid })
      .get();

    if (result.data.length === 0) return false;
    return result.data[0].isAdmin === true;
  } catch (err) {
    return false;
  }
}
